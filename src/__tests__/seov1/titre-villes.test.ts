import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

describe("SEO-V1, titres des pages villes", () => {
  it("la migration passe « Home sitter à {ville} » au gabarit garde de maison et d'animaux", () => {
    const sql = readFileSync("drizzle/migrations/0173_seo_villes_titre.sql", "utf8");
    expect(sql).toContain("'Garde de maison et d''animaux à ' || substring(meta_title from '^Home sitter à (.+?) : ')");
    expect(sql).toContain("WHERE meta_title LIKE 'Home sitter à % : %'");
  });
  // CAN2 (31/12/2026) : 123 villes disent « maison, chien et chat », Grenoble reste témoin jusqu'au bilan du 28/01/2027.
  it("les titres du code suivent le gabarit de leur groupe", () => {
    const src = readFileSync("src/components/seo/CityPageMeta.tsx", "utf8");
    expect(src).not.toContain("Home sitter à");
    for (const ville of ["Lyon", "Annecy", "Chambéry", "Caluire-et-Cuire"]) expect(src).toContain(`"Garde de maison, chien et chat à ${ville}"`);
    expect(src).toContain('grenoble: "Garde de maison et d\'animaux à Grenoble"');
  });
});
