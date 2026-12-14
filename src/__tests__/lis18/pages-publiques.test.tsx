import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

/** Lot LIS18 (14/12/2026, revue de tous les écrans au téléphone : pages publiques). */
const read = (p: string) => readFileSync(p, "utf8");

describe("LIS18 · pages publiques au téléphone", () => {
  it("observatoire : chiffres clés ouverts, sections suivantes repliées", () => {
    const src = read("src/pages/Observatoire.tsx");
    for (const id of ["inventaire", "profils", "modele", "confiance", "couverture", "methode"]) expect(src).toContain(`id="${id}"`);
  });
  it("annonces à l'étranger : puces d'espèces et bascule liste/carte à 44 px", () => {
    const src = read("src/pages/InternationalListings.tsx");
    expect(src.split("inline-flex min-h-11 items-center rounded-full").length - 1).toBe(3);
  });
});
