/**
 * Haut de l'accueil public. Lot HERO3 (31/12/2026, maquette « Qui ? »
 * https://claude.ai/artifact/3vwWBBtkimBoaU55RFNvZ5, « ok je valide ca me va » de Jérémie) :
 * quatre scènes, une par usage, chacune avec sa vidéo, son titre et sa phrase.
 *
 *  - Les quatre titres sont dans le HTML du serveur ; le H1 de la page reste fixe.
 *  - Une scène dure 8 s, le temps de lire. Le clip ralenti en dure 5,9 : une seconde
 *    copie de la même vidéo prend le relais en fondu, sans image figée.
 *  - Vidéos 16:9 partout : au téléphone, les verticales coupaient les personnages. La couleur du ciel
 *    prolonge l'image sous le texte.
 *  - La photo de chaque scène est la première image de sa vidéo. Celle de la scène 1 est
 *    l'image prioritaire de la page, les autres se montent après le premier affichage.
 *  - La rotation s'arrête au choix d'un onglet, hors de l'écran et en mouvement réduit ;
 *    le bouton pause arrête tout. Ni mouvement réduit ni économie de données : pas de vidéo.
 *
 * Styles : bloc « Lot HERO3 » de src/styles.css.
 */
import { useCallback, useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { Pause, Play } from "lucide-react";
import { currentDressing, type Dressing } from "@/lib/seasonDressing";
import { HERO_SEASON_SCENES, heroSeasonFrame, heroSeasonVideo } from "@/lib/heroSeasonScenes";

/** Lot SAIS1 : saison de l'habillage, lue une fois par composant. */
export function useHeroSeason(): Dressing {
  const [dressing] = useState<Dressing>(() => currentDressing());
  return dressing;
}

export type HeroSceneKey = "garde" | "entraide" | "sortie" | "balade";

/** Ce qui change avec la saison. */
export interface HeroSceneLook {
  text: string;
  alt: string;
  /** Couleur du ciel de la vidéo : elle prolonge l'image sous le texte, au téléphone. */
  sky: string;
  /** Cadrage horizontal au téléphone, de 0 (gauche) à 1 (droite). */
  framing: number;
  /** Ordinateur : image poussée à droite, sur cette couleur, quand son sujet passerait sous le texte. */
  shift?: { x: string; ground: string };
}

export interface HeroScene extends HeroSceneLook {
  key: HeroSceneKey;
  label: string;
  title: string;
}

export const HERO_SCENES: readonly HeroScene[] = [
  {
    key: "garde",
    label: "Garde",
    title: "Qui garde la maison et les animaux ?",
    text: "Un membre s'installe chez vous pendant votre absence.",
    alt: "Au coucher du soleil, des amis partagent un repas en terrasse devant un mas en pierre, un golden retriever et un chat au premier plan.",
    sky: "#cea4a9",
    framing: 1,
  },
  {
    key: "entraide",
    label: "Entraide",
    title: "Qui vient donner un coup de main ?",
    text: "Arroser les tomates, jardiner, faire les courses.",
    alt: "Au potager, au soleil couchant, une femme tend un panier de légumes à un homme qui tient un arrosoir.",
    sky: "#917b62",
    framing: 1,
  },
  {
    key: "sortie",
    label: "Sorties",
    title: "Qui est partant pour une belote ?",
    text: "Lancez une sortie, ou rejoignez celle d'un autre.",
    alt: "À la tombée du jour, quatre personnes jouent aux cartes sous une tonnelle éclairée, un chien couché près de la table.",
    sky: "#565656",
    framing: 0.9,
  },
  {
    key: "balade",
    label: "Balades",
    title: "Qui vient marcher dimanche ?",
    text: "Avec ou sans chien, près de chez vous.",
    alt: "Deux personnes marchent sur un chemin entre les vignes avec leurs deux chiens.",
    sky: "#7f6340",
    framing: 1,
  },
] as const;

/** Lot HOME12 : vidéos des scènes, couleur intégrée. La photo est leur première image. */
export const HERO_SCENES_VIDEO_DIR = "/hero-scenes/v3";
export const heroSceneVideo = (key: HeroSceneKey) => `${HERO_SCENES_VIDEO_DIR}/${key}-16x9.mp4`;
export const heroSceneFrame = (key: HeroSceneKey) => `${HERO_SCENES_VIDEO_DIR}/${key}-16x9.webp`;

/** Une scène telle qu'elle se montre pendant la saison en cours. */
export function sceneFor(scene: HeroScene, season: Dressing) {
  return season
    ? { ...scene, ...HERO_SEASON_SCENES[season][scene.key], frame: heroSeasonFrame(season, scene.key), video: heroSeasonVideo(season, scene.key) }
    : { ...scene, frame: heroSceneFrame(scene.key), video: heroSceneVideo(scene.key) };
}

/** Durée d'une scène : titre et phrase se lisent sans se presser. */
export const HERO_SCENE_MS = 8000;
/** Vitesse de lecture des vidéos (lente, validée par Jérémie). */
export const HERO_VIDEO_RATE = 0.85;
/** Instant du clip (5,04 s) où l'autre copie prend le relais, le temps du fondu de 1,2 s (deux images de marge). */
export const HERO_RELAY_AT = 3.85;
/** Délai avant de monter les scènes 2 à 4 : après le premier affichage. */
const SECONDARY_SCENES_DELAY_MS = 1200;

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined"
    && typeof window.matchMedia === "function"
    && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Vidéos permises : ni mouvement réduit, ni économie de données. */
export function heroVideosAllowed(): boolean {
  if (typeof window === "undefined" || prefersReducedMotion()) return false;
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return connection?.saveData !== true;
}

export interface HeroScenesState {
  active: number;
  previous: number;
  /** Les scènes 2 à 4 sont montées. */
  ready: boolean;
  /** Le visiteur a tout mis en pause. */
  paused: boolean;
  /** Le hero est à l'écran, dans un onglet affiché. */
  visible: boolean;
  /** Les scènes se relaient. */
  running: boolean;
  stageRef: RefObject<HTMLDivElement | null>;
  select: (index: number) => void;
  togglePause: () => void;
}

export function useHeroScenes(): HeroScenesState {
  const [[active, previous], setScene] = useState<readonly [number, number]>([0, 0]);
  const [ready, setReady] = useState(false);
  const [manual, setManual] = useState(false);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(true);
  const stageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), SECONDARY_SCENES_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    let onScreen = true;
    const update = () => setVisible(onScreen && !document.hidden);
    document.addEventListener("visibilitychange", update);
    const observer = typeof IntersectionObserver === "function" && stageRef.current
      ? new IntersectionObserver((entries) => { onScreen = entries[entries.length - 1].isIntersecting; update(); })
      : null;
    if (stageRef.current) observer?.observe(stageRef.current);
    return () => { document.removeEventListener("visibilitychange", update); observer?.disconnect(); };
  }, []);

  const running = ready && visible && !manual && !paused && !prefersReducedMotion();
  const show = useCallback((index: number) => setScene((now) => (now[0] === index ? now : [index, now[0]])), []);

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => show((active + 1) % HERO_SCENES.length), HERO_SCENE_MS);
    return () => window.clearTimeout(timer);
  }, [running, active, show]);

  const select = useCallback((index: number) => {
    setManual(true);
    setPaused(false);
    setReady(true);
    show(index);
  }, [show]);

  /** Reprendre relance aussi la rotation, arrêtée par le choix d'un onglet. */
  const togglePause = useCallback(() => {
    if (paused) setManual(false);
    setPaused(!paused);
  }, [paused]);

  return { active, previous, ready, paused, visible, running, stageRef, select, togglePause };
}

