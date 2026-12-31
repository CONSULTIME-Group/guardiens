/** Lot AVIS2 : l'accueil raconte une garde à deux voix, et garde les avis récents tant que la liste est courte. */
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { rpc, trackEvent } = vi.hoisted(() => ({ rpc: vi.fn(), trackEvent: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => {
  const q: Record<string, unknown> = {};
  for (const m of ["select", "eq", "limit"]) q[m] = () => q;
  q.then = (ok: (v: unknown) => unknown) => Promise.resolve({ data: Array(11).fill({ overall_rating: 5 }), error: null }).then(ok);
  return { supabase: { rpc, from: () => q } };
});
vi.mock("@/lib/analytics", () => ({ trackEvent }));

import { LivedItSection } from "@/components/landing/LivedItSection";
import { bigPairFirst, reviewScoreLine, roundedStay, stayWhere, type HomeReviewPair } from "@/lib/homeReviewPairs";

const pair = (n: number): HomeReviewPair => ({
  place: "En Occitanie", days: 14 * n, season: "automne", season_year: 2026,
  owner_text: `Confiance ${n}.`, owner_label: "La propriétaire",
  sitter_text: `elle me suivait partout ${n}.`, sitter_label: "Le gardien",
});
const recent = Array.from({ length: 6 }, (_, i) => ({ proof_type: "avis", happened_at: `2026-12-0${i + 1}`, proof_text: `Avis récent ${i + 1}.`, first_name: "Léa", city: "Lyon" }));
const mount = (pairs: { data: unknown; error: unknown }) => {
  rpc.mockImplementation(async (name: string) => (name === "home_review_pairs_public" ? pairs : { data: recent, error: null }));
  return render(<QueryClientProvider client={new QueryClient()}><LivedItSection /></QueryClientProvider>);
};

describe("avis de l'accueil à deux voix (lot AVIS2)", () => {
  beforeEach(() => { trackEvent.mockClear(); });

  it("une garde à deux voix en grand, puis un propriétaire et un gardien (lot HOME17)", async () => {
    mount({ data: [{ ...pair(1), owner_text: "Un avis bien plus long que les autres, sur deux lignes." }, pair(2), { ...pair(3), sitter_text: "Des loulous adorables, et une hôte aussi" }], error: null });
    const cards = within(await screen.findByTestId("home-reviews")).getAllByRole("article");
    expect(cards).toHaveLength(3);
    expect(cards[0].textContent).toContain("Confiance 2.");
    expect(cards[0].textContent).toContain("(…) elle me suivait partout 2.");
    expect(cards[0].textContent).toContain("Quatre semaines, En Occitanie, à l'automne 2026");
    expect(cards[1].textContent).toContain("La propriétaire");
    expect(cards[1].textContent).not.toContain("Le gardien");
    expect(cards[2].textContent).toContain("Des loulous adorables, et une hôte aussi.");
    expect(cards[2].textContent).toContain("Le gardien");
    expect(screen.queryByText(/Avis récent/)).toBeNull();
    expect(await screen.findByText(/11 avis publiés, tous à 5\ssur\s5\./)).toBeInTheDocument();
  });

  it("le nombre d'avis reste vrai quand une note baisse", () => {
    expect(reviewScoreLine({ count: 12, allFive: false })).toBe("12 avis publiés.");
    expect(reviewScoreLine(null)).toBeNull();
    expect(bigPairFirst([pair(1)])).toHaveLength(1);
  });

  it.each([
    ["liste vide", { data: [], error: null }],
    ["une seule garde", { data: [pair(1)], error: null }],
    ["fonction absente de la base", { data: null, error: { message: "not found" } }],
  ])("%s : les six avis récents restent", async (_, answer) => {
    mount(answer);
    const group = await screen.findByRole("group", { name: "6 avis de membres" });
    expect(within(group).getAllByRole("article")).toHaveLength(6);
  });

  it("avec l'accord des deux personnes : animaux, commune et prénoms", async () => {
    mount({ data: [{ ...pair(1), title: "Gribouille", place: "Brest", owner_name: "ANNE", sitter_name: "paul et  Léa" }, pair(2)], error: null });
    const [named] = within(await screen.findByTestId("home-reviews")).getAllByRole("article");
    expect(named.textContent).toContain("Gribouille, Brest, deux semaines à l'automne 2026");
    expect(named.textContent).toContain("Anne, la propriétaire");
    expect(named.textContent).toContain("Paul et Léa, le gardien");
  });

  it("la durée est arrondie et la saison remplace la date", () => {
    expect([1, 11, 12, 13, 14, 15, 16, 39, 41, 100].map(roundedStay)).toEqual([
      "un jour", "onze jours", "plus de dix jours", "deux semaines", "deux semaines", "deux semaines",
      "plus de deux semaines", "plus de cinq semaines", "six semaines", "plus de 14 semaines",
    ]);
    expect(stayWhere({ place: "En Bretagne", season: "ete", season_year: 2026 })).toBe("En Bretagne, à l'été 2026");
    expect(stayWhere({ place: "En Corse", season: "printemps", season_year: 2027 })).toBe("En Corse, au printemps 2027");
  });
});
