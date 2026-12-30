/** Lot GVIL8 : le générateur écrit « du centre d'Arles », comme le site. */
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { cityOf } from "@/lib/cityGrammar";
import { ofCity } from "../../../supabase/functions/_shared/guide-places/source";

describe("GVIL8, article devant la ville", () => {
  it("le serveur et le site suivent la même règle", () => {
    for (const c of ["Arles", "Annecy", "Écully", "Le Puy-en-Velay", "Les Sables-d'Olonne", "La Rochelle", "Lyon", "Hyères", "Hendaye", "Haguenau", "Beaujolais", "Monts du Lyonnais"]) {
      expect(ofCity(c), c).toBe(cityOf(c));
    }
  });
  it("aucun « centre de {ville} » écrit en dur dans le générateur", () => {
    const src = readFileSync("supabase/functions/_shared/guide-places/source.ts", "utf8");
    expect(src).not.toMatch(/centre de \$\{/);
  });
});
