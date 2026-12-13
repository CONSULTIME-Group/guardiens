/**
 * Lot SAIS2 (13/12/2026, maquette Claude Design « v3 », « Go » de Jérémie) :
 * neige lente sur le hero de l'accueil et congère peinte à son bord bas,
 * pendant la saison d'hiver. Décor pur : aucun texte, aucune interaction,
 * caché aux lecteurs d'écran. La neige ne bouge que par transform (aucun
 * recalcul de mise en page) et disparaît en mouvement réduit ; la congère reste.
 * La même couche (SnowLayer) et la même congère servent au pied de page public
 * et à la gouache de la carte « Cet hiver ».
 */
import { SEASON_ART, type Dressing } from "@/lib/seasonDressing";

type Flake = readonly [left: number, size: number, duration: number, delay: number, drift: number, opacity: number];

/** Suite pseudo-aléatoire fixe : le même rendu à chaque visite, sans tirage au hasard. */
function flakes(count: number, seed: number): Flake[] {
  let state = seed;
  const next = () => {
    state = (state * 1103515245 + 12345) % 2147483648;
    return state / 2147483648;
  };
  return Array.from({ length: count }, (_, index) => {
    const left = Math.round(((index + next() * 0.8) / count) * 1000) / 10;
    const size = 3 + Math.round(next() * 4);
    const duration = 11 + Math.round(next() * 11);
    return [left, size, duration, -Math.round(next() * duration), Math.round((next() - 0.5) * 36), 0.5 + Math.round(next() * 4) / 10] as const;
  });
}

/** Flocons du hero : position (%), taille (px), durée (s), retard (s), dérive (px), opacité. « Plus de neige » (Jérémie, 13/12) : 34 flocons. */
export const HERO_SNOWFLAKES: ReadonlyArray<Flake> = flakes(34, 7);

interface SnowLayerProps {
  /** Nombre de flocons. */
  count?: number;
  /** Graine de la suite, pour que deux couches ne tombent pas à l'identique. */
  seed?: number;
  /** Hauteur de chute (unité CSS), celle du bloc couvert. */
  fall?: string;
  className?: string;
  testId?: string;
}

/**
 * Couche de neige qui tombe, à poser dans un bloc en position relative et
 * overflow hidden, sur un fond assez sombre pour la voir (photo, gouache, pied
 * de page). Les styles vivent dans src/index.css (.hero-snow, .hero-flake).
 */
export function SnowLayer({ count = 12, seed = 3, fall = "110vh", className = "", testId = "snow-layer" }: SnowLayerProps) {
  const list = count === HERO_SNOWFLAKES.length && seed === 7 ? HERO_SNOWFLAKES : flakes(count, seed);
  return (
    <div aria-hidden="true" data-testid={testId} className={`hero-snow pointer-events-none absolute inset-0 overflow-hidden ${className}`} style={{ ["--flake-fall" as string]: fall }}>
      {list.map(([left, size, duration, delay, drift, opacity], index) => (
        <span
          key={index}
          className="hero-flake"
          style={{
            left: `${left}%`,
            width: size,
            height: size,
            opacity,
            animationDuration: `${duration}s`,
            animationDelay: `${delay}s`,
            ["--flake-drift" as string]: `${drift}px`,
          }}
        />
      ))}
    </div>
  );
}

export function HeroSnow() {
  return <SnowLayer count={HERO_SNOWFLAKES.length} seed={7} className="z-[4]" testId="hero-snow" />;
}

/** Congère peinte, au bord bas du hero : elle remplace le bord droit entre la photo et la bande des chiffres. */
export function HeroSnowdrift({ season, className = "h-[46px] md:h-[84px]" }: { season: Exclude<Dressing, null>; className?: string }) {
  const art = SEASON_ART[season].congere;
  return (
    <img
      src={art.src}
      alt=""
      aria-hidden="true"
      width={art.width}
      height={art.height}
      loading="lazy"
      decoding="async"
      data-testid="hero-snowdrift"
      className={`pointer-events-none absolute -bottom-[3px] left-[-6%] z-[5] w-[112%] max-w-none select-none object-cover object-top ${className}`}
    />
  );
}
