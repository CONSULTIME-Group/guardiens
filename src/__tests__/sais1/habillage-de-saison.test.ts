/**
 * Lot SAIS1 du 13/12/2026 : habillage de saison, l'hiver seul (du 1er décembre
 * au 21 mars, heure de Paris). La saison entre par les scènes du hero. Ouvert à
 * tous depuis le 13/12/2026 ; ?saison=off le retire pour l'onglet.
 */
import { beforeEach, describe, expect, it } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import {
  applySeasonDressing,
  currentDressing,
  dressingForDate,
  SEASON_ART,
  SEASON_DRESSING_LIVE,
  SEASON_GREETINGS,
  seasonalGardesArt,
} from "@/lib/seasonDressing";
import { HERO_SEASON_SCENES, heroSeasonPhoto, heroSeasonVideo } from "@/lib/heroSeasonScenes";
import { HERO_SCENES } from "@/components/landing/HeroScenes";
import { currentSeason } from "@/lib/seasonalBrand";

const at = (iso: string) => new Date(iso);
const setSearch = (search: string) => window.history.replaceState({}, "", `/${search}`);
const root = resolve(__dirname, "../../..");

beforeEach(() => {
  window.sessionStorage.clear();
  setSearch("");
  delete document.documentElement.dataset.season;
});

describe("calendrier, heure de Paris", () => {
  it("hiver du 1er décembre au 21 mars inclus", () => {
    expect(dressingForDate(at("2026-11-30T23:30:00+01:00"))).toBeNull();
    expect(dressingForDate(at("2026-12-01T00:30:00+01:00"))).toBe("hiver");
    expect(dressingForDate(at("2027-01-15T12:00:00+01:00"))).toBe("hiver");
    expect(dressingForDate(at("2027-03-21T23:30:00+01:00"))).toBe("hiver");
    expect(dressingForDate(at("2027-03-22T00:30:00+01:00"))).toBeNull();
  });
  it("le jour se lit à Paris, pas en UTC", () => {
    // 30 novembre 23 h 30 UTC = 1er décembre 0 h 30 à Paris.
    expect(dressingForDate(at("2026-11-30T23:30:00Z"))).toBe("hiver");
  });
});

describe("interrupteur et aperçu", () => {
  it("interrupteur ouvert depuis le 13/12/2026 : l'hiver pour tous, en saison seulement", () => {
    expect(SEASON_DRESSING_LIVE).toBe(true);
    expect(currentDressing(at("2027-01-20T12:00:00+01:00"))).toBe("hiver");
    expect(currentDressing(at("2027-06-01T12:00:00+02:00"))).toBeNull();
  });
  it("interrupteur fermé : rien sans aperçu", () => {
    expect(currentDressing(at("2027-01-20T12:00:00+01:00"), false)).toBeNull();
  });
  it("interrupteur ouvert : la date décide", () => {
    expect(currentDressing(at("2027-01-20T12:00:00+01:00"), true)).toBe("hiver");
    expect(currentDressing(at("2027-06-01T12:00:00+02:00"), true)).toBeNull();
  });
  it("?saison=hiver montre l'hiver et tient pour l'onglet, ?saison=off retire tout", () => {
    setSearch("?saison=hiver");
    expect(currentDressing(at("2027-06-01T12:00:00+02:00"))).toBe("hiver");
    setSearch("");
    expect(currentDressing(at("2027-06-01T12:00:00+02:00"))).toBe("hiver");
    setSearch("?saison=off");
    expect(currentDressing(at("2027-01-20T12:00:00+01:00"), true)).toBeNull();
  });
  it("une valeur inconnue est ignorée", () => {
    setSearch("?saison=noel");
    expect(currentDressing(at("2027-06-01T12:00:00+02:00"))).toBeNull();
  });
  it("le logotype de Noël garde sa fenêtre, quel que soit l'aperçu (NOEL1)", () => {
    setSearch("?saison=hiver");
    expect(currentSeason(at("2026-12-20T12:00:00+01:00"))).toBe("noel");
    expect(currentSeason(at("2027-01-07T12:00:00+01:00"))).toBeNull();
  });
});

describe("pose sur la page", () => {
  it("applySeasonDressing écrit puis retire data-season", () => {
    setSearch("?saison=hiver");
    expect(applySeasonDressing(document)).toBe("hiver");
    expect(document.documentElement.dataset.season).toBe("hiver");
    setSearch("?saison=off");
    expect(applySeasonDressing(document)).toBeNull();
    expect(document.documentElement.dataset.season).toBeUndefined();
  });
  it("la vignette des gardes suit la saison", () => {
    expect(seasonalGardesArt("/toujours.webp", null)).toBe("/toujours.webp");
    expect(seasonalGardesArt("/toujours.webp", "hiver")).toBe(SEASON_ART.hiver.gardes.src);
  });
});

describe("scènes de saison du hero", () => {
  it("chaque scène a sa phrase, sa description, ses quatre photos et ses deux vidéos", () => {
    for (const scene of HERO_SCENES) {
      const season = HERO_SEASON_SCENES.hiver[scene.key];
      expect(season.phrase).toMatch(/^Pour .+\.$/);
      expect(season.alt.length).toBeGreaterThan(40);
      for (const format of ["portrait-480", "portrait-752", "960", "1344"] as const) {
        const path = resolve(root, "public" + heroSeasonPhoto("hiver", scene.key, format));
        expect(existsSync(path), path).toBe(true);
        expect(readFileSync(path).byteLength, path).toBeLessThan(130_000);
      }
      for (const format of ["16x9", "9x16"] as const) {
        const path = resolve(root, "public" + heroSeasonVideo("hiver", scene.key, format));
        expect(existsSync(path), path).toBe(true);
        expect(readFileSync(path).byteLength, path).toBeLessThan(420_000);
      }
    }
  });
  it("la photo prioritaire, #boot-hero et les préchargements restent ceux de toujours", () => {
    const index = readFileSync(resolve(root, "index.html"), "utf8");
    expect(index).not.toContain("/saison/");
    const landing = readFileSync(resolve(root, "src/pages/Landing.tsx"), "utf8");
    expect(landing).toContain('src="/hero-paysage-1280.webp"');
  });
  it("les couches de saison se posent après le premier affichage, par le lavis", () => {
    const hero = readFileSync(resolve(root, "src/components/landing/HeroScenes.tsx"), "utf8");
    expect(hero).toContain("if (season) return <HeroSeasonLayers");
    expect(hero).toContain("requestAnimationFrame(() => setRevealed(true))");
    expect(hero).toContain("heroSeasonVideo(season, scene.key, format)");
  });
});

describe("fichiers et règles", () => {
  it("chaque aquarelle citée existe dans public/saison, légère", () => {
    for (const art of Object.values(SEASON_ART.hiver)) {
      const path = resolve(root, "public" + art.src);
      expect(existsSync(path), art.src).toBe(true);
      expect(readFileSync(path).byteLength, art.src).toBeLessThan(45_000);
    }
  });
  it("les fonds givrés ne touchent que le thème clair", () => {
    const css = readFileSync(resolve(root, "src/index.css"), "utf8");
    expect(css).toContain('html[data-season="hiver"]:not(.dark)');
    expect(css).not.toContain("header[data-site-header]");
  });
  it("vœux sans tiret long", () => {
    for (const text of Object.values(SEASON_GREETINGS)) expect(text).not.toMatch(/[–—]/);
  });
});
