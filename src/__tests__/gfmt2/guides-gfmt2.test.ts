import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { CITY_FACTS } from "@/data/cityGuideFacts";
import { GUIDE_OVERRIDES } from "@/data/guideOverrides";
import { guideFiche } from "@/lib/guideFiche";

// Lot GFMT2 (12/12/2026) : Paris, Nantes et Chambéry au format sourcé de GFMT1,
// groupe à part (la comparaison GFMT1 contre témoins reste propre). Marseille
// attend la lecture de sa source officielle.
const GFMT2 = ["paris", "nantes", "chambery"];
const JARGON = /aires? d'ébats|canisites?|caniparcs?|caniplage/i;

describe("GFMT2, guides au format sourcé", () => {
  // Marseille, en attente de sa source officielle, est entrée au lot GVIL1 (30/12/2026).
  it("les trois guides sont refondus", () => {
    for (const s of GFMT2) expect(GUIDE_OVERRIDES[s], s).toBeDefined();
  });

  it("titres sur le vocabulaire des recherches, longueurs tenues", () => {
    for (const s of GFMT2) {
      const o = GUIDE_OVERRIDES[s];
      expect(o.metaTitle.startsWith("Où promener son chien à"), s).toBe(true);
      expect(o.h1.startsWith("Où promener son chien à"), s).toBe(true);
      expect(o.metaTitle, s).not.toMatch(JARGON);
      expect(o.h1, s).not.toMatch(JARGON);
      expect(o.metaTitle.length, s).toBeLessThanOrEqual(64);
      expect(o.metaDescription.length, s).toBeLessThanOrEqual(160);
    }
  });

  it("sources https datées, fiche de 4 à 5 lignes avec un libellé court", () => {
    for (const s of GFMT2) {
      const o = GUIDE_OVERRIDES[s];
      expect(o.sources.length, s).toBeGreaterThan(0);
      for (const src of o.sources) {
        expect(src.url, s).toMatch(/^https:\/\//);
        expect(src.label, s).toMatch(/20\d\d|F\d{5}/);
      }
      expect(o.keyPoints.length, s).toBeGreaterThanOrEqual(4);
      expect(o.keyPoints.length, s).toBeLessThanOrEqual(5);
      for (const row of guideFiche(o.keyPoints, null)) expect(row.label, s).not.toBe("À retenir");
    }
  });

  it("ponctuation et vocabulaire de la maison", () => {
    for (const s of GFMT2) {
      const blob = JSON.stringify(GUIDE_OVERRIDES[s]);
      expect(blob, s).not.toMatch(/[–—;]/);
      expect(blob, s).not.toMatch(/voisin/i);
    }
  });

  it("aucun badge « chiens admis » sans source, commerces en adresse indicative", () => {
    for (const s of GFMT2) {
      for (const p of Object.values(GUIDE_OVERRIDES[s].places)) {
        if (p.dogs_welcome) expect(p.description ?? "", s).toMatch(/OpenStreetMap|Ville|Nantes/);
      }
      // Lot GVIL3 : une ville passée au gabarit montre sa liste officielle de parcs.
      if (!CITY_FACTS[s]) expect(Object.keys(GUIDE_OVERRIDES[s].places).length, s).toBeGreaterThan(0);
    }
  });

  it("la liste du générateur suit guideOverrides (textes jamais réécrits)", () => {
    const src = readFileSync("supabase/functions/_shared/guide-places/source.ts", "utf8");
    for (const s of GFMT2) expect(src, s).toContain(`"${s}"`);
  });
});
