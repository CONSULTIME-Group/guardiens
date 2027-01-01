/** Lot TRU3 : la ligne Trustpilot de l'accueil et son message, à la place de la fenêtre Google. */
import { existsSync, readFileSync } from "node:fs";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({ rows: {} as Record<string, unknown[]>, writes: [] as { kind: string; value: unknown }[], claimed: 1, fail: "", admin: false }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "me" } }) }));
vi.mock("@/hooks/useAdmin", () => ({ useAdmin: () => ({ isAdmin: db.admin, loading: false }) }));
vi.mock("@/lib/myProfile", () => ({ useMyProfile: () => ({ data: { first_name: "camille" } }) }));
vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (table: string) => {
      let claim = false;
      const error = () => (db.fail === table ? { message: "refus" } : null);
      const chain: Record<string, unknown> = {
        maybeSingle: async () => ({ data: db.rows[table]?.[0] ?? null, error: error() }),
        insert: async (value: unknown) => { db.writes.push({ kind: "insert", value }); return { error: null }; },
        upsert: async (value: unknown) => { db.writes.push({ kind: "upsert", value }); return { error: null }; },
        update: (value: unknown) => { claim = true; db.writes.push({ kind: "update", value }); return chain; },
        then: (ok: (r: unknown) => unknown) => Promise.resolve(ok({ data: claim ? Array(db.claimed).fill({}) : db.rows[table] ?? [], error: error() })),
      };
      for (const k of ["select", "eq", "neq", "not", "order", "limit"]) chain[k] = () => chain;
      return chain;
    },
  },
}));

import { SURVEY_LATER_KEY } from "@/lib/surveyRules";
import TrustpilotInvite from "@/components/home2/TrustpilotInvite";
import { TRUSTPILOT_MESSAGE, TRUSTPILOT_ROW, inviteState } from "@/lib/trustpilotInvite";

const t = (s: string) => Date.parse(s);
const NOW = t("2027-01-20T10:00:00Z");
const row = (action: string | null, shown_at: string, acted_at: string | null) => ({ action, shown_at, acted_at });

describe("TRU3, qui voit quoi et quand", () => {
  it("dès la mise en ligne", () => {
    expect(inviteState(null, null, t("2027-01-01T14:00:00Z"))).toEqual({ row: true, message: "first" });
  });
  it("une réponse à l'ancienne fenêtre Google ne compte pas, un clic Trustpilot arrête tout", () => {
    expect(inviteState(row("review", "2026-12-01T10:00:00Z", "2026-12-01T10:00:05Z"), null, NOW).message).toBe("first");
    expect(inviteState(row("later", "2026-12-01T10:00:00Z", "2026-12-01T10:00:05Z"), null, NOW).message).toBe("first");
    expect(inviteState(row("review", "2026-12-01T10:00:00Z", "2027-01-03T10:00:00Z"), null, NOW).row).toBe(false);
  });
  it("au moins 15 jours après la fin de l'enquête", () => {
    expect(inviteState(null, "2027-01-09T10:00:00Z", NOW).row).toBe(false);
    expect(inviteState(null, "2027-01-05T09:00:00Z", NOW).message).toBe("first");
  });
  it("un seul rappel, 15 jours après « Plus tard », puis la ligne s'en va", () => {
    const later = row("later", "2027-01-16T10:00:00Z", "2027-01-16T10:00:09Z");
    expect(inviteState(later, null, NOW)).toEqual({ row: true, message: null });
    expect(inviteState(later, null, t("2027-01-31T10:00:10Z")).message).toBe("reminder");
    const again = row("later", "2027-02-01T10:00:00Z", "2027-01-16T10:00:09Z");
    expect(inviteState(again, null, t("2027-02-02T10:00:00Z"))).toEqual({ row: true, message: null });
    expect(inviteState(again, null, t("2027-02-17T10:00:00Z"))).toEqual({ row: false, message: null });
  });
  it("textes validés, sans tiret long ni durée", () => {
    const all = [TRUSTPILOT_MESSAGE.hello("Camille"), TRUSTPILOT_MESSAGE.title, TRUSTPILOT_MESSAGE.text, ...Object.values(TRUSTPILOT_ROW)].join(" ");
    expect(all).toContain("Salut Camille, Guardiens est gratuit");
    expect(all).not.toMatch(/[—–]|toujours|\d+ (jours|mois)/);
  });
});

