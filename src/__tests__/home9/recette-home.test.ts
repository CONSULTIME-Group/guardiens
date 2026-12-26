import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { displayName, proofExcerpt, PROOF_EXCERPT_MAX } from "@/lib/socialProofDisplay";

/**
 * Lot HOME9 (29/11/2026), recette de la home du même jour :
 * avis coupé en plein mot (« Nous recom »), prénoms et villes en capitales ou
 * en minuscules, manifeste en tournure négative, bouton « Retour » sur la
 * home au téléphone, liens « Voir les … » de 20 px de haut.
 */
const read = (p: string) => readFileSync(resolve(process.cwd(), p), "utf8");

describe("HOME9 : avis de la home", () => {
  it("arrête un avis long sur sa dernière phrase complète", () => {
    const martine = "Nous avons été ravis de votre présence pour prendre soin de nos animaux. Votre attention et votre engagement ont été très appréciés. Le fait que vous ayez envoyé des photos régulièrement a été une excellente initiative et nous a beaucoup rassurés durant notre absence. Nous avons retrouvé nos Spitz et notre chat en pleine forme, ce qui témoigne de la qualité de votre garde. Nous recom";
    const out = proofExcerpt(martine);
    expect(out.length).toBeLessThanOrEqual(PROOF_EXCERPT_MAX);
    expect(out.endsWith("durant notre absence.")).toBe(true);
    expect(martine.startsWith(out)).toBe(true);
  });

  it("coupe une longue phrase au dernier mot entier, avec « … »", () => {
    const long = `Nous avons retrouvé ${"nos animaux et la maison en pleine forme, ".repeat(10)}nous recommandons vivement`;
    const out = proofExcerpt(long);
    expect(out.length).toBeLessThanOrEqual(PROOF_EXCERPT_MAX + 1);
    expect(out.endsWith("…")).toBe(true);
    expect(out).not.toMatch(/,…$/);
    expect(long.startsWith(out.slice(0, -1))).toBe(true);
  });

  it("laisse un avis court intact, espaces resserrés et point suivi d'un espace", () => {
    expect(proofExcerpt("Très   belle rencontre.")).toBe("Très belle rencontre.");
    expect(proofExcerpt("aucunement stressés.Christophe et Pascale")).toBe("aucunement stressés. Christophe et Pascale");
  });

  it("remet en forme prénoms et villes saisis en capitales ou en minuscules", () => {
    expect(displayName("cécile")).toBe("Cécile");
    expect(displayName("MARTINE")).toBe("Martine");
    expect(displayName("CARHAIX PLOUGUER")).toBe("Carhaix Plouguer");
    expect(displayName("PLOGASTEL ST GERMAIN")).toBe("Plogastel St Germain");
    expect(displayName("Saint vulbas")).toBe("Saint Vulbas");
    expect(displayName("Christophe et  Pascale")).toBe("Christophe et Pascale");
    expect(displayName("Thouaré-sur-Loire")).toBe("Thouaré-sur-Loire");
    expect(displayName("Le Tuzan")).toBe("Le Tuzan");
    expect(displayName("McDonald")).toBe("McDonald");
  });

  it("la section des avis passe par ces deux fonctions", () => {
    const src = read("src/components/landing/LivedItSection.tsx");
    expect(src).toContain("proofExcerpt(item.proof_text)");
    expect(src).toContain("displayName(item.first_name)");
    expect(src).toContain("displayName(item.city)");
  });
});

describe("HOME9 : manifeste, retour et liens", () => {
  it("le manifeste dit ce que faisaient les fondateurs, sans négation", () => {
    const fr = JSON.parse(read("src/i18n/locales/fr/common.json"));
    expect(fr.landing.manifesto.title_1).toBe("On gardait des maisons.");
    expect(fr.landing.manifesto.title_2).toBe("On collectionnait des vies.");
  });

  it("aucun bouton « Retour » sur la home", () => {
    expect(read("src/components/layout/BackButton.tsx")).toMatch(/PRIMARY_HUBS = \[\s*"\/",/);
  });

  it("les liens « Voir les … » de la vitrine font 44 px de haut", () => {
    const src = read("src/components/landing/LiveListingsStrip.tsx");
    const links = src.match(/className="[^"]*">Voir les (gardes|coups de main|sorties)</g) ?? [];
    expect(links).toHaveLength(6);
    for (const link of links) expect(link).toContain("min-h-11");
  });
});
