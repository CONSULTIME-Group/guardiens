/**
 * Lot HOME12 (13/12/2026) : lecture fluide du hero de l'accueil, « fondu doux »
 * choisi par Jérémie sur la démonstration avant / après.
 */
import { describe, expect, it } from "vitest";
import { existsSync, readFileSync, statSync } from "node:fs";
import { HERO_SCENES, HERO_SCENE_MS, HERO_SCENES_CSS, HERO_VIDEO_RATE, heroSceneFrame, heroSceneVideo } from "@/components/landing/HeroScenes";
import { heroSeasonFrame, heroSeasonVideo } from "@/lib/heroSeasonScenes";

const hero = readFileSync("src/components/landing/HeroScenes.tsx", "utf8");
const landing = readFileSync("src/pages/Landing.tsx", "utf8");

describe("HOME12 · fichiers", () => {
  it("chaque vidéo a sa première image au même cadrage, été et hiver, légères", () => {
    for (const scene of HERO_SCENES) {
      for (const format of ["16x9", "9x16"] as const) {
        for (const [video, frame] of [
          [heroSceneVideo(scene.key, format), heroSceneFrame(scene.key, format)],
          [heroSeasonVideo("hiver", scene.key, format), heroSeasonFrame("hiver", scene.key, format)],
        ]) {
          expect(existsSync(`public${video}`), video).toBe(true);
          expect(existsSync(`public${frame}`), frame).toBe(true);
          expect(statSync(`public${video}`).size, video).toBeLessThan(420_000);
          expect(statSync(`public${frame}`).size, frame).toBeLessThan(90_000);
        }
      }
    }
  });
});

describe("HOME12 · lecture", () => {
  it("garde la vitesse lente et cale la scène sur le clip ralenti", () => {
    expect(HERO_VIDEO_RATE).toBe(0.85);
    // Clip de 5,04 s lu à 0,85 : 5,93 s. Le fondu de 1,8 s part pendant ses dernières images.
    expect(HERO_SCENE_MS).toBeGreaterThan(5000);
    expect(HERO_SCENE_MS).toBeLessThan(5930);
  });

  it("fond les scènes par l'opacité, sans masque animé ni filtre sur les vidéos", () => {
    expect(HERO_SCENES_CSS).toContain("transition:opacity 1.8s");
    expect(HERO_SCENES_CSS).not.toContain("mask");
    expect(HERO_SCENES_CSS).not.toMatch(/\.hero-scene\{[^}]*filter/);
    expect(HERO_SCENES_CSS).not.toContain("heroKb");
    expect(landing).not.toContain("hero-kb");
    expect(landing).toContain("hero-photo-1");
  });

  it("laisse jouer la vidéo qui sort, ne la rembobine qu'une fois par activation, boucle après un choix", () => {
    expect(hero).toContain("index !== state.previous");
    expect(hero).toContain("started.current !== key");
    expect(hero).toContain("video.loop = state.manual && index === state.active");
  });

  it("pose la première image de la vidéo sous les scènes 2 à 4, et la vidéo de la scène 1 dès l'arrivée, en fondu (lot HERO2)", () => {
    expect(hero).toContain("heroSceneFrame(scene.key, format)");
    expect(hero).toContain("heroSeasonFrame(season, scene.key, format)");
    expect(hero).not.toContain("firstVideoOk");
    expect(hero).toContain("onPlaying={index === 0");
    expect(HERO_SCENES_CSS).toContain(".hero-scene.is-opening.is-live{opacity:1}");
  });
});
