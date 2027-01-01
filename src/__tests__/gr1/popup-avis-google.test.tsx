import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import {
  GOOGLE_REVIEW_POPUP_BODY,
  GOOGLE_REVIEW_POPUP_CTA,
  GOOGLE_REVIEW_POPUP_LATER,
  GOOGLE_REVIEW_POPUP_TITLE,
  GOOGLE_REVIEW_POPUP_SIGNATURE,
  GOOGLE_REVIEW_POPUP_THANKS,
  isLaterReminderDue,
  isQuietRouteForGoogleReview,
  isReturningMember,
} from "@/lib/googleReviewPopup";
import { GOOGLE_REVIEW_URL } from "@/lib/constants";

const read = (p: string) => readFileSync(p, "utf8");

const state = { seen: false, row: null as null | { action: string | null; shown_at: string; acted_at: string | null }, claimRows: 1, claims: [] as unknown[], insertError: null as unknown, created: "2026-01-01T00:00:00Z", lastSignIn: "2026-01-01T00:00:00Z" as string | null, inserts: 0, updates: [] as unknown[] };
const track = vi.fn();
const openMock = vi.fn();

vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "u1" } }) }));
vi.mock("@/lib/analytics", () => ({ trackEvent: (...a: unknown[]) => track(...a) }));
vi.mock("@/lib/alma/googleReview", () => ({ openGoogleReview: (s: string) => openMock(s) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: { getSession: async () => ({ data: { session: { user: { id: "u1", created_at: state.created, last_sign_in_at: state.lastSignIn } } } }) },
    from: (table: string) => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () =>
            table === "google_review_prompts"
              ? { data: state.row ? { user_id: "u1", ...state.row } : state.seen ? { user_id: "u1", action: null, shown_at: "2026-11-01T00:00:00Z", acted_at: null } : null, error: null }
              : { data: { created_at: state.created }, error: null },
        }),
      }),
      insert: async () => { state.inserts += 1; return { error: state.insertError }; },
      // Constructeur paresseux comme le vrai client : rien ne part sans then.
      update: (v: unknown) => {
        const chain = {
          eq: () => chain,
          select: async () => { state.claims.push(v); return { data: Array.from({ length: state.claimRows }, () => ({ user_id: "u1" })), error: null }; },
          then: (ok: (r: unknown) => unknown) => { state.updates.push(v); return Promise.resolve(ok({ error: null })); },
        };
        return chain;
      },
    }),
  },
}));

import { GoogleReviewPopup } from "@/components/reviews/GoogleReviewPopup";

vi.mock("@/lib/googleReviewPopup", async (orig) => ({ ...(await orig<typeof import("@/lib/googleReviewPopup")>()), GOOGLE_REVIEW_POPUP_DELAY_MS: 0 }));

const mount = (paused = false, path = "/dashboard") =>
  render(<MemoryRouter initialEntries={[path]}><GoogleReviewPopup paused={paused} /></MemoryRouter>);

beforeEach(() => {
  state.seen = false; state.row = null; state.claimRows = 1; state.claims = []; state.insertError = null; state.created = "2026-01-01T00:00:00Z"; state.lastSignIn = "2026-01-01T00:00:00Z"; state.inserts = 0; state.updates = [];
  track.mockClear(); openMock.mockClear();
});

