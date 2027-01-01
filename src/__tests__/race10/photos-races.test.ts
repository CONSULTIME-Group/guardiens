/** Lot RACE10 : la photo d'une fiche de race vient d'une page qui parle de l'animal. */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { pickWikiImage, wikiPageImage, wikiTitleCandidates } from "../../../supabase/functions/_shared/breeds/breedWikiImage.ts";
import { resolveBreedFiche } from "@/lib/breedFicheMatch";
import { liveMergedBreedTarget } from "@/lib/breedFicheMerges";

const page = (description: string, pageimage: string, categories: string[] = []) => ({
  description,
  pageimage,
  categories: categories.map((title) => ({ title: `Catégorie:${title}` })),
  thumbnail: { source: `https://upload.wikimedia.org/x/1200px-${pageimage}.jpg` },
});

describe("RACE10 : photo des fiches de race", () => {
  it("refuse les homonymes constatés le 01/01/2027", () => {
    expect(wikiPageImage("dog", page("grande île de l'océan Atlantique nord-ouest", "Newfoundland_OSE2002210.jpg", ["Terre-Neuve"]))).toBeNull();
    expect(wikiPageImage("cat", page("ville en Inde, capitale du Maharashtra", "Gateway_of_India_-Mumbai.jpg", ["Bombay"]))).toBeNull();
    expect(wikiPageImage("cat", page("langue scandinave parlée en Norvège", "Idioma_noruego.png", ["Langue en Norvège"]))).toBeNull();
  });

  it("accepte la page de l'animal, par sa description ou par ses catégories", () => {
    expect(wikiPageImage("dog", page("race de chien", "Ohle01.jpg"))).toContain("Ohle01");
    expect(wikiPageImage("cat", page("", "Bombay_femelle.jpg", ["Race de chat originaire des États-Unis"]))).toContain("Bombay_femelle");
  });

  it("refuse une carte et une autre espèce, même sur une page d'animal", () => {
    expect(wikiPageImage("dog", page("race de chien", "Norway_location_map.png"))).toBeNull();
    expect(wikiPageImage("dog", page("race de chat", "Chat.jpg"))).toBeNull();
    expect(wikiPageImage("inconnue", page("race de chien", "Chien.jpg"))).toBeNull();
  });

  it("lit d'abord le titre précisé", () => {
    expect(wikiTitleCandidates("dog", "terre-neuve")[0]).toBe("Terre-neuve (chien)");
    expect(wikiTitleCandidates("cat", "bombay")[0]).toBe("Bombay (chat)");
    expect(wikiTitleCandidates("dog", "griffon bleu de gascogne")).toContain("Griffon Bleu de Gascogne");
    expect(wikiTitleCandidates("nac", "lapin")[0]).toBe("Lapin");
  });

  it("suit l'ordre des titres et les renvois de Wikipédia, page homonyme écartée", () => {
    const answer = {
      query: {
        redirects: [{ from: "Terre-neuve (chien)", to: "Terre-Neuve (chien)" }],
        pages: {
          "1": { title: "Terre-Neuve", ...page("grande île", "Ile.jpg") },
          "2": { title: "Terre-Neuve (chien)", ...page("race de chien", "Ohle01.jpg") },
        },
      },
    };
    expect(pickWikiImage("dog", wikiTitleCandidates("dog", "terre-neuve"), answer)).toMatchObject({ title: "Terre-Neuve (chien)" });
    expect(pickWikiImage("dog", ["Terre-Neuve"], answer)).toBeNull();
    expect(pickWikiImage("dog", ["Terre-Neuve"], {})).toBeNull();
  });

  it("la fonction passe par ce filtre", () => {
    const fn = readFileSync("supabase/functions/generate-breed-profile/index.ts", "utf-8");
    expect(fn).toContain("pickWikiImage(species, titles");
    expect(fn).toContain("description|categories");
  });
});

describe("RACE10 : quatre noms corrigés", () => {
  const rows = ["pinscher", "pitbull", "berger des abruzzes", "bouvier d'appenzell"].map((breed) => ({ species: "dog", breed }));

  it.each([
    ["pinsher", "pinscher"],
    ["pitbul", "pitbull"],
    ["berger des abbruzzes", "berger des abruzzes"],
    ["bouvien d'appenzell", "bouvier d'appenzell"],
  ])("%s mène à %s, par l'animal d'un membre comme par l'ancienne adresse", (old, name) => {
    expect(resolveBreedFiche("dog", old, rows)?.breed).toBe(name);
    expect(liveMergedBreedTarget("dog", old, rows)).toBe(name);
    // Avant le renommage en base, l'ancienne fiche reste visible.
    expect(liveMergedBreedTarget("dog", old, [{ species: "dog", breed: old }])).toBeNull();
  });
});
