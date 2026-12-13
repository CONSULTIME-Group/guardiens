/**
 * Lot SAIS2 (13/12/2026, maquette Claude Design « v3 », « Go » de Jérémie) :
 * neige lente sur le hero de l'accueil et congère peinte à son bord bas,
 * pendant la saison d'hiver. Décor pur : aucun texte, aucune interaction,
 * caché aux lecteurs d'écran. La neige ne bouge que par transform (aucun
 * recalcul de mise en page) et disparaît en mouvement réduit ; la congère reste.
 */
import { SEASON_ART, type Dressing } from "@/lib/seasonDressing";

/** Flocons : position (%), taille (px), durée (s), retard (s), dérive (px), opacité. Liste fixe, rendu identique à chaque visite. */
export const HERO_SNOWFLAKES: ReadonlyArray<readonly [number, number, number, number, number, number]> = [
  [4, 3, 15, -2, 14, 0.75],
  [11, 5, 19, -11, -10, 0.6],
  [19, 3, 13, -6, 8, 0.8],
  [27, 4, 17, -14, -16, 0.65],
  [34, 6, 21, -4, 12, 0.5],
  [42, 3, 14, -9, -8, 0.8],
  [49, 4, 18, -1, 18, 0.7],
  [57, 5, 20, -13, -12, 0.55],
  [64, 3, 12, -7, 10, 0.85],
  [71, 4, 16, -3, -14, 0.7],
  [78, 6, 22, -16, 9, 0.5],
  [85, 3, 14, -10, -9, 0.8],
  [91, 4, 18, -5, 15, 0.65],
  [97, 5, 20, -12, -11, 0.55],
];

export function HeroSnow() {
  return (
    <div aria-hidden="true" data-testid="hero-snow" className="hero-snow pointer-events-none absolute inset-0 z-[4] overflow-hidden">
      {HERO_SNOWFLAKES.map(([left, size, duration, delay, drift, opacity], index) => (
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

/** Congère peinte, au bord bas du hero : elle remplace le bord droit entre la photo et la bande des chiffres. */
export function HeroSnowdrift({ season }: { season: Exclude<Dressing, null> }) {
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
      className="pointer-events-none absolute -bottom-[3px] left-[-6%] z-[5] h-[46px] w-[112%] max-w-none select-none object-cover object-top md:h-[84px]"
    />
  );
}

export const HERO_SNOW_CSS = `
.hero-flake{position:absolute;top:-12px;border-radius:9999px;background:#fff;filter:blur(.4px);will-change:transform;animation-name:heroSnowFall;animation-timing-function:linear;animation-iteration-count:infinite}
@keyframes heroSnowFall{from{transform:translate3d(0,-12px,0)}to{transform:translate3d(var(--flake-drift,0px),110vh,0)}}
@media (prefers-reduced-motion:reduce){.hero-snow{display:none}}
`;