describe("TRU3, à l'écran", () => {
  const show = (preview = false) => render(
    <QueryClientProvider client={new QueryClient()}><ul><TrustpilotInvite preview={preview} rowClass="" ctaClass="" /></ul></QueryClientProvider>,
  );
  const wait = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });
  beforeEach(() => {
    vi.useFakeTimers({ now: NOW });
    window.scrollTo = vi.fn() as never;
    Object.assign(db, { rows: { profiles: [{ id: "me", messages: [{ id: "m" }] }] }, writes: [], claimed: 1, fail: "", admin: false });
  });
  afterEach(() => { window.sessionStorage.clear(); cleanup(); vi.useRealTimers(); });

  it("membre actif : la ligne, puis le message, réservé avant d'être montré ; « Plus tard » le ferme", async () => {
    show();
    await wait(50);
    expect(screen.getByTestId("home2-near-trustpilot")).toHaveAttribute("href", "https://fr.trustpilot.com/evaluate/guardiens.fr");
    expect(screen.queryByTestId("trustpilot-message")).toBeNull();
    await wait(2600);
    expect(screen.getByRole("dialog")).toHaveTextContent("Salut Camille,");
    expect(db.writes.map((w) => w.kind)).toEqual(["insert"]);
    fireEvent.click(screen.getByTestId("trustpilot-later"));
    await wait(10);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByTestId("home2-near-trustpilot")).toBeInTheDocument();
    expect(db.writes[1].value).toMatchObject({ action: "later", acted_at: expect.any(String) });
  });
  it("le clic range la ligne et le message", async () => {
    show();
    await wait(2700);
    fireEvent.click(screen.getByTestId("trustpilot-go"));
    await wait(10);
    expect(db.writes[1].value).toMatchObject({ user_id: "me", action: "review" });
    expect(screen.queryByTestId("home2-near-trustpilot")).toBeNull();
  });
  it("second « Plus tard » : la date du premier reste", async () => {
    db.rows.google_review_prompts = [row("later", "2027-01-16T10:00:00Z", "2027-01-16T10:00:09Z")];
    vi.setSystemTime(t("2027-02-02T10:00:00Z"));
    show();
    await wait(2700);
    fireEvent.click(screen.getByTestId("trustpilot-later"));
    await wait(10);
    expect(db.writes.at(-1)?.value).toEqual({ user_id: "me", action: "later" });
  });
  it("enquête terminée depuis moins de 15 jours : rien", async () => {
    db.rows.member_survey_runs = [{ completed_at: "2027-01-09T10:00:00Z" }];
    show();
    await wait(2700);
    expect(screen.queryByTestId("home2-near-trustpilot")).toBeNull();
  });
  it("membre sans activité, ou lecture en échec : rien", async () => {
    db.rows = { profiles: [{ id: "me", sits: [], messages: [] }] };
    show();
    await wait(2700);
    expect(screen.queryByTestId("home2-near-trustpilot")).toBeNull();
    cleanup();
    db.rows = { profiles: [{ id: "me", sits: [{ id: "s" }] }] }; db.fail = "google_review_prompts";
    show();
    await wait(2700);
    expect(screen.queryByTestId("home2-near-trustpilot")).toBeNull();
    expect(db.writes).toEqual([]);
  });
  it("déjà montré sur un autre appareil : la ligne seule", async () => {
    db.rows.google_review_prompts = [row("later", "2026-12-01T10:00:00Z", "2026-12-01T10:00:09Z")]; db.claimed = 0;
    show();
    await wait(2700);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByTestId("home2-near-trustpilot")).toBeInTheDocument();
  });
  it("attend la fermeture d'une autre fenêtre", async () => {
    const other = document.body.appendChild(document.createElement("div"));
    other.setAttribute("aria-modal", "true");
    show();
    await wait(4000);
    expect(screen.queryByTestId("trustpilot-message")).toBeNull();
    other.remove();
    await wait(3100);
    expect(screen.getByTestId("trustpilot-message")).toBeInTheDocument();
  });
  it("l'enquête vient d'être rangée : le message attend le passage suivant", async () => {
    show();
    await wait(50);
    window.sessionStorage.setItem(SURVEY_LATER_KEY, "1");
    await wait(5000);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(db.writes).toEqual([]);
    cleanup();
    show();
    await wait(2700);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });
  it("équipe : rien, sauf l'aperçu, qui n'écrit rien", async () => {
    db.admin = true;
    show();
    await wait(2700);
    expect(screen.queryByTestId("home2-near-trustpilot")).toBeNull();
    cleanup();
    show(true);
    await wait(2700);
    fireEvent.click(screen.getByTestId("trustpilot-later"));
    expect(db.writes).toEqual([]);
  });
});

describe("TRU3, branchement", () => {
  const read = (p: string) => readFileSync(p, "utf8");
  it("la fenêtre Google n'existe plus, la ligne est chargée à la demande", () => {
    expect(existsSync("src/components/reviews/GoogleReviewPopup.tsx")).toBe(false);
    expect(read("src/components/layout/AppLayout.tsx")).not.toContain("GoogleReviewPopup");
    expect(read("src/components/home2/NearYou.tsx")).toContain('lazy(() => import("./TrustpilotInvite"))');
  });
  it("aucun programme de Trustpilot dans la page", () => {
    expect(read("src/components/home2/TrustpilotInvite.tsx")).not.toMatch(/widget\.trustpilot|<script|<iframe/);
  });
});
