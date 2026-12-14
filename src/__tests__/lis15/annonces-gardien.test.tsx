import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

/** Lot LIS15 (14/12/2026, revue de tous les écrans au téléphone, lot D « espace gardien »). */
const read = (p: string) => readFileSync(p, "utf8");

describe("LIS15 · annonces de garde au téléphone", () => {
  it("une garde par ligne avec vignette, lieu, titre, animaux et dates", () => {
    const card = read("src/components/search/listing/SearchListingCard.tsx");
    expect(card).toContain('data-look-row="sit"');
    expect(card).toContain("min-h-[112px]");
    expect(card).toContain("const lookPhone = useIsMobile() && isLookOn();");
  });
  it("la grille n'ajoute pas d'écart entre les lignes", () => {
    expect(read("src/components/search/SearchSitter.tsx")).toContain('const gridCls = lookBar ? "grid grid-cols-1"');
  });
});
