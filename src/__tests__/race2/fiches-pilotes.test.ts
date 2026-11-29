import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { BREED_SEO_OVERRIDES, breedSeoOverride } from "@/data/breedSeo";
import { renderFaqBlocks, splitBeforeMistakes } from "@/lib/breedPageModel";
import { parseFaqFromMarkdown } from "@/lib/parseFaq";
import { TITLE_MAX, TITLE_SUFFIX } from "@/lib/seoTitle";

describe("RACE2 : fiches pilotes", () => {
  it("fiches réécrites (5 pilotes RACE2, 2 créées RACE5), title sous 60 signes, description sous 155, ponctuation de la charte", () => {
    expect(Object.keys(BREED_SEO_OVERRIDES)).toHaveLength(15);
    for (const o of Object.values(BREED_SEO_OVERRIDES)) {
      expect((o.title + TITLE_SUFFIX).length).toBeLessThanOrEqual(TITLE_MAX);
      expect(o.description.length).toBeLessThanOrEqual(155);
      expect(`${o.title} ${o.h1} ${o.description}`).not.toMatch(/[–—]|voisin/i);
    }
  });

  it("la clé suit l'espèce et le nom officiel, casse comprise", () => {
    expect(breedSeoOverride("dog", "Berger créole")?.title).toMatch(/^Berger créole/);
    expect(breedSeoOverride("cat", "berger créole")).toBeNull();
  });

  it("la FAQ s'affiche en titres de niveau 3 et reste lue par le JSON-LD", () => {
    const md = "Intro\n\n## Questions fréquentes\n\n:::faq\n**Combien vit-il ?**\n\nEnviron 12 ans.\n\n**Est-il calme ?**\n\nOui.\n:::\n";
    const out = renderFaqBlocks(md);
    expect(out).toContain("### Combien vit-il ?");
    expect(out).not.toContain(":::");
    expect(parseFaqFromMarkdown(md)).toHaveLength(2);
  });

  it("l'appel à publier se place avant la FAQ quand la fiche n'a plus « Erreurs classiques »", () => {
    const md = `${"x".repeat(300)}\n## Faire garder\nTexte\n## Questions fréquentes sur le whippet\nFin`;
    expect(splitBeforeMistakes(md)?.[1].startsWith("## Questions fréquentes")).toBe(true);
  });

  it("la fiche lit la surcharge et émet la FAQ", () => {
    const page = readFileSync("src/pages/BreedPage.tsx", "utf-8");
    expect(page).toContain("breedSeoOverride(breed.species, breed.breed)");
    expect(page).toContain("buildFaqSchema(faqItems)");
  });
});
