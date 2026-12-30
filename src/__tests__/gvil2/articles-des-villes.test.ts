import { describe, expect, it } from "vitest";
import { cityInText } from "@/lib/cityGrammar";
import { guideFacts } from "@/lib/guideMesh";

describe("GVIL2 : l'article des villes dans les guides", () => {
  it("contracte et élide dans un texte déjà écrit", () => {
    expect(cityInText("Quel vétérinaire appeler à Le Havre ?", "Le Havre")).toBe("Quel vétérinaire appeler au Havre ?");
    expect(cityInText("Parc à 500 m du centre de Le Mans.", "Le Mans")).toBe("Parc à 500 m du centre du Mans.");
    expect(cityInText("1,5 km du centre de Angers", "Angers")).toBe("1,5 km du centre d'Angers");
    expect(cityInText("Quel vétérinaire appeler à Angers ?", "Angers")).toBe("Quel vétérinaire appeler à Angers ?");
  });
  it("laisse intacts les autres textes et les textes absents", () => {
    expect(cityInText("Parc à 500 m du centre de Lyon.", "Lyon")).toBe("Parc à 500 m du centre de Lyon.");
    expect(cityInText("16 Rue Larue, 76600 Le Havre", "Le Havre")).toBe("16 Rue Larue, 76600 Le Havre");
    expect(cityInText("", "Le Havre")).toBe("");
  });
  it("s'applique aux faits du guide", () => {
    const facts = guideFacts("Le Havre", [{ category: "vet", name: "Joffre", distance_km: 1.3, source_url: "x" } as never], null);
    expect(facts[0].question).toBe("Où est le vétérinaire le plus proche du Havre ?");
    expect(facts[0].answer).toContain("du centre du Havre.");
  });
});
