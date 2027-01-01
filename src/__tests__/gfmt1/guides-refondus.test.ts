import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { GUIDE_OVERRIDES } from "@/data/guideOverrides";
import { PUBLISH_VIA_VALUES, readPublishVia } from "@/lib/formPrefill";
import { ownerPublishHref } from "@/lib/almaVisitorSearch";
import { guideOwnerTitle } from "@/lib/guideOwner";

// Lot GFMT1 (07/12/2026) : dix guides de grandes villes refondus (groupe test),
// bloc propriétaire sous « À retenir », témoins laissés au gabarit d'origine.
const TEST = ["nice", "toulon", "rouen", "saint-etienne", "villeurbanne", "pau", "quimper", "valence", "colmar", "thonon-les-bains"];
const TEMOINS = ["aix-les-bains", "roanne", "echirolles", "carpentras", "romans-sur-isere", "saint-chamond", "bourg-en-bresse", "annemasse", "frejus", "begles"];
const JARGON = /aires? d'ébats|canisites?|caniparcs?|caniplage/i;

describe("GFMT1, guides refondus", () => {
  it("le groupe test est refondu, les témoins restent hors liste", () => {
    for (const s of TEST) expect(GUIDE_OVERRIDES[s], s).toBeDefined();
    for (const s of TEMOINS) expect(GUIDE_OVERRIDES[s], s).toBeUndefined();
  });

  it("chaque guide du groupe test a des sources https, des points à retenir et le vocabulaire des recherches", () => {
    for (const s of TEST) {
      const o = GUIDE_OVERRIDES[s];
      expect(o.sources.length, s).toBeGreaterThan(0);
      for (const src of o.sources) expect(src.url, s).toMatch(/^https:\/\//);
      expect(o.keyPoints.length, s).toBeGreaterThanOrEqual(4);
      expect(o.metaTitle.startsWith("Où promener son chien à"), s).toBe(true);
      expect(o.metaTitle, s).not.toMatch(JARGON);
      expect(o.h1, s).not.toMatch(JARGON);
      expect(o.metaDescription.length, s).toBeLessThanOrEqual(160);
    }
  });

  it("textes sans tiret long ni mot proscrit", () => {
    for (const s of TEST) {
      const blob = JSON.stringify(GUIDE_OVERRIDES[s]);
      expect(blob, s).not.toMatch(/[–—]/);
      expect(blob, s).not.toMatch(/voisin/i);
    }
  });

  it("la liste du générateur suit guideOverrides (textes jamais réécrits)", () => {
    const src = readFileSync("supabase/functions/_shared/guide-places/source.ts", "utf8");
    for (const s of TEST) expect(src, s).toContain(`"${s}"`);
  });

  it("bloc propriétaire : chiffre des pages villes, repli sans zéro, publication via=guide", () => {
    expect(guideOwnerTitle("Nice", 11, 26)).toBe("37 gardiens à proximité de Nice, dont 11 sur place");
    expect(guideOwnerTitle("Pau", 0, 0)).toBe("Publiez votre garde à Pau");
    expect(PUBLISH_VIA_VALUES).toContain("guide");
    expect(readPublishVia(new URLSearchParams("via=guide"))).toBe("guide");
    expect(ownerPublishHref(false, "guide")).toBe("/sits/create?via=guide");
    expect(ownerPublishHref(true, "guide")).toBe(`/inscription?role=owner&redirect=${encodeURIComponent("/sits/create?via=guide")}`);
  });

  it("le bloc est sur tous les guides, sauf les dix témoins (lot GVIL7)", () => {
    const page = readFileSync("src/pages/GuideDetail.tsx", "utf8");
    expect(page).toContain("{!isWitness && <GuideOwnerBlock slug={guide.slug} city={guide.city} wideTitle={outings?.ownerTitle} />}");
  });
});
