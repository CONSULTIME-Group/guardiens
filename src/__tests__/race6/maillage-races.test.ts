import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  BREED_ARTICLE_PAIRS,
  RACE3_MERGED_ARTICLES,
  articleForBreed,
  breedFicheHref,
  fichesForArticle,
  siblingBreeds,
  speciesArticlesFor,
} from "@/data/breedLinks";
import { splitBeforeMistakes } from "@/lib/breedPageModel";

const read = (p: string) => readFileSync(p, "utf-8");

describe("RACE6 : maillage des fiches de race", () => {
  it("chaque fiche liée a son article et chaque article sa fiche, dans les deux sens", () => {
    expect(BREED_ARTICLE_PAIRS).toHaveLength(12);
    for (const p of BREED_ARTICLE_PAIRS) {
      // Lot RACE3 : un article fusionné dans sa fiche n'est plus proposé.
      if (!RACE3_MERGED_ARTICLES.has(p.article.slug)) expect(articleForBreed(p.species, p.breed)?.slug).toBe(p.article.slug);
      expect(fichesForArticle(p.article.slug)[0]).toEqual({ species: p.species, breed: p.breed });
    }
  });

  it("la fiche malinois fusionnée renvoie vers berger belge malinois", () => {
    expect(fichesForArticle("malinois-guide-race-complet")[0].breed).toBe("berger belge malinois");
    expect(breedFicheHref({ species: "dog", breed: "berger belge malinois" })).toBe("/races/dog-berger-belge-malinois");
  });

  it("un article qui cite plusieurs races les lie toutes, sans doublon", () => {
    const chien = fichesForArticle("garde-chien-faire-garder-son-chien");
    expect(chien.length).toBe(8);
    expect(new Set(chien.map((f) => f.breed)).size).toBe(8);
    expect(fichesForArticle("bouledogue-francais-guide-race-complet").map((f) => f.breed)).toEqual([
      "bouledogue français",
      "bouledogue anglais",
      "boxer",
    ]);
    expect(fichesForArticle("article-sans-race")).toEqual([]);
  });

  it("articles d'espèce sans répéter l'article de la race, repli pour les autres espèces", () => {
    expect(speciesArticlesFor("dog", "garde-chien-faire-garder-son-chien").map((a) => a.slug)).not.toContain("garde-chien-faire-garder-son-chien");
    expect(speciesArticlesFor("rodent").length).toBeGreaterThan(0);
  });

  it("fiches voisines : la courante exclue, six au plus", () => {
    const all = ["akita", "beagle", "boxer", "carlin", "dalmatien", "teckel", "whippet", "yorkshire"].map((breed) => ({ breed }));
    const s = siblingBreeds(all, "dalmatien", 6);
    expect(s).toHaveLength(6);
    expect(s.map((b) => b.breed)).not.toContain("dalmatien");
    expect(siblingBreeds([{ breed: "rat" }], "rat")).toEqual([]);
  });

  it("l'appel à publier se glisse avant « Erreurs classiques à éviter »", () => {
    const md = `${"x".repeat(300)}\n## Conseils pratiques pour le gardien\nTexte\n## Erreurs classiques à éviter\nFin`;
    const parts = splitBeforeMistakes(md);
    expect(parts?.[0].endsWith("Texte")).toBe(true);
    expect(parts?.[1].startsWith("## Erreurs classiques")).toBe(true);
    expect(splitBeforeMistakes("## Erreurs classiques\ncourt")).toBeNull();
  });

  it("fiche, article et pied de page portent les liens", () => {
    const page = read("src/pages/BreedPage.tsx");
    expect(page).toContain('data-testid="breed-inline-cta"');
    expect(page).toContain('data-testid="breed-related"');
    expect(read("src/pages/ArticleDetail.tsx")).toContain("<ArticleBreedFiches slug={article.slug} />");
    expect(read("src/components/layout/PublicFooter.tsx")).toContain('to="/races"');
    expect(JSON.parse(read("src/i18n/locales/fr/common.json")).footer.links.breeds).toBe("Fiches de race");
  });
});
