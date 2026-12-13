/**
 * Lot HOME11 (13/12/2026, audit claude/lots/audit-home-12-decembre-2026.md,
 * maquette Claude Design « Home Guardiens : avant et après », « ok go fusionne
 * publie tout » de Jérémie) : le hero montre quatre scènes, une par usage du
 * site (garde, entraide, sorties, balades), qui se relaient toutes les 5 s par
 * un lavis d'aquarelle. La première scène reste la photo du lot HOME1, chargée
 * en priorité (élément principal de l'écran, #boot-hero d'index.html aligné) ;
 * les trois autres ne se montent qu'après le premier affichage et ne pèsent
 * donc pas sur le chargement. Mouvement réduit demandé : aucune rotation, les
 * onglets restent utilisables, le lavis devient un fondu immédiat.
 *
 * Lot HOME11b (13/12/2026, devis Higgsfield validé, « Ok go ») : chaque scène
 * a sa vidéo lente de 5 s (Seedance 2.5, 720p, muette), une en 16:9 pour
 * l'ordinateur et une en 9:16 pour le téléphone, posée au-dessus de sa photo
 * qui sert d'affiche. Une vidéo ne se charge que pour la scène affichée et la
 * suivante, jamais en mouvement réduit ni en mode économie de données.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { currentDressing, type Dressing } from "@/lib/seasonDressing";
import { HERO_SEASON_SCENES, heroSeasonPhoto, heroSeasonVideo } from "@/lib/heroSeasonScenes";

/** Lot SAIS1 : saison de l'habillage, lue une fois par composant. */
export function useHeroSeason(): Dressing {
  const [dressing] = useState<Dressing>(() => currentDressing());
  return dressing;
}

export type HeroSceneKey = "garde" | "entraide" | "sortie" | "balade";

export interface HeroScene {
  key: HeroSceneKey;
  label: string;
  phrase: string;
  alt: string;
}

export const HERO_SCENES: readonly HeroScene[] = [
  {
    key: "garde",
    label: "Garde",
    phrase: "Pour garder la maison et le chat.",
    alt: "Au coucher du soleil, des amis partagent un repas en terrasse devant un mas en pierre, un golden retriever et un chat au premier plan.",
  },
  {
    key: "entraide",
    label: "Entraide",
    phrase: "Pour arroser les tomates.",
    alt: "Au potager, au soleil couchant, une femme tend un panier de légumes à un homme qui tient un arrosoir.",
  },
  {
    key: "sortie",
    label: "Sorties",
    phrase: "Pour une partie de cartes.",
    alt: "À la tombée du jour, quatre personnes jouent aux cartes sous une tonnelle éclairée, un chien couché près de la table.",
  },
  {
    key: "balade",
    label: "Balades",
    phrase: "Pour une balade avec le chien.",
    alt: "Deux personnes marchent sur un chemin entre les vignes avec leurs deux chiens.",
  },
] as const;

/** Vidéos des scènes : public/hero-scenes/videos/{scène}-16x9.mp4 et -9x16.mp4. */
export const heroSceneVideo = (key: HeroSceneKey, format: "16x9" | "9x16") => `/hero-scenes/videos/${key}-${format}.mp4`;

/** Affiches des vidéos : la photo de la scène, au même cadrage. */
export function heroScenePoster(key: HeroSceneKey, format: "16x9" | "9x16"): string {
  if (key === "garde") return format === "16x9" ? "/hero-paysage-1280.webp" : "/hero-portrait-750.webp";
  return format === "16x9" ? `/hero-scenes/${key}-1344.webp` : `/hero-scenes/${key}-portrait-752.webp`;
}

/** Vidéos permises : ni mouvement réduit, ni économie de données. */
export function heroVideosAllowed(): boolean {
  if (typeof window === "undefined" || prefersReducedMotion()) return false;
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return connection?.saveData !== true;
}

