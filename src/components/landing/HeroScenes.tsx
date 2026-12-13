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
 *
 * Lot HOME12 (13/12/2026, démonstration avant / après
 * https://claude.ai/artifact/YU4T7R4ghbTJ3NXHcYsATi, « fondu doux » choisi par
 * Jérémie) : lecture fluide. Fondu de 1,8 s à la place du lavis de 2,6 s ; la
 * vidéo qui sort continue de jouer pendant le fondu ; vitesse 0,85 gardée ;
 * scène de 5,1 s, calée sur le clip ralenti pour que le fondu parte pendant ses
 * dernières images ; les photos des scènes 2 à 4 sont la première image de leur
 * vidéo (aucun saut au démarrage) ; la couleur est intégrée aux fichiers (plus
 * de filtre calculé sur la vidéo) ; la vidéo de la scène 1 n'entre qu'au
 * deuxième tour (sa photo prioritaire n'est pas sa première image) ; boucle
 * après le choix d'un onglet.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { currentDressing, type Dressing } from "@/lib/seasonDressing";
import { HERO_SEASON_SCENES, heroSeasonFrame, heroSeasonVideo } from "@/lib/heroSeasonScenes";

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

/** Lot HOME12 : vidéos des scènes, couleur intégrée : public/hero-scenes/v3/{scène}-16x9.mp4 et -9x16.mp4. */
export const HERO_SCENES_VIDEO_DIR = "/hero-scenes/v3";
export const heroSceneVideo = (key: HeroSceneKey, format: "16x9" | "9x16") => `${HERO_SCENES_VIDEO_DIR}/${key}-${format}.mp4`;
/** Première image de la vidéo, même cadrage : photo des scènes 2 à 4, aucun saut quand la vidéo démarre. */
export const heroSceneFrame = (key: HeroSceneKey, format: "16x9" | "9x16") => `${HERO_SCENES_VIDEO_DIR}/${key}-${format}.webp`;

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

/** Durée d'une scène, en millisecondes : clip de 5,04 s lu à 0,85 (5,93 s), le fondu part 0,8 s avant sa fin. */
export const HERO_SCENE_MS = 5100;
/** Vitesse de lecture des vidéos (lente, validée par Jérémie). */
export const HERO_VIDEO_RATE = 0.85;
/** Délai avant de monter les scènes 2 à 4 : après le premier affichage. */
const SECONDARY_SCENES_DELAY_MS = 1200;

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
  /** Un onglet a été choisi : la rotation s'arrête et la vidéo tourne en boucle. */
  manual: boolean;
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

  return { active, previous, ready, manual, select };
}

/** Classe d'une couche selon son rôle : visible, précédente (dessous), cachée. */
export function sceneLayerClass(index: number, active: number, previous: number): string {
  if (index === active) return "hero-scene is-active";
  if (index === previous) return "hero-scene is-previous";
  return "hero-scene is-hidden";
}

/**
 * Couches des scènes 2 à 4 (la scène 1 est la photo prioritaire de Landing).
 * Lot SAIS2 : pendant une saison, ce sont les photos de la saison ; la scène 1
 * de saison est elle-même la photo prioritaire, l'hiver est là dès la première image.
 */
