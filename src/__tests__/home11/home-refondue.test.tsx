/**
 * Lot HOME11 (13/12/2026, audit claude/lots/audit-home-12-decembre-2026.md,
 * maquette Claude Design « Home Guardiens : avant et après », « ok go fusionne
 * publie tout » de Jérémie) : verrous de la home refondue.
 */
import { legacyIndexHtml } from "@/test/legacyIndexHtml";
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const read = (p: string) => readFileSync(p, "utf8");
const fr = JSON.parse(read("src/i18n/locales/fr/common.json"));
const landing = read("src/pages/Landing.tsx");

describe("HOME11 · hero", () => {
  it("porte les mots recherchés en H1 discret et garde le slogan en grand", () => {
    expect(fr.landing.hero.h1).toBe("Garde de maison et d'animaux, entraide et sorties");
    const hero = landing.slice(landing.indexOf("SECTION 1, HERO"), landing.indexOf("EN CE MOMENT"));
    expect(hero).toMatch(/<h1[^>]*>\s*\{t\("landing\.hero\.h1"\)\}/);
    expect(hero).toContain('t("landing.hero.title_main")');
    expect(hero.match(/<h1/g)?.length).toBe(1);
    // Aucune phrase de description longue dans le hero.
    expect(hero).not.toContain("landing.hero.lede");
  });

  it("garde la photo prioritaire de HOME1", () => {
    expect(landing).toContain('loading="eager"');
  });

  it("affiche le compteur des inscrits, sans mention presse dans le hero (HOME13, pied de page seul)", () => {
    expect(landing).toContain("Gratuit, partout en France");
    expect(landing).not.toContain("PRESS_HIGHLIGHT_UNTIL");
    expect(landing).not.toContain("PRESS_ARTICLE_URL");
    expect(landing).not.toContain("LE_PROGRES_LOGO");
  });
});

describe("HOME11 · contenu", () => {
  it("parle des gens du coin avec retenue et sans tiret long", () => {
    const files = ["HomeActivities", "HomeChoose", "HomeFacts", "HomeGroups", "CityAnswerSection", "HomeReviewPairs", "LiveListingsStrip"].map((n) => read(`src/components/landing/${n}.tsx`));
    for (const src of files) {
      expect(src).not.toMatch(/gens du coin/i);
      expect(src).not.toMatch(/\bvoisin/i);
    }
    expect(fr.footer.definition).not.toMatch(/gens du coin/);
  });
});

describe("HOME11 · référencement et pied de page", () => {
  it("aligne le title et la description sur le H1", () => {
    const title = "Garde de maison et d'animaux, entraide et sorties | Guardiens";
    expect(fr.landing.meta_title).toBe(title);
    expect(read("src/data/siteRoutes.ts")).toContain(title);
    expect(legacyIndexHtml()).toContain(`<title>${title}</title>`);
    expect(fr.landing.meta_description.length).toBeLessThanOrEqual(155);
    expect(fr.landing.meta_description).toContain("Guardiens est gratuit");
  });

  it("retire la FAQPage du JSON-LD de l'accueil", () => {
    const jsonLd = read("src/components/landing/HomeJsonLd.tsx");
    expect(jsonLd).not.toContain("FAQPage");
    expect(jsonLd).not.toContain("#faq");
  });

  it("range le pied de page sur les pages vues par Google, sans mention bêta", () => {
    const footer = read("src/components/layout/PublicFooter.tsx");
    expect(fr.footer.version).not.toMatch(/bêta/i);
    expect(fr.footer.tagline).toBe("Près de chez vous, il y a toujours quelqu'un.");
    expect(footer).not.toContain("GENERIC_DEPARTMENTS");
    expect(footer).not.toContain("MISSIONS_CITY_INDEX");
    expect(footer).not.toContain("voyager-gratuitement-france-house-sitting");
    for (const slug of ["grenoble", "strasbourg", "annecy", "toulouse"]) expect(footer).toContain(`slug: "${slug}"`);
    expect(footer).toContain('to: "/questions"');
  });
});
