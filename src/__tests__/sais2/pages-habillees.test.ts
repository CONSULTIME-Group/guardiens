/**
 * Lot SAIS3 du 13/12/2026 (« toutes les pages doivent être habillées pour les
 * saisons », Jérémie) : en-tête public, barre du téléphone et barre latérale de
 * l'espace membre, écrans vides partagés.
 */
import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { SEASON_EMPTY_ART, seasonalEmptyArt } from "@/lib/seasonDressing";

const root = resolve(__dirname, "../../..");
const read = (path: string) => readFileSync(resolve(root, path), "utf8");

describe("écrans vides de saison", () => {
  it("chaque illustration d'EmptyState a son aquarelle d'hiver, en deux tailles, légère", () => {
    const empty = read("src/components/shared/EmptyState.tsx");
    for (const [key, name] of Object.entries(SEASON_EMPTY_ART.hiver)) {
      expect(empty, key).toContain(`${key}:`);
      for (const [size, max] of [[384, 60_000], [640, 125_000]] as const) {
        const path = resolve(root, `public/saison/vides/hiver-${name}-${size}.webp`);
        expect(existsSync(path), path).toBe(true);
        expect(readFileSync(path).byteLength, path).toBeLessThan(max);
      }
    }
  });
  it("rien hors saison ; en saison, l'aquarelle de toujours reste celle du thème sombre", () => {
    expect(seasonalEmptyArt("sleepingCat", null)).toBeNull();
    expect(seasonalEmptyArt("sleepingCat", "hiver")?.src).toBe("/saison/vides/hiver-chat-384.webp");
    const empty = read("src/components/shared/EmptyState.tsx");
    expect(empty).toContain("`${imgClass} dark:hidden`");
    expect(empty).toContain("`${imgClass} hidden dark:block`");
  });
});

describe("barres habillées", () => {
  it("en-tête public, barre du téléphone et barre latérale portent l'habillage, sous leur contenu", () => {
    expect(read("src/components/layout/PublicHeader.tsx")).toContain("<MemberTopBarSeason />");
    expect(read("src/components/layout/AppTopBar.tsx")).toContain("<MemberTopBarSeason />");
    // Lot NAV1 : le décor reste au pied de la colonne, les flocons ne passent plus sur les liens.
    expect(read("src/components/layout/MemberSidebar.tsx")).toContain("<MemberSidebarSeason />");
  });
  it("décor pur : caché aux lecteurs d'écran, sans capture des clics, thème clair, hors flux dans les barres", () => {
    const snow = read("src/components/season/HeroSnow.tsx");
    const topbar = snow.slice(snow.indexOf("export function MemberTopBarSeason"), snow.indexOf("export function MemberSidebarSeason"));
    expect(topbar).toContain('aria-hidden="true"');
    expect(topbar).toContain("pointer-events-none absolute inset-0");
    expect(topbar).toContain("dark:hidden");
    expect(topbar).toContain("if (!dressing) return null;");
    expect(read("src/styles.css")).toContain(".hero-flake-frost");
  });
});
