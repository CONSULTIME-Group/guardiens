import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  BREED_META_MAX,
  buildBreedH1,
  buildBreedMetaDescription,
  capitalizeBreed,
  stripMarkdownH1,
  toIsoDate,
} from "@/lib/breedPageModel";

const read = (p: string) => readFileSync(p, "utf-8");

describe("RACE1 : fiche de race", () => {
  it("H1 neutre en genre et en nombre, race en tête", () => {
    expect(buildBreedH1(capitalizeBreed("poules marans"))).toBe("Poules marans : guide de garde à domicile");
    expect(buildBreedH1(capitalizeBreed("écaille de tortue"))).toBe("Écaille de tortue : guide de garde à domicile");
  });

  it("meta description écrite, sous 155 caractères, sans markdown", () => {
    for (const b of ["rat", "berger créole", "american staffordshire terrier", "chat des forêts norvégiennes", "x".repeat(140)]) {
      const d = buildBreedMetaDescription(capitalizeBreed(b));
      expect(d.length).toBeLessThanOrEqual(BREED_META_MAX);
      expect(d).not.toMatch(/\*\*|Chien de race/);
    }
    expect(buildBreedMetaDescription("Berger créole")).toMatch(/^Berger créole : caractère, besoins, santé/);
  });

  it("le markdown ne porte jamais de H1", () => {
    expect(stripMarkdownH1("# Titre\n\nTexte\n\n## Partie")).toBe("Texte\n\n## Partie");
    expect(stripMarkdownH1("Intro\n# Autre\n## Partie")).toBe("Intro\n## Autre\n## Partie");
  });

  it("date ISO ou null", () => {
    expect(toIsoDate("2026-10-12T08:00:00Z")).toBe("2026-10-12T08:00:00.000Z");
    expect(toIsoDate("n'importe quoi")).toBeNull();
    expect(toIsoDate(null)).toBeNull();
  });

  it("la fiche appelle à publier, sans liste de villes codée en dur", () => {
    const page = read("src/pages/BreedPage.tsx");
    expect(page).toContain("Publier une annonce de garde");
    expect(page).toContain('"/inscription?role=owner"');
    expect(page).toContain('to="/house-sitting"');
    expect(page).not.toContain("CITIES");
  });

  it("aucune promesse de fiches « rédigées à partir de gardes réelles »", () => {
    const fr = read("src/i18n/locales/fr/common.json");
    const routes = read("src/data/siteRoutes.ts");
    const listing = JSON.parse(fr).breeds_listing;
    expect(`${listing.subtitle} ${listing.meta_description}`).not.toMatch(/gardes réelles/);
    expect(routes).not.toMatch(/Guides rédigés à partir de gardes réelles/);
  });
});
