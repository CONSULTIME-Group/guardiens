/** Lot AVIS1 : avis de l'accueil à faire glisser au téléphone, tous présents dans la page, geste mesuré une fois. */
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const trackEvent = vi.hoisted(() => vi.fn());
vi.mock("@/lib/analytics", () => ({ trackEvent }));
const items = Array.from({ length: 6 }, (_, i) => ({ proof_type: "review", happened_at: `2026-12-0${i + 1}`, proof_text: `Avis numéro ${i + 1}, une garde très agréable du début à la fin.`, first_name: `Prénom${i + 1}`, city: "Lyon" }));
vi.mock("@/lib/homeReviewPairs", () => ({ getHomeReviewPairs: async () => [], HOME_REVIEW_PAIRS_MIN: 2 }));
vi.mock("@/lib/homeSocialProof", () => ({ getHomeSocialProof: async () => items, hasEnoughHomeSocialProof: () => true }));

import { LivedItSection } from "@/components/landing/LivedItSection";

const mount = async () => {
  render(<QueryClientProvider client={new QueryClient()}><LivedItSection /></QueryClientProvider>);
  return screen.findByRole("group", { name: "6 avis de membres" });
};

describe("avis de l'accueil (lot AVIS1)", () => {
  beforeEach(() => trackEvent.mockClear());

  it("les six avis restent dans la page, atteignables au clavier", async () => {
    const strip = await mount();
    expect(strip.querySelectorAll("article")).toHaveLength(6);
    expect(strip).toHaveAttribute("tabindex", "0");
    for (const i of items) expect(strip.textContent).toContain(i.proof_text);
  });

  it("glisse sous 768 px, grille au-dessus", async () => {
    const cls = (await mount()).className.split(/\s+/);
    for (const c of ["flex", "overflow-x-auto", "snap-x", "md:grid", "md:overflow-visible", "lg:grid-cols-3"]) expect(cls).toContain(c);
  });

  it("le geste compte une seule fois, et pas pour un effleurement", async () => {
    const strip = await mount();
    strip.scrollLeft = 20;
    fireEvent.scroll(strip);
    expect(trackEvent).not.toHaveBeenCalled();
    for (const x of [120, 300, 600]) { strip.scrollLeft = x; fireEvent.scroll(strip); }
    expect(trackEvent).toHaveBeenCalledTimes(1);
    expect(trackEvent).toHaveBeenCalledWith("home_reviews_swiped", { source: "landing" });
  });
});
