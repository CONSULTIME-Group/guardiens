import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

/** Lot LIS12 (14/12/2026, revue de tous les écrans au téléphone, lot B : Sorties, Chantiers, Questions). */
const read = (p: string) => readFileSync(p, "utf8");

describe("LIS12 · sous-onglets de l'Entraide au téléphone", () => {
  it("idées, pourquoi et articles repliés au téléphone", () => {
    for (const p of ["src/pages/Sorties.tsx", "src/pages/ProjetsListing.tsx"]) {
      const src = read(p);
      expect(src, p).toContain('<LookMaybeFold on={lookPhone} id="idees"');
      expect(src, p).toContain('<LookMaybeFold on={lookPhone} id="loin"');
    }
    expect(read("src/pages/QuestionsHub.tsx")).toContain('<LookMaybeFold on={lookPhone} id="comment"');
  });
  it("Chantiers : un seul bouton peint au téléphone", () => {
    const src = read("src/pages/ProjetsListing.tsx");
    expect(src).toContain("{...(lookPhone ? lavisProps() : {})}>Proposer mon chantier");
    expect(src).toContain("projets.length > 0 && !lookPhone && (");
  });
});
