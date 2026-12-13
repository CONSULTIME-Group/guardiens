/**
 * Lot HOME11c (13/12/2026, recette Chrome du hero) : le hero garde sa hauteur
 * dès le premier affichage (le plus grand affichage, LCP, reste la première
 * photo), une seule vidéo par scène, celle du format de l'écran, sans affiche.
 */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const landing = readFileSync("src/pages/Landing.tsx", "utf8");
const scenes = readFileSync("src/components/landing/HeroScenes.tsx", "utf8");
const index = readFileSync("index.html", "utf8");

describe("HOME11c · hero stable, vidéos légères", () => {
  it("même hauteur plancher pour le hero et son fond peint avant React", () => {
    expect(landing).toContain("min-h-[max(calc(100svh-77px-92px),570px)] md:min-h-[max(calc(100svh-77px-128px),640px)]");
    expect(index).toContain("height:max(calc(100svh - 169px),570px)");
    expect(index).toContain("height:max(calc(100svh - 205px),640px)");
  });

  it("la ligne des membres garde sa place avant l'arrivée du compteur", () => {
    expect(landing).not.toContain("{membersLabel && (");
    expect(landing).toContain('membersLabel ? "animate-hero-fade-up animation-delay-700" : "invisible"');
  });

  it("une seule vidéo par scène, au format de l'écran, sans affiche", () => {
    expect(scenes).toContain('window.matchMedia("(min-width: 768px)")');
    expect(scenes).not.toContain('(["16x9", "9x16"] as const).map');
    expect(scenes).not.toMatch(/poster=\{/);
  });
});