/** Classe d'une couche selon son rôle : visible, précédente (dessous), cachée. */
export function sceneLayerClass(index: number, active: number, previous: number): string {
  if (index === active) return active === previous ? "hero-scene is-active is-first" : "hero-scene is-active";
  if (index === previous) return "hero-scene is-previous";
  return "hero-scene is-hidden";
}

/** Les deux copies de la vidéo d'une scène, posées sur sa photo. */
function SceneVideo({ src, sceneKey, active, playing }: { src: string; sceneKey: HeroSceneKey; active: boolean; playing: boolean }) {
  const first = useRef<HTMLVideoElement>(null);
  const second = useRef<HTMLVideoElement>(null);
  /** La copie visible, et si la première a commencé (elle se fond alors sur la photo). */
  const [live, setLive] = useState(false);
  const [relayed, setRelayed] = useState(false);

  // Une scène qui revient repart du début, une seule fois par passage.
  useEffect(() => {
    if (!active) return;
    setRelayed(false);
    try { if (first.current) first.current.currentTime = 0; } catch { /* vidéo pas encore lisible */ }
  }, [active]);

  useEffect(() => {
    const videos = [first.current, second.current];
    const play = (video: HTMLVideoElement) => {
      try {
        video.playbackRate = HERO_VIDEO_RATE;
        const started = video.play() as Promise<void> | undefined;
        started?.catch?.(() => undefined);
      } catch { /* lecteur absent : la photo reste affichée */ }
    };
    const stop = () => videos.forEach((video) => { try { video?.pause(); } catch { /* idem */ } });
    const current = videos[relayed ? 1 : 0];
    const next = videos[relayed ? 0 : 1];
    if (!playing || !current || !next) { stop(); return; }
    play(current);
    const relay = () => {
      if (current.currentTime < HERO_RELAY_AT) return;
      try { next.currentTime = 0; } catch { /* idem */ }
      play(next);
      setRelayed(!relayed);
    };
    current.addEventListener("timeupdate", relay);
    return () => current.removeEventListener("timeupdate", relay);
  }, [playing, relayed]);

  const common = { src, muted: true, playsInline: true, tabIndex: -1, "aria-hidden": true } as const;
  return (
    <>
      <video {...common} ref={first} preload="auto" onPlaying={() => setLive(true)} data-testid={`hero-video-${sceneKey}`} className={live ? "is-live" : undefined} />
      {/* La seconde copie lit le même fichier, déjà en cache quand la première joue. */}
      <video {...common} ref={second} src={live ? src : undefined} preload="auto" className={relayed ? "is-live" : undefined} />
    </>
  );
}

