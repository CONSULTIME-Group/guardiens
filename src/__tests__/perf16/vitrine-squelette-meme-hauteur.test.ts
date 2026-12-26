/**
 * Lot perf 16 (04/11/2026) : stabilité de l'accueil. Mesure réelle (analytics_events,
 * web_vital, mobile et tablette, 28 jours, guardiens.fr) : le pied de page (CLS moyen
 * 1,37 sur 8 vues) et « Comment ça marche » (0,55 sur 11 vues) glissaient quand la
 * vitrine « En ce moment » remplaçait son squelette, réduit à une barre de 32 px.
 * Le squelette garde désormais la structure et la hauteur de la vitrine chargée.
 * Lot HOME14 (26/12/2026) : la vitrine est la même section dans les deux états, seules les
 * trois photos sont remplacées par leurs réserves, aux mêmes classes de hauteur.
 */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const src = readFileSync("src/components/landing/LiveListingsStrip.tsx", "utf8");

describe("perf 16, squelette de la vitrine de l'accueil", () => {
  it("une seule section : titre, liens et phrases restent en place pendant la lecture", () => {
    expect(src.match(/<section /g)).toHaveLength(1);
    expect(src.match(/\{liveListingsTitle\(origin\)\}<\/h2>/g)).toHaveLength(1);
    expect(src).toContain("aria-busy={loading}");
  });

  it("une grande réserve et deux petites, mêmes classes que les photos", () => {
    const skeleton = src.slice(src.indexOf('data-testid="live-listings-skeleton"') - 100, src.indexOf('data-testid="live-listings-list"'));
    expect(skeleton).toContain("<SkeletonCard large />");
    expect(skeleton.match(/<SkeletonCard \/>/g)).toHaveLength(2);
    expect(src.match(/\$\{PHOTO\} \$\{PHOTO_SIZE\[large \? 0 : 1\]\}/g)).toHaveLength(3);
  });
});
