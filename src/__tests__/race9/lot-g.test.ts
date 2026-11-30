import { describe, it, expect } from "vitest";
import { existsSync, statSync } from "node:fs";
import { BREED_SEO_OVERRIDES } from "@/data/breedSeo";
import { BREED_GUIDES } from "@/data/breedGuides";

const LOT_G = [
  "horse|mérens", "horse|âne du cotentin", "horse|appaloosa",
  "farm_animal|poules marans", "farm_animal|poule pondeuse", "bird|gris du gabon",
];

describe("RACE9 lot G : équidés, volailles, perroquet", () => {
  it("chaque race a son override SEO (title ≤ 48, meta ≤ 155) sans tiret long", () => {
    for (const k of LOT_G) {
      const o = BREED_SEO_OVERRIDES[k];
      expect(o, k).toBeTruthy();
      expect(o.title.length, `${k} title`).toBeLessThanOrEqual(48);
      expect(o.description.length, `${k} desc`).toBeLessThanOrEqual(155);
      expect(`${o.title}${o.h1}${o.description}`).not.toMatch(/[—–]/);
    }
  });

  it("chaque race a son guide PDF servi depuis public/guides-races", () => {
    for (const k of LOT_G) {
      const g = BREED_GUIDES[k];
      expect(g, k).toBeTruthy();
      const path = `public/guides-races/${g.file}`;
      expect(existsSync(path), path).toBe(true);
      expect(statSync(path).size).toBeGreaterThan(15000);
    }
  });
});