/** Les scènes : photo puis vidéo. Vidéo montée pour la scène affichée et la suivante, au fil de la rotation. */
export function HeroSceneLayers({ state }: { state: HeroScenesState }) {
  const season = useHeroSeason();
  const [allowed, setAllowed] = useState(false);
  const [mounted, setMounted] = useState<ReadonlySet<number>>(() => new Set());
  const { active, previous, ready, paused, visible } = state;

  useEffect(() => { setAllowed(heroVideosAllowed()); }, []);
  useEffect(() => {
    if (allowed && ready) setMounted((current) => new Set([...current, active, (active + 1) % HERO_SCENES.length]));
  }, [allowed, ready, active]);

  // La vidéo qui sort joue encore le temps du fondu de 1,8 s, puis s'arrête.
  const [leaving, setLeaving] = useState<number | null>(null);
  useEffect(() => {
    if (active === previous) return;
    setLeaving(previous);
    const timer = window.setTimeout(() => setLeaving(null), 1900);
    return () => window.clearTimeout(timer);
  }, [active, previous]);

  return (
    <>
      {HERO_SCENES.map((base, index) => {
        if (index > 0 && !ready) return null;
        const scene = sceneFor(base, season);
        const shown = index === active;
        const style = {
          "--sky": scene.sky,
          "--framing": scene.framing,
          ...(scene.shift ? { "--shift": scene.shift.x, "--ground": scene.shift.ground } : {}),
        } as CSSProperties;
        return (
          <div key={scene.key} className={`${sceneLayerClass(index, active, previous)}${scene.shift ? " is-shifted" : ""}`} style={style}>
            <div className="hero-media">
              <img
                src={scene.frame}
                alt={shown ? scene.alt : ""}
                aria-hidden={shown ? undefined : true}
                width={1280}
                height={720}
                decoding="async"
                {...(index === 0 ? { loading: "eager" as const, fetchPriority: "high" as const } : {})}
                data-testid={`hero-photo-${scene.key}`}
              />
              {mounted.has(index) && (
                <SceneVideo src={scene.video} sceneKey={scene.key} active={shown} playing={visible && !paused && (shown || index === leaving)} />
              )}
            </div>
          </div>
        );
      })}
    </>
  );
}

/** Titre et phrase de chaque scène, tous dans la page ; la place du plus long est réservée. */
export function HeroSceneTexts({ active }: { active: number }) {
  const season = useHeroSeason();
  return (
    <div className="hero-texts">
      {HERO_SCENES.map((base, index) => {
        const scene = sceneFor(base, season);
        return (
          <div key={scene.key} className={index === active ? "is-active" : undefined} aria-hidden={index === active ? undefined : true}>
            <p className="hero-title font-heading font-bold text-balance">{scene.title}</p>
            <p className="hero-text font-body text-balance">{scene.text}</p>
          </div>
        );
      })}
    </div>
  );
}

/** Onglets des scènes et bouton pause, au bas du hero. */
export function HeroSceneTabs({ state }: { state: HeroScenesState }) {
  const { active, running, paused, select, togglePause } = state;
  const Icon = paused ? Play : Pause;
  return (
    <div className="hero-tabs font-body" role="group" aria-label="Choisir une scène" style={{ "--scene-ms": `${HERO_SCENE_MS}ms` } as CSSProperties}>
      {HERO_SCENES.map((scene, index) => (
        <button key={scene.key} type="button" aria-pressed={index === active} onClick={() => select(index)} className="hero-tab">
          {index === active && <span aria-hidden="true" className={running ? "hero-tab-bar is-running" : "hero-tab-bar"} />}
          {scene.label}
        </button>
      ))}
      <button type="button" onClick={togglePause} aria-label={paused ? "Relancer les vidéos" : "Mettre les vidéos en pause"} className="hero-pause">
        <Icon aria-hidden="true" className="h-5 w-5" fill="currentColor" strokeWidth={1} />
      </button>
    </div>
  );
}