/** Durée d'une scène, en millisecondes. */
export const HERO_SCENE_MS = 5000;
/** Délai avant de monter les scènes 2 à 4 : après le premier affichage. */
const SECONDARY_SCENES_DELAY_MS = 1200;
/** Lot SAIS1 : durée du lavis qui amène la première photo de saison, marge comprise. */
const SEASON_REVEAL_MS = 2800;

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined"
    && typeof window.matchMedia === "function"
    && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export interface HeroScenesState {
  active: number;
  previous: number;
  /** Les scènes 2 à 4 sont montées. */
  ready: boolean;
  select: (index: number) => void;
}

/** Rotation des scènes : arrêtée au premier choix d'un onglet, et onglet caché. */
export function useHeroScenes(): HeroScenesState {
  const [active, setActive] = useState(0);
  const [previous, setPrevious] = useState(0);
  const [ready, setReady] = useState(false);
  const [manual, setManual] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), SECONDARY_SCENES_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!ready || manual || prefersReducedMotion()) return;
    const timer = window.setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      setActive((current) => {
        setPrevious(current);
        return (current + 1) % HERO_SCENES.length;
      });
    }, HERO_SCENE_MS);
    return () => window.clearInterval(timer);
  }, [ready, manual]);

  const select = useCallback((index: number) => {
    setManual(true);
    setReady(true);
    setActive((current) => {
      if (current !== index) setPrevious(current);
      return index;
    });
  }, []);

  return { active, previous, ready, select };
}

/** Classe d'une couche selon son rôle : visible, précédente (dessous), cachée. */
export function sceneLayerClass(index: number, active: number, previous: number): string {
  if (index === active) return "hero-scene is-active";
  if (index === previous) return "hero-scene is-previous";
  return "hero-scene is-hidden";
}

/** Couches des scènes 2 à 4 (la scène 1 est la photo prioritaire de Landing). */
export function HeroSecondaryScenes({ state }: { state: HeroScenesState }) {
  const season = useHeroSeason();
  if (!state.ready) return null;
  if (season) return <HeroSeasonLayers state={state} season={season} />;
  return (
    <>
      {HERO_SCENES.slice(1).map((scene, offset) => {
        const index = offset + 1;
        return (
          <picture key={scene.key}>
            <source media="(max-width: 767px)" type="image/webp" srcSet={`/hero-scenes/${scene.key}-portrait-480.webp 480w, /hero-scenes/${scene.key}-portrait-752.webp 752w`} sizes="100vw" />
            <source type="image/webp" srcSet={`/hero-scenes/${scene.key}-960.webp 960w, /hero-scenes/${scene.key}-1344.webp 1344w`} sizes="100vw" />
            <img
              src={`/hero-scenes/${scene.key}-1344.webp`}
              alt={index === state.active ? scene.alt : ""}
              aria-hidden={index === state.active ? undefined : true}
              width={1344}
              height={752}
              loading="lazy"
              decoding="async"
              data-testid={`hero-scene-${scene.key}`}
              className={`${sceneLayerClass(index, state.active, state.previous)} absolute inset-0 h-full w-full object-cover object-bottom md:object-center`}
            />
          </picture>
        );
      })}
    </>
  );
}

/**
 * Lot SAIS1 : scènes de saison. Quatre couches, la scène 1 comprise, posées
 * après le premier affichage au-dessus de la photo prioritaire. La première
 * arrive par le lavis (montée cachée, puis affichée à l'image suivante) : la
 * photo de toujours reste le plus grand affichage de la page.
 */
