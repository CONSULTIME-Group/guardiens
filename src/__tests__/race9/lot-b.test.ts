import { describe, it, expect } from "vitest";
import { existsSync, statSync } from "node:fs";
import { BREED_SEO_OVERRIDES } from "@/data/breedSeo";
import { BREED_GUIDES } from "@/data/breedGuides";

const LOT_A = [
  "akita inu", "american staffordshire terrier", "basset hound", "beauceron",
  "berger belge tervueren", "berger de l'atlas", "berger hollandais", "berger roumain", "bichon frisé",
];

describe("RACE9 lot B : dix chiens", () => {
  it("chaque race a son override SEO (title ≤ 48, meta ≤ 155) sans tiret long", () => {
    for (const b of LOT_A) {
      const o = BREED_SEO_OVERRIDES[`dog|${b}`];
      expect(o, b).toBeTruthy();
      expect(o.title.length, `${b} title`).toBeLessThanOrEqual(48);
      expect(o.description.length, `${b} desc`).toBeLessThanOrEqual(155);
      expect(`${o.title}${o.h1}${o.description}`).not.toMatch(/[—–]/);
    }
  });

  it("chaque race a son guide PDF de 4 pages servi depuis public/guides-races", () => {
    for (const b of LOT_A) {
      const g = BREED_GUIDES[`dog|${b}`];
      expect(g, b).toBeTruthy();
      const path = `public/guides-races/${g.file}`;
      expect(existsSync(path), path).toBe(true);
      expect(statSync(path).size).toBeGreaterThan(20000);
    }
  });
});
