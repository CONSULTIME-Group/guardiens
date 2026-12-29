import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

/** Lot LIS18 (14/12/2026, revue de tous les écrans au téléphone : pages publiques). */
const read = (p: string) => readFileSync(p, "utf8");

describe("LIS18 · pages publiques au téléphone", () => {
  it("observatoire : questions ouvertes, repères et méthode repliés (lot OBS1)", () => {
    const src = read("src/pages/Observatoire.tsx");
    for (const title of ["Les repères nationaux", "Et près de chez vous ?", "D'où viennent ces chiffres", "Citer l'Observatoire"]) expect(src).toContain(`<PhoneFold title="${title}">`);
  });
  it("annonces à l'étranger : puces d'espèces et bascule liste/carte à 44 px", () => {
    const src = read("src/pages/InternationalListings.tsx");
    expect(src.split("inline-flex min-h-11 items-center rounded-full").length - 1).toBe(3);
  });
});