function HeroSeasonLayers({ state, season }: { state: HeroScenesState; season: Exclude<Dressing, null> }) {
  const [revealed, setRevealed] = useState(false);
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setRevealed(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);
  return (
    <>
      {HERO_SCENES.map((scene, index) => {
        const layer = !revealed && index === state.active
          ? "hero-scene is-hidden"
          : sceneLayerClass(index, state.active, state.previous);
        return (
          <picture key={`${season}-${scene.key}`}>
            <source media="(max-width: 767px)" type="image/webp" srcSet={`${heroSeasonPhoto(season, scene.key, "portrait-480")} 480w, ${heroSeasonPhoto(season, scene.key, "portrait-752")} 752w`} sizes="100vw" />
            <source type="image/webp" srcSet={`${heroSeasonPhoto(season, scene.key, "960")} 960w, ${heroSeasonPhoto(season, scene.key, "1344")} 1344w`} sizes="100vw" />
            <img
              src={heroSeasonPhoto(season, scene.key, "1344")}
              alt={index === state.active ? HERO_SEASON_SCENES[season][scene.key].alt : ""}
              aria-hidden={index === state.active ? undefined : true}
              width={1344}
              height={752}
              loading={index === state.active ? "eager" : "lazy"}
              decoding="async"
              data-testid={`hero-season-${season}-${scene.key}`}
              className={`${layer} absolute inset-0 h-full w-full object-cover object-bottom md:object-center`}
            />
          </picture>
        );
      })}
    </>
  );
}

/**
 * Vidéos des scènes, au-dessus des photos (même classe de couche, donc même
 * lavis). Montées pour la scène affichée et la suivante, au fil de la rotation ;
 * la vidéo de la scène affichée repart du début, les autres sont en pause.
 */
export function HeroSceneVideos({ state }: { state: HeroScenesState }) {
  const [allowed, setAllowed] = useState(false);
  const [format, setFormat] = useState<"16x9" | "9x16">("16x9");
  const [mounted, setMounted] = useState<Set<number>>(() => new Set());
  const refs = useRef(new Map<string, HTMLVideoElement>());

  useEffect(() => { setAllowed(heroVideosAllowed()); }, []);
  // Lot SAIS1 : pendant une saison, les vidéos sont celles de la saison, et
  // elles attendent la fin du lavis qui amène la première photo de saison.
  const season = useHeroSeason();
  const [seasonSettled, setSeasonSettled] = useState(!season);
  useEffect(() => {
    if (!season || !state.ready) return;
    const timer = window.setTimeout(() => setSeasonSettled(true), SEASON_REVEAL_MS);
    return () => window.clearTimeout(timer);
  }, [season, state.ready]);

  // Lot HOME11c : un seul format, celui de l'écran. Les deux formats se
  // téléchargeaient (et la vidéo cachée tournait), soit le double de données.
  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const query = window.matchMedia("(min-width: 768px)");
    const apply = () => setFormat(query.matches ? "16x9" : "9x16");
    apply();
    query.addEventListener?.("change", apply);
    return () => query.removeEventListener?.("change", apply);
  }, []);

  useEffect(() => {
    if (!allowed || !state.ready || !seasonSettled) return;
    setMounted((current) => {
      const next = (state.active + 1) % HERO_SCENES.length;
      if (current.has(state.active) && current.has(next)) return current;
      const copy = new Set(current);
      copy.add(state.active);
      copy.add(next);
      return copy;
    });
  }, [allowed, state.ready, state.active, seasonSettled]);

  useEffect(() => {
    refs.current.forEach((video, id) => {
      const index = Number(id.split(":")[0]);
      try {
        video.playbackRate = 0.85;
        if (index === state.active) {
          video.currentTime = 0;
          const playing = video.play() as Promise<void> | undefined;
          if (playing && typeof playing.catch === "function") playing.catch(() => undefined);
        } else {
          video.pause();
        }
      } catch {
        // Vidéo pas encore lisible, ou lecteur absent : la photo reste affichée.
      }
    });
  }, [state.active, mounted, format]);

  if (!allowed || !state.ready || !seasonSettled) return null;
  return (
    <>
      {HERO_SCENES.map((scene, index) => {
        if (!mounted.has(index)) return null;
        const layer = index === 0 && state.active === 0 && state.previous === 0
          ? "hero-scene is-active is-first"
          : sceneLayerClass(index, state.active, state.previous);
        // Sans affiche : la photo de la scène est déjà dessous. Une affiche
        // retéléchargeait une image et comptait comme plus grand affichage (LCP).
        return (
          <video
            key={`${scene.key}-${format}`}
            ref={(node) => {
              const id = `${index}:${format}`;
              if (node) refs.current.set(id, node); else refs.current.delete(id);
            }}
            src={season ? heroSeasonVideo(season, scene.key, format) : heroSceneVideo(scene.key, format)}
            muted
            playsInline
            preload="auto"
            aria-hidden="true"
            tabIndex={-1}
            data-testid={`hero-video-${scene.key}-${format}`}
            className={`${layer} absolute inset-0 h-full w-full object-cover ${format === "16x9" ? "object-center" : "object-bottom"}`}
          />
        );
      })}
    </>
  );
}

