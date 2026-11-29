import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import {
  GOOGLE_REVIEW_POPUP_BODY,
  GOOGLE_REVIEW_POPUP_CTA,
  GOOGLE_REVIEW_POPUP_LATER,
  GOOGLE_REVIEW_POPUP_TITLE,
  isAccountOldEnough,
  isQuietRouteForGoogleReview,
} from "@/lib/googleReviewPopup";
import { GOOGLE_REVIEW_URL } from "@/lib/constants";

const read = (p: string) => readFileSync(p, "utf8");

const state = { seen: false, insertError: null as unknown, created: "2026-01-01T00:00:00Z", inserts: 0, updates: [] as unknown[] };
const track = vi.fn();
const openMock = vi.fn();

vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "u1" } }) }));
vi.mock("@/lib/analytics", () => ({ trackEvent: (...a: unknown[]) => track(...a) }));
vi.mock("@/lib/alma/googleReview", () => ({ openGoogleReview: (s: string) => openMock(s) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (table: string) => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () =>
            table === "google_review_prompts"
              ? { data: state.seen ? { user_id: "u1" } : null, error: null }
              : { data: { created_at: state.created }, error: null },
        }),
      }),
      insert: async () => { state.inserts += 1; return { error: state.insertError }; },
      update: (v: unknown) => ({ eq: async () => { state.updates.push(v); return { error: null }; } }),
    }),
  },
}));

import { GoogleReviewPopup } from "@/components/reviews/GoogleReviewPopup";

vi.mock("@/lib/googleReviewPopup", async (orig) => ({ ...(await orig<typeof import("@/lib/googleReviewPopup")>()), GOOGLE_REVIEW_POPUP_DELAY_MS: 0 }));

const mount = (paused = false, path = "/dashboard") =>
  render(<MemoryRouter initialEntries={[path]}><GoogleReviewPopup paused={paused} /></MemoryRouter>);

beforeEach(() => {
  state.seen = false; state.insertError = null; state.created = "2026-01-01T00:00:00Z"; state.inserts = 0; state.updates = [];
  track.mockClear(); openMock.mockClear();
});

describe("lot GR1, pop-up avis Google", () => {
  it("textes validés, sans tiret long ni mention de durée", () => {
    const all = [GOOGLE_REVIEW_POPUP_TITLE, GOOGLE_REVIEW_POPUP_BODY, GOOGLE_REVIEW_POPUP_CTA, GOOGLE_REVIEW_POPUP_LATER].join(" ");
    expect(GOOGLE_REVIEW_POPUP_TITLE).toBe("Guardiens est gratuit");
    expect(all).not.toMatch(/[—–]/);
    expect(all).not.toMatch(/\d+\s*(jours?|mois|ans?)/i);
    expect(GOOGLE_REVIEW_URL).toBe("https://g.page/r/CcG68dHWYoHIEAE/review");
  });

  it("ancienneté et pages calmes", () => {
    const now = new Date("2026-11-29T12:00:00Z");
    expect(isAccountOldEnough("2026-11-29T11:00:00Z", now)).toBe(false);
    expect(isAccountOldEnough("2026-11-26T12:00:00Z", now)).toBe(true);
    expect(isAccountOldEnough(null, now)).toBe(false);
    for (const p of ["/messages/abc", "/sits/create", "/sits/1/edit", "/bienvenue", "/arrivee/x", "/review/1", "/onboarding"]) {
      expect(isQuietRouteForGoogleReview(p)).toBe(true);
    }
    expect(isQuietRouteForGoogleReview("/dashboard")).toBe(false);
  });

  it("s'ouvre une fois pour un compte éligible, ligne posée avant l'affichage", async () => {
    mount();
    expect(await screen.findByText(GOOGLE_REVIEW_POPUP_TITLE)).toBeTruthy();
    expect(state.inserts).toBe(1);
    expect(track).toHaveBeenCalledWith("google_review_popup_shown");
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

  it("silencieux pendant l'onboarding, sur une page calme, ou compte trop récent", async () => {
    mount(true);
    mount(false, "/messages/1");
    state.created = new Date().toISOString();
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
    expect(track).toHaveBeenCalledWith("google_review_popup_dismissed");
  });

  it("branchement : monté dans AppLayout, Alma s'efface devant le pop-up, bouton de remerciement mesuré, migration présente", () => {
    expect(read("src/components/layout/AppLayout.tsx")).toContain("<GoogleReviewPopup paused={!!showOnboarding} />");
    expect(read("src/components/ai/alma/wiring/AlmaGoogleReviewWhisper.tsx")).toContain('from("google_review_prompts")');
    expect(read("src/pages/LeaveReview.tsx")).toContain('source: "review_thanks"');
    const mig = read("supabase/migrations/20261129190500_gr1_google_review_prompts.sql");
    expect(mig).toContain("ENABLE ROW LEVEL SECURITY");
    expect(mig).toContain("auth.uid() = user_id");
  });
});
