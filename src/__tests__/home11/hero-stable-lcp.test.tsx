/**
 * Lot HOME11c (13/12/2026, recette Chrome du hero) : le hero garde sa hauteur
 * dès le premier affichage (le plus grand affichage, LCP, reste la première
 * photo). Lot HOME17 (31/12/2026) : une seule photo fixe, plus de vidéo.
 */
import { legacyIndexHtml } from "@/test/legacyIndexHtml";
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const landing = readFileSync("src/pages/Landing.tsx", "utf8");
const index = legacyIndexHtml();

describe("HOME11c · hero stable", () => {
  it("même hauteur plancher pour le hero et son fond peint avant React", () => {
    expect(landing).toContain("min-h-[max(calc(100svh-77px-92px),570px)] md:min-h-[max(calc(100svh-77px-128px),640px)]");
    expect(index).toContain("height:max(calc(100svh - 168px),571px)");
    expect(index).toContain("height:max(calc(100svh - 204px),641px)");
    // Lot HOME11d : le fond peint avant React reste au moins aussi grand que la photo de React.
    expect(index).toContain("#boot-hero{position:absolute;top:76px;");
    expect(index).toMatch(/overflow:hidden;z-index:45;/);
  });

  it("la ligne des membres garde sa place avant l'arrivée du compteur", () => {
    expect(landing).not.toContain("{countLabel && (");
    expect(landing).toContain('countLabel ? "" : "invisible"');
  });

  it("une seule photo, fixe : ni vidéo ni onglets de scènes", () => {
    expect(landing).not.toMatch(/HeroScene|<video/);
  });
});
