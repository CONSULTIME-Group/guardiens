/** Lot VIL5 (27/12/2026) : chaque page ville emploie les mots tapés dans Google. */
import { describe, expect, it } from "vitest";
import { CITY_PILOT_V2, pilotFaq, pilotIntro, resolveCityV2 } from "@/data/cityPilotV2";

describe("VIL5", () => {
  it.each(["lyon", "le-havre", "annecy", ...Object.keys(CITY_PILOT_V2)])("%s : home sitter et garde d'animaux, sans question en double", (slug) => {
    const city = slug === "le-havre" ? "Le Havre" : slug[0].toUpperCase() + slug.slice(1);
    const v2 = resolveCityV2(slug, city, null);
    const questions = pilotFaq(city, v2).map((f) => f.q);
    expect(pilotIntro(city, v2)).toContain("Un gardien loge chez vous et s'occupe de votre chien, de votre chat et de la maison.");
    expect(questions.filter((q) => q.startsWith("Comment trouver un home sitter"))).toHaveLength(1);
    expect(questions.filter((q) => q.includes("garde d'animaux à domicile"))).toHaveLength(1);
    expect(new Set(questions).size).toBe(questions.length);
  });
  it("accorde le nom de la ville", () => {
    expect(pilotFaq("Le Havre", {}).map((f) => f.q)).toContain("Comment trouver un home sitter au Havre ?");
  });
});
