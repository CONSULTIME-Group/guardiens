/**
 * Lot GUIDE2 (12/12/2026, recette du guide de Lyon et maquette « Guide de
 * ville v4 », « go » de Jérémie) : réponse et fiche en tête, adresses filtrables
 * juste après, balades avant la vie du coin, questions repliées.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { guideFiche, guideSubtitle } from "@/lib/guideFiche";
import { GUIDE_OVERRIDES } from "@/data/guideOverrides";
import { coinFigures, seasonTitle, SEASON_HOW } from "@/lib/keysCoin";

const page = readFileSync("src/pages/GuideDetail.tsx", "utf8");

describe("fiche en tête", () => {
  it("un point à retenir devient une ligne libellé et texte", () => {
    const rows = guideFiche(["Aires canines : parc de la Tête d'Or, parc Blandan.", "Sacs à prévoir partout."], null);
    expect(rows[0]).toEqual({ label: "Aires canines", text: "Parc de la Tête d'Or, parc Blandan." });
    expect(rows[1]).toEqual({ label: "À retenir", text: "Sacs à prévoir partout." });
  });

  it("guide au gabarit d'origine : la règle de laisse, sinon rien", () => {
    expect(guideFiche(undefined, "En laisse en ville.")).toEqual([{ label: "Laisse", text: "En laisse en ville." }]);
    expect(guideFiche(undefined, null)).toEqual([]);
  });

  it("chaque guide refondu a une fiche de 5 lignes au plus", () => {
    for (const [slug, o] of Object.entries(GUIDE_OVERRIDES)) {
      const rows = guideFiche(o.keyPoints, null);
      expect(rows.length, slug).toBeGreaterThan(0);
      expect(rows.length, slug).toBeLessThanOrEqual(5);
    }
  });

  it("le titre garde son texte, la suite en sous-titre du même h1", () => {
    expect(guideSubtitle("parcs, aires canines et règles")).toBe("Parcs, aires canines et règles");
    expect(page).toMatch(/<h1[^>]*>\s*\{h1Main\}\s*\{h1Rest && <span/);
  });
});

describe("ordre de la page", () => {
  it("en-tête, adresses, bloc propriétaire, balades, vie du coin, questions, sources", () => {
    const order = ['data-testid="guide-header"', 'data-testid="guide-places"', "<GuideMapLazy", 'data-testid="guide-places-list"', "<GuideOwnerBlock", "<GuideWalksBlock", "<CoinCarnet", 'data-testid="guide-essentials"', 'data-testid="guide-sources"', "{/* Nearby guides */}"];
    const idx = order.map((t) => page.indexOf(t));
    expect(idx.every((i) => i > 0)).toBe(true);
    expect([...idx].sort((a, b) => a - b)).toEqual(idx);
  });

  it("un seul retour, pas de photo d'en-tête, la règle de sélection écrite", () => {
    expect(page).not.toContain("guide_detail.back");
    expect(page).not.toContain("guide-header.webp");
    expect(page).toContain('data-testid="guide-places-rule"');
    expect(page).toContain("les plus proches du centre");
    expect(page).toContain("Proposez-la");
  });

  it("lot GUIDE2b : la carte reste quand la catégorie choisie n'a aucune position", () => {
    expect(page).toContain("filteredWithCoords.length > 0 ? filteredWithCoords : allWithCoords");
    expect(page).toContain('data-testid="guide-map-note"');
    expect(page).toMatch(/<GuideMapLazy[\s\S]{0,400}bare/);
  });

  it("toutes les adresses restent dans la page, repliées au téléphone", () => {
    expect(page).toContain("max-lg:max-h-[640px]");
    expect(page).toContain('data-testid="guide-places-more"');
  });
});

describe("la vie du coin se comprend", () => {
  it("vocabulaire et objectif", () => {
    expect(coinFigures({ gardes: 0, coups_de_main: 0, sorties: 0, balades: 0, questions: 0, nouveaux: 29 })[0].label).toBe("nouveaux membres");
    expect(seasonTitle({ season_start: "2026-12-01", season_target: 6 })).toBe("Objectif de l'hiver : 6 gestes à plusieurs");
    expect(SEASON_HOW).toMatch(/20 points et le timbre/);
  });
});
