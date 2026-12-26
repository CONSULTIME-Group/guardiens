/**
 * Lot HOME11 (13/12/2026, audit claude/lots/audit-home-12-decembre-2026.md,
 * maquette Claude Design « Home Guardiens : avant et après », « ok go fusionne
 * publie tout » de Jérémie) : verrous de la home refondue.
 */
import { legacyIndexHtml } from "@/test/legacyIndexHtml";
import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { HERO_SCENES, sceneLayerClass } from "@/components/landing/HeroScenes";
import { HOME_ACTIVITIES, activityCountLine } from "@/components/landing/HomeActivities";
import { AFFINITY_MATCH_ROWS, AFFINITY_MATCH_SCORE } from "@/components/landing/AffinityMatchSection";
import { HOW_IT_WORKS_STEPS } from "@/components/landing/HomeHowItWorks";
import { HomeFacts, homeFacts, membersFact } from "@/components/landing/HomeFacts";

const read = (p: string) => readFileSync(p, "utf8");
const fr = JSON.parse(read("src/i18n/locales/fr/common.json"));
const landing = read("src/pages/Landing.tsx");
const DASHES = /[–—]/;

describe("HOME11 · hero", () => {
  it("porte les mots recherchés en H1 discret et garde le slogan en grand", () => {
    expect(fr.landing.hero.h1).toBe("Garde de maison et d'animaux, entraide et sorties");
    const hero = landing.slice(landing.indexOf("SECTION 1, HERO"), landing.indexOf("BANDE CHIFFRES"));
    expect(hero).toMatch(/<h1[^>]*>\s*\{t\("landing\.hero\.h1"\)\}/);
    expect(hero).toContain('t("landing.hero.title_main")');
    expect(hero.match(/<h1/g)?.length).toBe(1);
    // Aucune phrase de description longue dans le hero.
    expect(hero).not.toContain("landing.hero.lede");
  });

  it("montre quatre scènes, une par usage, avec une phrase courte", () => {
    expect(HERO_SCENES.map((s) => s.key)).toEqual(["garde", "entraide", "sortie", "balade"]);
    for (const scene of HERO_SCENES) {
      expect(scene.phrase).toMatch(/^Pour .+\.$/);
      expect(scene.phrase + scene.alt).not.toMatch(DASHES);
      if (scene.key === "garde") continue;
      for (const file of [`${scene.key}-960.webp`, `${scene.key}-1344.webp`, `${scene.key}-portrait-480.webp`, `${scene.key}-portrait-752.webp`]) {
        expect(existsSync(`public/hero-scenes/${file}`), file).toBe(true);
      }
    }
    expect(existsSync("public/hero-scenes/lavis-mask.png")).toBe(true);
  });

  it("garde la photo prioritaire de HOME1 en première scène, sans masque au premier affichage", () => {
    expect(landing).toContain('loading="eager"');
    expect(landing).toContain('"hero-scene is-active is-first"');
    expect(sceneLayerClass(1, 1, 0)).toBe("hero-scene is-active");
    expect(sceneLayerClass(0, 1, 0)).toBe("hero-scene is-previous");
    expect(sceneLayerClass(2, 1, 0)).toBe("hero-scene is-hidden");
  });

  it("affiche le compteur des inscrits, sans mention presse dans le hero (HOME13, pied de page seul)", () => {
    expect(landing).toContain("membres inscrits, partout en France");
    expect(landing).not.toContain("PRESS_HIGHLIGHT_UNTIL");
    expect(landing).not.toContain("PRESS_ARTICLE_URL");
    expect(landing).not.toContain("LE_PROGRES_LOGO");
  });
});

describe("HOME11 · contenu", () => {
  it("décrit les quatre usages avec des liens vers les pages déjà vues par Google", () => {
    expect(HOME_ACTIVITIES.map((a) => a.title)).toEqual([
      "Garde de maison et d'animaux",
      "Coups de main entre particuliers",
      "Sorties près de chez vous",
      "Où promener son chien",
    ]);
    const links = HOME_ACTIVITIES.flatMap((a) => a.links.map((l) => l.to));
    for (const to of ["/house-sitting/lyon", "/house-sitting/paris", "/house-sitting/grenoble", "/guides/lyon", "/guides"]) expect(links).toContain(to);
    // Les sorties se décrivent par le concept, sans nombre de participants.
    expect(HOME_ACTIVITIES[2].text).not.toMatch(/\d/);
    expect(activityCountLine("balades", { garde: null, entraide: null, sorties: null, guides: 142 })).toBe("142 guides de ville");
    expect(activityCountLine("balades", { garde: null, entraide: null, sorties: null, guides: null })).toBeNull();
  });

  it("dit l'affinité critère par critère, avec des critères du moteur et un score honnête", () => {
    const criteria = AFFINITY_MATCH_ROWS.map((r) => r.criterion);
    for (const c of ["Animaux", "Profil souhaité", "Rythme de vie", "Présence", "Voiture", "Tabac", "Jardin", "Distance"]) expect(criteria).toContain(c);
    expect(AFFINITY_MATCH_ROWS.some((r) => r.level === "near")).toBe(true);
    expect(AFFINITY_MATCH_SCORE).toBeLessThan(100);
  });

  it("raconte « Comment ça marche ? » en trois lignes courtes", () => {
    expect(HOW_IT_WORKS_STEPS).toHaveLength(3);
    for (const step of HOW_IT_WORKS_STEPS) expect(step.text.length).toBeLessThan(60);
  });

  it("donne des faits courts et datés dans « Guardiens en bref »", () => {
    const day = new Date("2026-12-13T10:00:00Z");
    expect(membersFact(2061, day)).toBe("2 061 membres inscrits au 13 décembre 2026 : propriétaires, gardiens et habitants qui s'entraident.");
    expect(membersFact(0, day)).not.toMatch(/\d/);
    const facts = homeFacts(2061, day);
    expect(facts.map((f) => f.term)).toEqual(["Ce que c'est", "Prix", "Où", "Qui", "Depuis", "Confiance", "Rencontre", "Vu dans"]);
    expect(facts.find((f) => f.term === "Rencontre")?.text).toContain("facultative");
    render(<MemoryRouter><HomeFacts members={2061} /></MemoryRouter>);
    expect(screen.getByRole("heading", { name: "Guardiens en bref" })).toBeTruthy();
  });

  it("parle des gens du coin avec retenue et sans tiret long", () => {
    const files = ["HomeActivities", "AffinityMatchSection", "HomeHowItWorks", "HomeFacts", "HeroScenes"].map((n) => read(`src/components/landing/${n}.tsx`));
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
    for (const slug of ["grenoble", "strasbourg", "annecy", "tahiti"]) expect(footer).toContain(`slug: "${slug}"`);
    expect(footer).toContain('to="/questions"');
    expect(fr.footer.links.guide_city).toBe("Où promener son chien à {{city}}");
  });
});
