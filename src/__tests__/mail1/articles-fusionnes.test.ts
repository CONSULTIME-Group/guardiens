import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { OWNER_STAGE_ARTICLES } from "@/lib/ownerArticleStages";
import { SPECIES_ARTICLES } from "@/data/breedLinks";
import { LOCAL_ARTICLE_DEPARTMENTS } from "@/lib/articleDepartment";
import { getCityContent } from "@/data/cityContent";

/** Lot MAIL1 : neuf articles fusionnés le 29/12/2026, et deux plus anciens encore cités par le tableau de bord. */
const FUSIONNES = [
  "devenir-gardien-urgence-guardiens",
  "pet-sitting-saint-etienne-loire",
  "pet-sitting-grenoble-chartreuse",
  "pet-sitting-lyon-ouest-lyonnais",
  "arroser-plantes-vacances-annecy",
  "jardinage-entraide-quartier-lyon",
  "jardinage-entraide-locale-grenoble",
  "jardinage-entraide-quartier-annecy",
  "bien-etre-animal-pendant-absence",
  "securite-confiance-house-sitting",
  "house-sitting-vs-pension-comparatif",
  // Lot CAN1, 31/12/2026.
  "garde-animaux-haute-savoie-guide",
  "house-sitting-haute-savoie-annecy-megeve",
  "parcs-balades-chiens-annecy-guide",
  "garde-animaux-domicile-chien-chat",
  "checklist-partir-vacances-animaux",
  "house-sitting-aix-les-bains",
];

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

describe("MAIL1 : le code pointe vers les articles d'arrivée", () => {
  it.each(["src/pages/EmergencySitter.tsx", "src/components/articles/ArticleRenderer.tsx", "src/data/cityContent.ts", "src/data/departmentCorners.ts", "src/data/ressources.ts"])(
    "%s ne lie aucun article fusionné",
    (p) => {
      const source = read(p);
      expect(FUSIONNES.filter((s) => source.includes(`/actualites/${s}"`) || source.includes(`/actualites/${s})`) || source.includes(`articleSlug: "${s}"`))).toEqual([]);
    },
  );

  it("les lectures du tableau de bord et des fiches de race sont directes, sans doublon", () => {
    for (const { slugs } of Object.values(OWNER_STAGE_ARTICLES)) {
      expect(slugs.filter((s) => FUSIONNES.includes(s))).toEqual([]);
      expect(new Set(slugs).size).toBe(slugs.length);
    }
    const especes = Object.values(SPECIES_ARTICLES).flat().map((a) => a.slug);
    expect(especes.filter((s) => FUSIONNES.includes(s))).toEqual([]);
    expect(FUSIONNES.filter((s) => s in LOCAL_ARTICLE_DEPARTMENTS)).toEqual([]);
  });

  it("les pages Lyon et Grenoble reprennent les passages utiles et sourcés", () => {
    const texte = (v: string) => getCityContent(v)!.articleSections.map((s) => s.content).join("\n");
    expect(texte("lyon")).toContain("/house-sitting/ecully");
    expect(texte("lyon")).toContain("Lacroix-Laval");
    expect(texte("grenoble")).toContain("reserve-naturelle-des-hauts-de-chartreuse");
    for (const v of ["lyon", "grenoble"]) expect(texte(v)).toContain("/actualites/prix-garde-animaux-maison");
  });

  it("les cartes « À lire aussi » écartent les articles fusionnés ou hors index (MAIL2)", () => {
    const page = read("src/pages/ArticleDetail.tsx");
    const debut = page.indexOf("async function loadArticleExtras");
    const bloc = page.slice(debut, page.indexOf("// Cross-link: city guide", debut));
    expect(bloc.match(/\.not\("noindex", "is", true\)/g)).toHaveLength(3);
    expect(bloc).toContain('.from("redirects")');
    expect(bloc).toContain("merged.filter((a) => !moved.has(a.slug))");
  });
});
