/**
 * Lot SAIS2 (13/12/2026, maquette Claude Design « v3 », « Go » de Jérémie) :
 * neige lente sur le hero de l'accueil et congère peinte à son bord bas,
 * pendant la saison d'hiver. Décor pur : aucun texte, aucune interaction,
 * caché aux lecteurs d'écran. La neige ne bouge que par transform (aucun
 * recalcul de mise en page) et disparaît en mouvement réduit ; la congère reste.
 * La même couche (SnowLayer) et la même congère servent au pied de page public
 * et à la gouache de la carte « Cet hiver ».
 */
import { useState } from "react";
import { currentDressing, SEASON_ART, type Dressing } from "@/lib/seasonDressing";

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
  /** « frost » : flocons gris-bleu, pour un fond clair (en-tête et barre latérale de l'espace membre). */
  tone?: "white" | "frost";
}

/**
 * Couche de neige qui tombe, à poser dans un bloc en position relative et
 * overflow hidden, sur un fond assez sombre pour la voir (photo, gouache, pied
 * de page). Les styles vivent dans src/index.css (.hero-snow, .hero-flake).
 */
export function SnowLayer({ count = 12, seed = 3, fall = "110vh", className = "", testId = "snow-layer", tone = "white" }: SnowLayerProps) {
  const list = count === HERO_SNOWFLAKES.length && seed === 7 ? HERO_SNOWFLAKES : flakes(count, seed);
  return (
    <div aria-hidden="true" data-testid={testId} className={`hero-snow pointer-events-none absolute inset-0 overflow-hidden ${className}`} style={{ ["--flake-fall" as string]: fall }}>
      {list.map(([left, size, duration, delay, drift, opacity], index) => (
        <span
          key={index}
          className={tone === "frost" ? "hero-flake hero-flake-frost" : "hero-flake"}
          style={{
            left: `${left}%`,
            width: tone === "frost" ? Math.max(2, size - 2) : size,
            height: tone === "frost" ? Math.max(2, size - 2) : size,
            opacity: tone === "frost" ? opacity * 0.8 : opacity,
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
/**
 * Lot SAIS4 (13/12/2026, « je veux que tu épaississes les congères », constat
 * sur l'écran d'ordinateur de Jérémie : l'image étirée sur la largeur ne
 * montrait plus que deux crêtes isolées) : la congère est une bande à hauteur
 * fixe, répétée sans raccord (tuile et son miroir), collée au bord bas de son bloc.
 */
export function Snowdrift({ season, className = "", testId = "snowdrift", edge = "bottom" }: { season: Exclude<Dressing, null>; className?: string; testId?: string; edge?: "bottom" | "top" }) {
  return (
    <div
      aria-hidden="true"
      data-testid={testId}
      className={`pointer-events-none absolute inset-x-0 select-none bg-repeat-x ${edge === "bottom" ? "-bottom-[2px]" : "top-[3px] -translate-y-full"} ${className}`}
      style={{ backgroundImage: `url(${SEASON_ART[season].congereTuile.src})`, backgroundSize: "auto 100%", backgroundPosition: "center bottom" }}
    />
  );
}

/** Congère du hero de l'accueil : 60 px au téléphone, 62 px à l'ordinateur (les onglets des scènes sont à 67 px du bord sur un écran peu haut), 104 px sur un écran haut. */
export function HeroSnowdrift({ season, className = "h-[60px] md:h-[62px] [@media(min-width:768px)_and_(min-height:900px)]:h-[104px]" }: { season: Exclude<Dressing, null>; className?: string }) {
  return <Snowdrift season={season} className={`z-[5] ${className}`} testId="hero-snowdrift" />;
}

/**
 * Lot SAIS3 (13/12/2026, « toutes les pages doivent être habillées pour les
 * saisons » de Jérémie) : habillage de l'en-tête de l'espace membre au
 * téléphone, donc de toutes les pages connectées : quelques flocons givrés et
 * la congère couchée sur le bord bas de la barre. Décor pur, sous le contenu
 * de la barre, thème clair. Ne rend rien hors saison.
 */
export function MemberTopBarSeason() {
  const [dressing] = useState(() => currentDressing());
  if (!dressing) return null;
  return (
    <div aria-hidden="true" data-testid="member-topbar-season" className="pointer-events-none absolute inset-0 overflow-hidden dark:hidden">
      <SnowLayer count={9} seed={21} fall="70px" tone="frost" testId="member-topbar-snow" />
      <Snowdrift season={dressing} className="h-[30px] md:h-[36px]" testId="member-topbar-drift" />
    </div>
  );
}

/**
 * Lot SAIS3 : pied de la barre latérale de l'espace membre, à l'ordinateur :
 * sapins peints et congère, au-dessus du bouton de retour d'expérience, et
 * flocons givrés sur toute la colonne. Thème clair. Ne rend rien hors saison.
 */
export function MemberSidebarSeason() {
  const [dressing] = useState(() => currentDressing());
  if (!dressing) return null;
  const firs = SEASON_ART[dressing].greeting;
  return (
    <div aria-hidden="true" data-testid="member-sidebar-season" className="pointer-events-none relative h-[104px] flex-none overflow-hidden dark:hidden">
      <img src={firs.src} alt="" width={firs.width} height={firs.height} loading="lazy" decoding="async" className="absolute bottom-[22px] left-1/2 h-auto w-[210px] -translate-x-1/2 select-none" />
      <Snowdrift season={dressing} className="h-[40px]" testId="member-sidebar-drift" />
    </div>
  );
}

export function MemberSidebarSnow() {
  const [dressing] = useState(() => currentDressing());
  if (!dressing) return null;
  return <SnowLayer count={10} seed={29} fall="100vh" tone="frost" className="dark:hidden" testId="member-sidebar-snow" />;
}
