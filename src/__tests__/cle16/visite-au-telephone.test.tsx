/**
 * Lot CLE16 (27/12/2026) : au téléphone, la visite d'Alma montre chacun de ses blocs,
 * et les liens de la page ouvrent le bloc replié qu'ils visent. La page entière est jouée,
 * telle que la route la monte : relire le texte du code n'avait rien vu (lot LIS7).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";

const RPC: Record<string, unknown> = {
  keys_my_grade: { level: 1, sitter_level: 1, owner_level: 1, points: 50, facts: 0, families: 0, published: false, owner_sits: 0, returning_sitter: false, active_weeks: 1, commune: "Lyon", show_grade: true },
  keys_my_rewards: { cards: [{ code: "cle_confiee", famille: "garder", titre: "La clé confiée", condition: "Première garde réalisée", points: 10, earned: false, earned_at: null, new: false, shown: false }], stamps: [], show_stamps: true },
  keys_my_menagerie: { sitter: null, owner: null, show_menagerie: true },
  keys_my_quests: { week_start: "2026-12-21", next_week: "2026-12-28", series: 0, quests: [{ id: "1", code: "postuler", rank: 1, status: "open", title: "Postulez à une garde", why: "Près de chez vous.", points: 10, cta_label: "Voir", cta_href: "/search", context: null }] },
  keys_my_coin: { guide_slug: "lyon", city: "Lyon", region: "auvergne_rhone_alpes", season_start: "2026-12-01", season_target: 6, season_done: 1, season_reached: false, mine: 0, season_stamp: false },
};
vi.mock("@/integrations/supabase/client", () => {
  const chain: unknown = new Proxy(() => chain, { get: (_t, k) => (k === "then" ? (r: (v: unknown) => void) => r({ data: null, error: null }) : () => chain) });
  return { supabase: { rpc: async (fn: string) => ({ data: RPC[fn] ?? null, error: null }), from: () => chain } };
});
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "u1", firstName: "Camille" }, activeRole: "sitter" }) }));
vi.mock("@/hooks/useAdmin", () => ({ useAdmin: () => ({ isAdmin: false, loading: false }) }));
vi.mock("@/hooks/useFeatureFlag", () => ({ useFeatureFlag: () => ({ enabled: true, loading: false }) }));
vi.mock("@/hooks/use-mobile", () => ({ useIsMobile: () => true }));
vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));
vi.mock("@/components/PageMeta", () => ({ default: () => null }));

import Recompenses from "@/pages/Recompenses";

const STEPS: Array<[string, string]> = [
  ["grade", '[data-tour="grade"]'],
  ["premier-geste", '[data-testid="first-gesture"]'],
  ["semaine", '[data-testid="carnet-week"]'],
  ["coin", '[data-testid="carnet-coin"]'],
  ["collection", '[data-tour="collection"]'],
  ["trousseau", '[data-testid="trousseau"]'],
  ["recompenses", '[data-testid="rewards-soon"]'],
];

async function open(path: string) {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={[path]}><Recompenses /></MemoryRouter>
    </QueryClientProvider>,
  );
  await screen.findByTestId("carnet-week");
}

async function playTour() {
  for (const [key, target] of STEPS) {
    // Laisse passer le retrait de ?visite=1 et les recadrages de l'étape.
    await act(async () => { await new Promise((r) => setTimeout(r, 60)); });
    const bubble = await screen.findByTestId("keys-tour-bubble");
    expect(bubble.getAttribute("data-step")).toBe(key);
    expect(bubble.textContent).toContain(`${STEPS.findIndex((s) => s[0] === key) + 1} sur 7`);
    expect(document.querySelector(target), key).not.toBeNull();
    fireEvent.click(screen.getByTestId("keys-tour-next"));
  }
  expect(screen.getByTestId("keys-tour-end")).toBeTruthy();
}

beforeEach(() => { document.documentElement.setAttribute("data-look", "pinceau"); window.scrollTo = vi.fn() as never; });
afterEach(() => { cleanup(); document.documentElement.removeAttribute("data-look"); });

describe("CLE16 : visite d'Alma au téléphone", () => {
  it("lancée par l'annonce ou l'email : les sept blocs sont à l'écran, jusqu'au bout", async () => {
    await open("/recompenses?visite=1");
    await screen.findByTestId("keys-tour-bubble", {}, { timeout: 3000 });
    await playTour();
  });
  it("relancée depuis la page repliée : les mêmes sept blocs", async () => {
    await open("/recompenses");
    expect(screen.queryByTestId("trousseau")).toBeNull();
    fireEvent.click(screen.getByTestId("rewards-relaunch-tour"));
    await playTour();
  });
});

describe("CLE16 : liens de la page au téléphone", () => {
  it.each([["Les six clés", "trousseau"], ["Ma collection", "cartes"]])("« %s » ouvre son bloc avant que le navigateur n'y descende", async (label, inside) => {
    await open("/recompenses");
    expect(document.getElementById(inside)).toBeNull();
    const link = screen.getByRole("link", { name: label });
    fireEvent.click(link);
    expect(document.getElementById(inside)).not.toBeNull();
    expect(document.getElementById(link.getAttribute("href")!.slice(1))).not.toBeNull();
  });
});