/** Phrase de la scène, en fondu enchaîné, dans l'ordre des onglets. */
export function HeroScenePhrase({ state }: { state: HeroScenesState }) {
  const season = useHeroSeason();
  return (
    <div className="grid" aria-live="off">
      {HERO_SCENES.map((scene, index) => (
        <p
          key={scene.key}
          aria-hidden={index === state.active ? undefined : true}
          className={`hero-phrase [grid-area:1/1] font-heading italic text-lg md:text-[28px] leading-snug text-white/95 ${index === state.active ? "is-on" : ""}`}
        >
          {season ? HERO_SEASON_SCENES[season][scene.key].phrase : scene.phrase}
        </p>
      ))}
    </div>
  );
}

/** Onglets des scènes, au bas du hero. */
export function HeroSceneTabs({ state }: { state: HeroScenesState }) {
  return (
    <div className="mt-8 flex gap-2.5 md:mt-10 md:max-w-[760px]" role="group" aria-label="Scènes du site">
      {HERO_SCENES.map((scene, index) => (
        <button
          key={scene.key}
          type="button"
          aria-pressed={index === state.active}
          onClick={() => state.select(index)}
          className={`min-h-11 flex-1 border-t-[3px] bg-transparent pt-3 text-left font-body text-sm md:text-[15px] text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 ${index === state.active ? "border-white font-bold" : "border-white/35 font-medium opacity-80"}`}
        >
          {scene.label}
        </button>
      ))}
    </div>
  );
}

/** Styles du lavis : masque d'aquarelle qui s'étend, couleur et grain de la maquette. */
export const HERO_SCENES_CSS = `
.hero-scene{-webkit-mask-image:url(/hero-scenes/lavis-mask.png);mask-image:url(/hero-scenes/lavis-mask.png);-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;-webkit-mask-position:68% 55%;mask-position:68% 55%;filter:sepia(.1) saturate(.92) contrast(1.04)}
.hero-scene.is-hidden{z-index:0;opacity:0;-webkit-mask-size:2%;mask-size:2%;transition:none}
.hero-scene.is-previous{z-index:1;opacity:1;-webkit-mask-size:270%;mask-size:270%;transition:none}
.hero-scene.is-active{z-index:2;opacity:1;-webkit-mask-size:270%;mask-size:270%;transition:-webkit-mask-size 2.6s cubic-bezier(.5,.05,.3,1),mask-size 2.6s cubic-bezier(.5,.05,.3,1)}
.hero-scene.is-first{-webkit-mask-image:none;mask-image:none}
.hero-kb{animation:heroKb 16s ease-in-out infinite alternate}
@keyframes heroKb{from{transform:scale(1)}to{transform:scale(1.06)}}
.hero-phrase{opacity:0;transform:translate3d(0,8px,0);transition:opacity .45s ease,transform .45s ease}
.hero-phrase.is-on{opacity:1;transform:none;transition-delay:.5s}
@media (max-width:767px){
.hero-scene{-webkit-mask-position:50% 70%;mask-position:50% 70%}
.hero-scene.is-previous,.hero-scene.is-active{-webkit-mask-size:560%;mask-size:560%}
}
@media (prefers-reduced-motion:reduce){
.hero-scene{-webkit-mask-image:none;mask-image:none}
.hero-scene.is-active{transition:none}
.hero-kb{animation:none}
.hero-phrase,.hero-phrase.is-on{transition:none}
}
`;
