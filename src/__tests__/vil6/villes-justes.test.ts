/** Lot VIL6 (29/12/2026) : justesse des textes et des liens communs aux pages ville. */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { cityAt, cityOf } from "@/lib/cityGrammar";
import { sitterName } from "@/lib/departmentOwnerPage";
import { getCityContent } from "@/data/cityContent";
import { pilotFaq, pilotProofLine } from "@/data/cityPilotV2";

const read = (p: string) => readFileSync(p, "utf8");

describe("VIL6, pages ville", () => {
  it("nomme les territoires avec leur article", () => {
    expect(cityAt("Beaujolais")).toBe("dans le Beaujolais");
    expect(cityOf("Monts du Lyonnais")).toBe("des Monts du Lyonnais");
    expect(pilotProofLine("Tahiti", 12, 5)).toBe("17 gardiens à proximité de Tahiti, dont 12 sur place");
  });
  it("écrit les prénoms avec une majuscule", () => {
    expect(sitterName("HELENE")).toBe("Helene");
    expect(sitterName("roland")).toBe("Roland");
    expect(sitterName("Sophie et Sébastien")).toBe("Sophie et Sébastien");
  });
  it("ne renvoie pas vers un service fermé et garde le conseil utile", () => {
    const body = read("src/components/city/CityPilotV2Body.tsx");
    expect(body).not.toContain("/gardien-urgence");
    expect(body).toContain("/actualites/prix-garde-animaux-maison");
    const answers = pilotFaq("Lille", {}).map((f) => f.a).join(" ");
    expect(answers).toContain("personne relais");
    expect(answers).not.toContain("gardiens d'urgence");
  });
  it("Caluire et Chambéry : chiffres sourcés, sans adresse inventée", () => {
    for (const slug of ["caluire-et-cuire", "chambery"]) {
      const text = getCityContent(slug)?.articleSections.map((s) => s.content).join("\n") ?? "";
      expect(text).toContain("Insee, recensement 2023");
      expect(text).toContain("**Personne relais**");
    }
    expect(read("src/data/cities.ts")).not.toMatch(/Montribloud|Halles de l'Île/);
  });
});
