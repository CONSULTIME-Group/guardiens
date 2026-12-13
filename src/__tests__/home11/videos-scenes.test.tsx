/**
 * Lot HOME11b (13/12/2026) : vidéos des scènes du hero, posées au-dessus des
 * photos, chargées à la demande, jamais en mouvement réduit.
 */
import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { HERO_SCENES, heroScenePoster, heroSceneVideo } from "@/components/landing/HeroScenes";

describe("HOME11b · vidéos des scènes", () => {
  it("a une vidéo 16:9 et une vidéo 9:16 pour chaque scène", () => {
    for (const scene of HERO_SCENES) {
      for (const format of ["16x9", "9x16"] as const) {
        expect(existsSync(`public${heroSceneVideo(scene.key, format)}`), `${scene.key} ${format}`).toBe(true);
        expect(existsSync(`public${heroScenePoster(scene.key, format)}`), `affiche ${scene.key} ${format}`).toBe(true);
      }
    }
  });

  it("monte les vidéos sur la page, muettes, sans son ni contrôle, coupées en mouvement réduit", () => {
    const src = readFileSync("src/components/landing/HeroScenes.tsx", "utf8");
    expect(src).toContain("muted");
    expect(src).toContain("playsInline");
    expect(src).toContain("prefersReducedMotion()");
    expect(src).toContain("saveData");
    expect(readFileSync("src/pages/Landing.tsx", "utf8")).toContain("<HeroSceneVideos state={scenes} />");
  });
});
