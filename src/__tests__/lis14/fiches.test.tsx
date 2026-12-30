import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

/** Lot LIS14 (14/12/2026, revue de tous les écrans au téléphone, lot C2 « fiches ») : cibles de 44 px. */
const read = (p: string) => readFileSync(p, "utf8");

describe("LIS14 · fiches au téléphone", () => {
  it("guide d'une ville : liens de lieu à 44 px", () => {
    expect(read("src/pages/GuideDetail.tsx")).toContain('const linkClass = "inline-flex min-h-11 items-center');
  });
  it("fiche association : liens et boutons à 44 px", () => {
    const src = read("src/pages/AssociationDetail.tsx");
    expect(src).toContain('const linkClass = "inline-flex min-h-11 items-center');
    expect(src).toContain('<Button asChild className="mt-4 min-h-[50px]');
  });
  it("partage : boutons à 44 px", () => {
    expect(read("src/components/share/ShareLink.tsx")).toContain('className="min-h-11" onClick={handleFacebook}');
  });
});