export function HeroSecondaryScenes({ state }: { state: HeroScenesState }) {
  const season = useHeroSeason();
  if (!state.ready) return null;
  return (
    <>
      {HERO_SCENES.slice(1).map((scene, offset) => {
        const index = offset + 1;
        // Lot HOME12 : la photo est la première image de la vidéo, au même cadrage.
        const frame = (format: "16x9" | "9x16") => (season ? heroSeasonFrame(season, scene.key, format) : heroSceneFrame(scene.key, format));
        const alt = season ? HERO_SEASON_SCENES[season][scene.key].alt : scene.alt;
        return (
          <picture key={season ? `${season}-${scene.key}` : scene.key}>
            <source media="(max-width: 767px)" type="image/webp" srcSet={frame("9x16")} />
            <source type="image/webp" srcSet={frame("16x9")} />
            <img
              src={frame("16x9")}
              alt={index === state.active ? alt : ""}
              aria-hidden={index === state.active ? undefined : true}
              width={1280}
              height={720}
              loading="lazy"
              decoding="async"
              data-testid={season ? `hero-season-${season}-${scene.key}` : `hero-scene-${scene.key}`}
              className={`${sceneLayerClass(index, state.active, state.previous)} absolute inset-0 h-full w-full object-cover object-bottom md:object-center`}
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
  // Lot HOME12 : la vidéo de la scène 1 n'entre qu'une fois une autre scène vue
  // (sa photo prioritaire n'est pas sa première image, elle sauterait).
  const [firstVideoOk, setFirstVideoOk] = useState(false);
  const refs = useRef(new Map<string, HTMLVideoElement>());
  const started = useRef<string | null>(null);

  useEffect(() => { setAllowed(heroVideosAllowed()); }, []);
  // Lot SAIS1 : pendant une saison, les vidéos sont celles de la saison.
  const season = useHeroSeason();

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
    if (state.active !== 0) setFirstVideoOk(true);
  }, [state.active]);

  useEffect(() => {
    if (!allowed || !state.ready) return;
    setMounted((current) => {
      const wanted = [state.active, (state.active + 1) % HERO_SCENES.length].filter((i) => i !== 0 || firstVideoOk);
      if (wanted.every((i) => current.has(i))) return current;
      const copy = new Set(current);
      wanted.forEach((i) => copy.add(i));
      return copy;
    });
  }, [allowed, state.ready, state.active, firstVideoOk]);

  // Lot HOME12 : la vidéo affichée repart du début une seule fois par activation
  // (plus de retour à zéro quand la suivante se monte) ; la précédente continue
  // pendant le fondu ; les autres sont en pause.
  useEffect(() => {
    refs.current.forEach((video, id) => {
      const index = Number(id.split(":")[0]);
      try {
        video.defaultPlaybackRate = HERO_VIDEO_RATE;
        video.playbackRate = HERO_VIDEO_RATE;
        video.loop = state.manual && index === state.active;
        if (index === state.active) {
          const key = `${state.active}:${format}`;
          if (started.current !== key) {
            started.current = key;
            video.currentTime = 0;
          }
          const playing = video.play() as Promise<void> | undefined;
          if (playing && typeof playing.catch === "function") playing.catch(() => undefined);
        } else if (index !== state.previous) {
          video.pause();
        }
      } catch {
        // Vidéo pas encore lisible, ou lecteur absent : la photo reste affichée.
      }
    });
  }, [state.active, state.previous, state.manual, mounted, format]);

  if (!allowed || !state.ready) return null;
  return (
    <>
      {HERO_SCENES.map((scene, index) => {
        if (!mounted.has(index)) return null;
        const layer = index === 0 && state.active === 0 && state.previous === 0
          ? "hero-scene is-active is-first"
          : sceneLayerClass(index, state.active, state.previous);
        // Sans affiche : la photo de la scène est déjà dessous (sa première image,
        // lot HOME12). Une affiche retéléchargeait une image et comptait comme
        // plus grand affichage (LCP).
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

/**
 * Styles des couches. Lot HOME12 : fondu de 1,8 s (opacité seule, calculée par
 * la carte graphique) à la place du masque d'aquarelle animé, et plus aucun
 * filtre de couleur sur les vidéos (intégré aux fichiers). La photo prioritaire
 * de la scène 1 garde le filtre (hero-photo-1), sans zoom.
 */
export const HERO_SCENES_CSS = `
.hero-scene.is-hidden{z-index:0;opacity:0;transition:none}
.hero-scene.is-previous{z-index:1;opacity:1;transition:none}
.hero-scene.is-active{z-index:2;opacity:1;transition:opacity 1.8s cubic-bezier(.45,0,.25,1)}
.hero-scene.is-first{transition:none}
.hero-photo-1{filter:sepia(.1) saturate(.92) contrast(1.04)}
.hero-phrase{opacity:0;transform:translate3d(0,8px,0);transition:opacity .45s ease,transform .45s ease}
.hero-phrase.is-on{opacity:1;transform:none;transition-delay:.5s}
@media (prefers-reduced-motion:reduce){
.hero-scene.is-active{transition:none}
.hero-phrase,.hero-phrase.is-on{transition:none}
}
`;