describe("lot GR1, pop-up avis Google", () => {
  it("textes validés, sans tiret long ni mention de durée", () => {
    const all = [GOOGLE_REVIEW_POPUP_TITLE, GOOGLE_REVIEW_POPUP_BODY, GOOGLE_REVIEW_POPUP_CTA, GOOGLE_REVIEW_POPUP_LATER, GOOGLE_REVIEW_POPUP_THANKS, GOOGLE_REVIEW_POPUP_SIGNATURE].join(" ");
    expect(GOOGLE_REVIEW_POPUP_TITLE).toBe("Guardiens est gratuit");
    expect(GOOGLE_REVIEW_POPUP_BODY).toContain("Un simple avis Google nous aide beaucoup.");
    expect(GOOGLE_REVIEW_POPUP_THANKS).toBe("Merci à vous");
    expect(all).not.toMatch(/[—–]/);
    expect(all).not.toMatch(/\d+\s*(jours?|mois|ans?)/i);
    expect(GOOGLE_REVIEW_URL).toBe("https://g.page/r/CcG68dHWYoHIEAE/review");
  });

  it("première reconnexion : jamais à la visite de l'inscription", () => {
    const now = new Date("2026-11-29T12:00:00Z");
    // inscription il y a 1 h, toujours la même connexion
    expect(isReturningMember({ createdAt: "2026-11-29T11:00:00Z", lastSignInAt: "2026-11-29T11:00:05Z" }, now)).toBe(false);
    // inscription il y a 2 h, reconnecté 1 h après
    expect(isReturningMember({ createdAt: "2026-11-29T10:00:00Z", lastSignInAt: "2026-11-29T11:00:00Z" }, now)).toBe(true);
    // session restée ouverte, retour le lendemain
    expect(isReturningMember({ createdAt: "2026-11-28T10:00:00Z", lastSignInAt: "2026-11-28T10:00:00Z" }, now)).toBe(true);
    expect(isReturningMember({ createdAt: null }, now)).toBe(false);
  });

  it("pages calmes", () => {
    for (const p of ["/messages/abc", "/sits/create", "/sits/1/edit", "/bienvenue", "/arrivee/x", "/review/1", "/onboarding"]) {
      expect(isQuietRouteForGoogleReview(p)).toBe(true);
    }
    expect(isQuietRouteForGoogleReview("/dashboard")).toBe(false);
  });

  it("s'ouvre une fois pour un compte éligible, ligne posée avant l'affichage", async () => {
    mount();
    expect(await screen.findByText(GOOGLE_REVIEW_POPUP_TITLE)).toBeTruthy();
    expect(state.inserts).toBe(1);
    expect(track).toHaveBeenCalledWith("google_review_popup_shown", { metadata: { reminder: false } });
  });

  it("jamais deux fois : ligne déjà posée, ou insertion refusée", async () => {
    state.seen = true;
    const a = mount();
    await act(async () => { await new Promise((r) => setTimeout(r, 30)); });
    expect(screen.queryByText(GOOGLE_REVIEW_POPUP_TITLE)).toBeNull();
    a.unmount();
    state.seen = false; state.insertError = { code: "23505" };
    mount();
    await act(async () => { await new Promise((r) => setTimeout(r, 30)); });
    expect(screen.queryByText(GOOGLE_REVIEW_POPUP_TITLE)).toBeNull();
  });

  it("silencieux pendant l'onboarding, sur une page calme, ou à la visite de l'inscription", async () => {
    mount(true);
    mount(false, "/messages/1");
    state.created = new Date().toISOString();
    state.lastSignIn = state.created;
    mount();
    await act(async () => { await new Promise((r) => setTimeout(r, 30)); });
    expect(screen.queryByText(GOOGLE_REVIEW_POPUP_TITLE)).toBeNull();
    expect(state.inserts).toBe(0);
  });

  it("« Laisser un avis Google » ouvre le formulaire et note l'action", async () => {
    mount();
    fireEvent.click(await screen.findByText(GOOGLE_REVIEW_POPUP_CTA));
    expect(openMock).toHaveBeenCalledWith("popup");
    await waitFor(() => expect(state.updates[0]).toMatchObject({ action: "review" }));
  });

  it("« Plus tard » ferme, note l'action et mesure", async () => {
    mount();
    fireEvent.click(await screen.findByText(GOOGLE_REVIEW_POPUP_LATER));
    expect(openMock).not.toHaveBeenCalled();
    await waitFor(() => expect(state.updates[0]).toMatchObject({ action: "later" }));
    expect(track).toHaveBeenCalledWith("google_review_popup_dismissed", { metadata: { reminder: false } });
  });

  it("branchement : monté dans AppLayout, Alma s'efface devant le pop-up, fin de garde sans avis Google, migration présente", () => {
    expect(read("src/components/layout/AppLayout.tsx")).toContain("<GoogleReviewPopup paused={!!showOnboarding || surveyActive || almaOpen} />");
    expect(read("src/components/ai/alma/wiring/AlmaGoogleReviewWhisper.tsx")).toContain('from("google_review_prompts")');
    // TRU1 : la fin de garde demande un avis Trustpilot, plus un avis Google.
    expect(read("src/pages/LeaveReview.tsx")).not.toMatch(/avis Google|GOOGLE_REVIEW_URL/);
    const mig = read("supabase/migrations/20261129190500_gr1_google_review_prompts.sql");
    expect(mig).toContain("ENABLE ROW LEVEL SECURITY");
    expect(mig).toContain("auth.uid() = user_id");
    expect(mig).not.toContain("REFERENCES auth.users");
  });
});

describe("lot GR1c, rappel 15 jours après « Plus tard »", () => {
  const now = new Date("2026-12-20T12:00:00Z");
  it("règle du rappel", () => {
    expect(isLaterReminderDue({ action: "later", shown_at: "2026-11-30T10:00:00Z", acted_at: "2026-11-30T10:00:05Z" }, now)).toBe(true);
    // moins de 15 jours
    expect(isLaterReminderDue({ action: "later", shown_at: "2026-12-10T10:00:00Z", acted_at: "2026-12-10T10:00:05Z" }, now)).toBe(false);
    // déjà rappelé : affichage postérieur à la réponse
    expect(isLaterReminderDue({ action: "later", shown_at: "2026-12-16T10:00:00Z", acted_at: "2026-11-30T10:00:05Z" }, now)).toBe(false);
    // avis donné, ou aucune réponse enregistrée
    expect(isLaterReminderDue({ action: "review", shown_at: "2026-11-30T10:00:00Z", acted_at: "2026-11-30T10:00:05Z" }, now)).toBe(false);
    expect(isLaterReminderDue({ action: null, shown_at: "2026-11-30T10:00:00Z", acted_at: null }, now)).toBe(false);
  });

  it("revient une fois : ligne réservée avant l'affichage, mesuré comme rappel", async () => {
    state.row = { action: "later", shown_at: "2026-01-01T00:00:00Z", acted_at: "2026-01-01T00:00:05Z" };
    mount();
    expect(await screen.findByText(GOOGLE_REVIEW_POPUP_TITLE)).toBeTruthy();
    expect(state.inserts).toBe(0);
    expect(state.claims).toHaveLength(1);
    expect(track).toHaveBeenCalledWith("google_review_popup_shown", { metadata: { reminder: true } });
  });

  it("second « Plus tard » : acted_at inchangé, donc plus de rappel", async () => {
    state.row = { action: "later", shown_at: "2026-01-01T00:00:00Z", acted_at: "2026-01-01T00:00:05Z" };
    mount();
    fireEvent.click(await screen.findByText(GOOGLE_REVIEW_POPUP_LATER));
    await waitFor(() => expect(state.updates[0]).toEqual({ action: "later" }));
  });

  it("autre appareil plus rapide : pas d'affichage", async () => {
    state.row = { action: "later", shown_at: "2026-01-01T00:00:00Z", acted_at: "2026-01-01T00:00:05Z" };
    state.claimRows = 0;
    mount();
    await act(async () => { await new Promise((r) => setTimeout(r, 30)); });
    expect(screen.queryByText(GOOGLE_REVIEW_POPUP_TITLE)).toBeNull();
  });
});
