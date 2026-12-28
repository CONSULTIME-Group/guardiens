/** Lot AVIS2 : l'accueil raconte une garde à deux voix, et garde les avis récents tant que la liste est courte. */
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { rpc, trackEvent } = vi.hoisted(() => ({ rpc: vi.fn(), trackEvent: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc } }));
vi.mock("@/lib/analytics", () => ({ trackEvent }));

import { LivedItSection } from "@/components/landing/LivedItSection";
import { roundedStay, stayWhere, type HomeReviewPair } from "@/lib/homeReviewPairs";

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

  it("chaque garde montre la durée, la région et les deux avis", async () => {
    mount({ data: [pair(1), pair(2), pair(3)], error: null });
    const group = await screen.findByRole("group", { name: "3 gardes racontées par les membres" });
    const cards = within(group).getAllByRole("article");
    const titles = ["Deux semaines", "Quatre semaines", "Six semaines"];
    expect(cards).toHaveLength(3);
    cards.forEach((card, i) => {
      expect(within(card).getByRole("heading", { level: 3 })).toHaveTextContent(titles[i]);
      expect(card.textContent).toContain("En Occitanie, à l'automne 2026");
      expect(card.textContent).toContain(`Confiance ${i + 1}.`);
      expect(card.textContent).toContain("La propriétaire");
      expect(card.textContent).toContain(`(…) elle me suivait partout ${i + 1}.`);
      expect(card.textContent).toContain("Le gardien");
    });
    expect(screen.queryByText(/Avis récent/)).toBeNull();
    for (const img of document.querySelectorAll("img")) expect(img.getAttribute("src")).toContain("accueil-rencontre");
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

  it("avec l'accord des deux personnes : animaux en titre, commune et prénoms", async () => {
    mount({ data: [{ ...pair(1), title: "Gribouille", place: "Brest", owner_name: "ANNE", sitter_name: "paul et  Léa" }, pair(2)], error: null });
    const group = await screen.findByRole("group", { name: "2 gardes racontées par les membres" });
    const [named, anonymous] = within(group).getAllByRole("article");
    expect(within(named).getByRole("heading", { level: 3 })).toHaveTextContent("Gribouille");
    expect(named.textContent).toContain("Brest, deux semaines à l'automne 2026");
    expect(named.textContent).toContain("Anne, la propriétaire");
    expect(named.textContent).toContain("Paul et Léa, le gardien");
    expect(within(anonymous).getByRole("heading", { level: 3 })).toHaveTextContent("Quatre semaines");
  });

  it("le glissement compte une seule fois", async () => {
    mount({ data: [pair(1), pair(2)], error: null });
    const group = await screen.findByRole("group", { name: "2 gardes racontées par les membres" });
    for (const x of [20, 120, 300]) { group.scrollLeft = x; fireEvent.scroll(group); }
    expect(trackEvent.mock.calls).toEqual([["home_reviews_swiped", { source: "landing" }]]);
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
