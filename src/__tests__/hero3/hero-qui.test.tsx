/**
 * Lot HERO3 (31/12/2026) : le hero « Qui ? », titre et phrase propres à chaque vidéo.
 * Remplace les verrous HOME11b, HOME11c, HOME12 et HOME1 (voile) du hero d'avant.
 */
import { existsSync, readFileSync, statSync } from "node:fs";
import { act, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HERO_RELAY_AT, HERO_SCENE_MS, HERO_SCENES, HERO_VIDEO_RATE, HeroSceneLayers, HeroSceneTabs, HeroSceneTexts, sceneFor, sceneLayerClass, useHeroScenes } from "@/components/landing/HeroScenes";

const css = readFileSync("src/styles.css", "utf8");
const landing = readFileSync("src/pages/Landing.tsx", "utf8");
const seasons = [null, "hiver"] as const;

afterEach(() => vi.useRealTimers());

function Hero() {
  const state = useHeroScenes();
  return <div ref={state.stageRef}><HeroSceneLayers state={state} /><HeroSceneTexts active={state.active} /><HeroSceneTabs state={state} /></div>;
}
const pressed = () => screen.getAllByRole("button", { pressed: true }).map((b) => b.textContent);

describe("HERO3 · textes", () => {
  it("les quatre titres validés, dans l'ordre", () => {
    expect(HERO_SCENES.map((s) => s.title)).toEqual([
      "Qui garde la maison et les animaux ?",
      "Qui vient donner un coup de main ?",
      "Qui est partant pour une belote ?",
      "Qui vient marcher dimanche ?",
    ]);
  });

  it("le serveur envoie les quatre titres et phrases, et la première photo en priorité", () => {
    const html = renderToString(<Hero />).replace(/&#x27;/g, "'");
    for (const base of HERO_SCENES) {
      const scene = sceneFor(base, seasons.find((s) => html.includes(sceneFor(HERO_SCENES[0], s).frame)) ?? null);
      expect(html).toContain(scene.title);
      expect(html).toContain(scene.text);
    }
    expect(html.match(/<img/g)?.length).toBe(1);
    expect(html).toMatch(/<img[^>]*fetchPriority="high"/i);
    expect(html).not.toContain("<video");
    expect(html).not.toContain("<h1");
  });

  it("règles de texte : ni tiret long, ni « voisin », ni durée promise", () => {
    for (const season of seasons) for (const base of HERO_SCENES) {
      const { title, text, alt } = sceneFor(base, season);
      expect(title + text + alt).not.toMatch(/[–—]|voisin|disponible|à vie/i);
      expect(alt.length).toBeGreaterThan(40);
    }
  });
});

describe("HERO3 · images et vidéos", () => {
  it("chaque scène a sa vidéo 16:9 et sa première image, été et hiver, légères", () => {
    for (const season of seasons) for (const base of HERO_SCENES) {
      const { frame, video } = sceneFor(base, season);
      expect(existsSync(`public${video}`), video).toBe(true);
      expect(statSync(`public${video}`).size, video).toBeLessThan(420_000);
      expect(statSync(`public${frame}`).size, frame).toBeLessThan(90_000);
    }
  });

  it("le relais des deux copies tient dans le clip de 5,04 s, fondu compris", () => {
    // Fondu de 1,2 s à 0,85, plus un quart de seconde entre deux signaux du lecteur.
    expect(HERO_RELAY_AT + 1.2 * HERO_VIDEO_RATE + 0.17).toBeLessThanOrEqual(5.05);
    expect(css).toContain(".hero-media > video { opacity: 0; transition: opacity 1.2s ease-in-out; }");
  });

  it("couches : visible, précédente dessous, cachées ; aucun fondu au premier affichage", () => {
    expect(sceneLayerClass(0, 0, 0)).toContain("is-first");
    expect(sceneLayerClass(1, 1, 0)).toBe("hero-scene is-active");
    expect(sceneLayerClass(0, 1, 0)).toBe("hero-scene is-previous");
    expect(sceneLayerClass(2, 1, 0)).toBe("hero-scene is-hidden");
  });

  it("aucune vidéo en économie de données ni en mouvement réduit", () => {
    const src = readFileSync("src/components/landing/HeroScenes.tsx", "utf8");
    expect(src).toMatch(/heroVideosAllowed[\s\S]{0,120}prefersReducedMotion\(\)[\s\S]{0,200}saveData !== true/);
    expect(css).toMatch(/prefers-reduced-motion: reduce\) \{\s*\.hero-scene\.is-active/);
  });
});

describe("HERO3 · rotation", () => {
  it("tourne toutes les 8 s, s'arrête au choix d'un onglet, repart avec le bouton", () => {
    vi.useFakeTimers();
    render(<Hero />);
    const step = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });
    expect(pressed()).toEqual(["Garde"]);
    step(1200); step(HERO_SCENE_MS);
    expect(pressed()).toEqual(["Entraide"]);
    fireEvent.click(screen.getByRole("button", { name: "Balades" }));
    step(HERO_SCENE_MS * 3);
    expect(pressed()).toEqual(["Balades"]);
    fireEvent.click(screen.getByRole("button", { name: "Mettre les vidéos en pause" }));
    fireEvent.click(screen.getByRole("button", { name: "Relancer les vidéos" }));
    step(HERO_SCENE_MS);
    expect(pressed()).toEqual(["Garde"]);
  });

  it("en pause, rien ne bouge", () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useHeroScenes());
    act(() => { vi.advanceTimersByTime(1200); });
    act(() => result.current.togglePause());
    act(() => { vi.advanceTimersByTime(HERO_SCENE_MS * 3); });
    expect(result.current).toMatchObject({ active: 0, running: false, paused: true });
  });
});

describe("HERO3 · page", () => {
  it("un voile sombre reste sous le texte, au téléphone et sur ordinateur", () => {
    expect(css.match(/\.hero-veil \{[^}]*rgb\(20 12 8 \/ \.(66|76)\)/g)?.length).toBe(2);
    expect(landing).toContain('className="hero-veil"');
  });

  it("la place du compteur est gardée, plus de fond peint avant React par-dessus le titre", () => {
    expect(landing).toContain('{membersLabel ?? "0 000"}');
    expect(readFileSync("src/routes/__root.tsx", "utf8")).not.toContain("boot-hero");
  });
});
