/**
 * Lot SAIS1 du 13/12/2026 : habillage de saison. Noël du 1er décembre au
 * 6 janvier, hiver du 7 janvier au 21 mars, heure de Paris. Tant que
 * l'interrupteur est fermé, seul l'aperçu ?saison= montre l'habillage.
 */
import { beforeEach, describe, expect, it } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import {
  applySeasonDressing,
  currentDressing,
  dressingForDate,
  isWinterWindow,
  SEASON_ART,
  SEASON_DRESSING_LIVE,
  SEASON_GREETINGS,
  seasonalGardesArt,
} from "@/lib/seasonDressing";
import { currentSeason } from "@/lib/seasonalBrand";

const at = (iso: string) => new Date(iso);
const setSearch = (search: string) => window.history.replaceState({}, "", `/${search}`);

beforeEach(() => {
  window.sessionStorage.clear();
  setSearch("");
  delete document.documentElement.dataset.season;
});

describe("calendrier des saisons, heure de Paris", () => {
  it("Noël du 1er décembre au 6 janvier inclus", () => {
    expect(dressingForDate(at("2026-12-01T00:30:00+01:00"))).toBe("noel");
    expect(dressingForDate(at("2026-12-25T12:00:00+01:00"))).toBe("noel");
    expect(dressingForDate(at("2027-01-06T23:30:00+01:00"))).toBe("noel");
    expect(dressingForDate(at("2026-11-30T23:30:00+01:00"))).toBeNull();
  });
  it("hiver du 7 janvier au 21 mars inclus", () => {
    expect(dressingForDate(at("2027-01-07T00:30:00+01:00"))).toBe("hiver");
    expect(dressingForDate(at("2027-02-14T12:00:00+01:00"))).toBe("hiver");
    expect(dressingForDate(at("2027-03-21T23:30:00+01:00"))).toBe("hiver");
    expect(dressingForDate(at("2027-03-22T00:30:00+01:00"))).toBeNull();
    expect(isWinterWindow(at("2027-01-06T23:30:00+01:00"))).toBe(false);
  });
  it("le jour se lit à Paris, pas en UTC", () => {
    // 6 janvier 23 h 30 UTC = 7 janvier 0 h 30 à Paris.
    expect(dressingForDate(at("2027-01-06T23:30:00Z"))).toBe("hiver");
  });
});

describe("interrupteur et aperçu", () => {
  it("interrupteur fermé à la livraison : rien sans aperçu", () => {
    expect(SEASON_DRESSING_LIVE).toBe(false);
    expect(currentDressing(at("2026-12-20T12:00:00+01:00"))).toBeNull();
  });
  it("interrupteur ouvert : la date décide", () => {
    expect(currentDressing(at("2026-12-20T12:00:00+01:00"), true)).toBe("noel");
    expect(currentDressing(at("2027-02-01T12:00:00+01:00"), true)).toBe("hiver");
    expect(currentDressing(at("2027-06-01T12:00:00+02:00"), true)).toBeNull();
  });
  it("?saison=hiver montre l'hiver, logotype de toujours, et tient pour l'onglet", () => {
    setSearch("?saison=hiver");
    expect(currentDressing(at("2026-12-20T12:00:00+01:00"))).toBe("hiver");
    expect(currentSeason(at("2026-12-20T12:00:00+01:00"))).toBeNull();
    setSearch("");
    expect(currentDressing(at("2026-12-20T12:00:00+01:00"))).toBe("hiver");
  });
  it("?saison=noel montre Noël et son logotype, ?saison=off retire tout", () => {
    setSearch("?saison=noel");
    expect(currentDressing(at("2027-06-01T12:00:00+02:00"))).toBe("noel");
    expect(currentSeason(at("2027-06-01T12:00:00+02:00"))).toBe("noel");
    setSearch("?saison=off");
    expect(currentDressing(at("2026-12-20T12:00:00+01:00"), true)).toBeNull();
    expect(currentSeason(at("2026-12-20T12:00:00+01:00"))).toBeNull();
  });
  it("une valeur inconnue est ignorée", () => {
    setSearch("?saison=ete");
    expect(currentDressing(at("2026-12-20T12:00:00+01:00"))).toBeNull();
  });
  it("sans aperçu, le logotype de Noël suit toujours sa fenêtre (NOEL1)", () => {
    expect(currentSeason(at("2026-12-20T12:00:00+01:00"))).toBe("noel");
    expect(currentSeason(at("2027-01-07T12:00:00+01:00"))).toBeNull();
  });
});

describe("pose sur la page", () => {
  it("applySeasonDressing écrit puis retire data-season", () => {
    setSearch("?saison=noel");
    expect(applySeasonDressing(document)).toBe("noel");
    expect(document.documentElement.dataset.season).toBe("noel");
    setSearch("?saison=off");
    expect(applySeasonDressing(document)).toBeNull();
    expect(document.documentElement.dataset.season).toBeUndefined();
  });
  it("la vignette des gardes suit la saison", () => {
    expect(seasonalGardesArt("/toujours.webp", null)).toBe("/toujours.webp");
    expect(seasonalGardesArt("/toujours.webp", "noel")).toBe(SEASON_ART.noel.gardes.src);
    expect(seasonalGardesArt("/toujours.webp", "hiver")).toBe(SEASON_ART.hiver.gardes.src);
  });
});

describe("fichiers et règles", () => {
  const root = resolve(__dirname, "../../..");
  it("chaque aquarelle citée existe dans public/saison, légère", () => {
    const files = new Set<string>(["/saison/noel-frise.webp", "/saison/hiver-frise.webp"]);
    for (const season of Object.values(SEASON_ART)) for (const art of Object.values(season)) files.add(art.src);
    for (const file of files) {
      const path = resolve(root, "public" + file);
      expect(existsSync(path), file).toBe(true);
      expect(readFileSync(path).byteLength, file).toBeLessThan(45_000);
    }
  });
  it("la guirlande est une image de fond de l'en-tête, thème clair seulement", () => {
    const css = readFileSync(resolve(root, "src/index.css"), "utf8");
    expect(css).toContain('html[data-season="noel"]:not(.dark) header[data-site-header]');
    expect(css).toContain('html[data-season="hiver"]:not(.dark) header[data-site-header]');
    const header = readFileSync(resolve(root, "src/components/layout/PublicHeader.tsx"), "utf8");
    expect(header).toContain("<header data-site-header");
  });
  it("vœux sans tiret long", () => {
    for (const text of Object.values(SEASON_GREETINGS)) expect(text).not.toMatch(/[–—]/);
  });
});
