import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { BREED_GUIDES, breedGuideFor, breedGuideHref } from "@/data/breedGuides";
import { BREED_SEO_OVERRIDES } from "@/data/breedSeo";

// Verrou RACE7 du 29/11/2026 : un guide PDF de 4 pages par race réécrite,
// servi depuis public/guides-races/ et proposé sur la fiche de race.
const DIR = "public/guides-races";

describe("RACE7, guides pratiques par race", () => {
  const files = readdirSync(DIR);

  it("chaque guide déclaré est présent, et chaque fichier est déclaré", () => {
    const declared = Object.values(BREED_GUIDES).map((g) => g.file).sort();
    expect([...files].sort()).toEqual(declared);
  });

  it("chaque fichier est un vrai PDF de moins de 1 Mo, au nom normalisé", () => {
    for (const f of files) {
      expect(f).toMatch(/^guide-[a-z0-9-]+-guardiens\.pdf$/);
      expect(statSync(`${DIR}/${f}`).size).toBeLessThan(1_000_000);
      expect(readFileSync(`${DIR}/${f}`).subarray(0, 5).toString()).toBe("%PDF-");
    }
  });

  it("un guide accompagne une fiche réécrite (title dans BREED_SEO_OVERRIDES)", () => {
    for (const key of Object.keys(BREED_GUIDES)) expect(BREED_SEO_OVERRIDES[key], key).toBeTruthy();
  });

  it("résolution par espèce et race, lien sous /guides-races/", () => {
    const g = breedGuideFor("dog", "Golden Retriever");
    expect(g?.file).toBe("guide-golden-retriever-guardiens.pdf");
    expect(breedGuideHref(g!)).toBe("/guides-races/guide-golden-retriever-guardiens.pdf");
    expect(breedGuideFor("dog", "bouledogue français")).toBeNull();
  });

  it("la fiche de race propose le téléchargement et le déclare en JSON-LD", () => {
    const src = readFileSync("src/pages/BreedPage.tsx", "utf8");
    expect(src).toContain('data-testid="breed-guide-download"');
    expect(src).toContain('trackEvent("download_clicked", { source: "breed_page"');
    expect(src).toContain("jsonLd.associatedMedia");
  });

  it("aucun tiret long dans les libellés", () => {
    expect(JSON.stringify(BREED_GUIDES)).not.toMatch(/[–—]/);
  });

  it("le Worker laisse passer les PDF sans rendu Prerender", () => {
    const worker = readFileSync("cloudflare-worker-prerender.js", "utf8");
    expect(worker).toMatch(/IGNORED_EXTENSIONS = \/\\\.\([^)]*\|pdf\|/);
  });
});

describe("RACE8, guides par race sur /ressources", () => {
  it("la page /ressources liste chaque guide avec la fiche et le PDF", async () => {
    const { breedGuideList } = await import("@/data/breedGuides");
    const list = breedGuideList();
    expect(list).toHaveLength(Object.keys(BREED_GUIDES).length);
    expect(list.find((g) => g.key === "dog|golden retriever")?.name).toBe("Golden retriever");
    const src = readFileSync("src/pages/Ressources.tsx", "utf8");
    expect(src).toContain('data-testid="ressources-guides-races"');
    expect(src).toContain("breedGuideHref(g.guide)");
  });
});
