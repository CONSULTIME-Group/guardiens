import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { breedSeoOverride } from "@/data/breedSeo";
import { BREED_ARTICLE_PAIRS, RACE3_MERGED_ARTICLES, articleForBreed, speciesArticlesFor } from "@/data/breedLinks";

// Lot RACE3 : un article fusionné dans sa fiche n'est plus proposé par la
// fiche, et une cible en chemin absolu sort de /actualites.
describe("RACE3, articles fusionnés dans leur fiche", () => {
  it("chaque article fusionné correspond à une paire connue", () => {
    const slugs = new Set(BREED_ARTICLE_PAIRS.map((p) => p.article.slug));
    for (const s of RACE3_MERGED_ARTICLES) expect(slugs.has(s)).toBe(true);
  });

  it("la fiche ne renvoie plus vers son article fusionné", () => {
    expect(articleForBreed("dog", "berger allemand")).toBeNull();
    expect(articleForBreed("dog", "berger australien")).toBeNull();
    expect(articleForBreed("cat", "persan")).toBeNull();
    expect(articleForBreed("cat", "bengal")).toBeNull();
    // Le bouledogue français garde son article (intention « chaleur »).
    expect(articleForBreed("dog", "bouledogue français")?.slug).toBe("bouledogue-francais-guide-race-complet");
  });

  it("aucun article fusionné dans les listes par espèce", () => {
    for (const sp of ["dog", "cat", "horse", "farm_animal"]) {
      for (const a of speciesArticlesFor(sp)) expect(RACE3_MERGED_ARTICLES.has(a.slug)).toBe(false);
    }
  });

  it("phase B : 11 articles fusionnés, chacun avec un title de fiche réécrite", () => {
    expect(RACE3_MERGED_ARTICLES.size).toBe(11);
    for (const p of BREED_ARTICLE_PAIRS) {
      if (RACE3_MERGED_ARTICLES.has(p.article.slug) && !["berger allemand", "berger australien", "persan"].includes(p.breed)) {
        expect(breedSeoOverride(p.species, p.breed)).toBeTruthy();
      }
    }
  });

  it("ArticleDetail suit une cible en chemin absolu", () => {
    const src = readFileSync("src/pages/ArticleDetail.tsx", "utf8");
    // Lot SSR-B : la lecture rend la redirection, la page la suit (canonicalRedirect).
    expect(src).toContain('if (red.slug_to.startsWith("/")) return { article: null, canonicalRedirect: red.slug_to };');
    expect(src).toContain("const canonicalRedirect = main?.canonicalRedirect ?? null;");
  });
});
