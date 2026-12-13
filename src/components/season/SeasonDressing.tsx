import { useState } from "react";
import { currentDressing, SEASON_ART, SEASON_GREETINGS, SEASON_SIGNATURE } from "@/lib/seasonDressing";

/**
 * Lot SAIS1 : pièces de l'habillage de saison. Chacune ne rend rien hors
 * saison et se cache en thème sombre (la neige des aquarelles y disparaît).
 */

/** Petit ornement au-dessus d'un titre de section. */
export function SeasonSprig({ className = "" }: { className?: string }) {
  const [dressing] = useState(() => currentDressing());
  if (!dressing) return null;
  const art = SEASON_ART[dressing].sprig;
  return (
    <img
      src={art.src}
      alt=""
      aria-hidden="true"
      data-season-sprig={dressing}
      width={art.width}
      height={art.height}
      loading="lazy"
      decoding="async"
      className={`pointer-events-none mb-3 h-auto w-[132px] select-none dark:hidden md:mb-4 md:w-[170px] ${className}`}
    />
  );
}

/** Vœux signés des fondateurs, avant le pied de page. */
export function SeasonGreeting() {
  const [dressing] = useState(() => currentDressing());
  if (!dressing) return null;
  const art = SEASON_ART[dressing].greeting;
  const imgWidth = dressing === "noel" ? "w-[84px] md:w-[112px]" : "w-[128px] md:w-[230px]";
  return (
    <aside
      data-testid="season-greeting"
      data-season-greeting={dressing}
      aria-label="Un mot de saison"
      className="season-greeting flex items-center justify-center gap-4 border-t border-border bg-background px-5 py-6 dark:hidden md:gap-7 md:px-6 md:py-8"
    >
      <img
        src={art.src}
        alt=""
        aria-hidden="true"
        width={art.width}
        height={art.height}
        loading="lazy"
        decoding="async"
        className={`pointer-events-none h-auto flex-none select-none ${imgWidth}`}
      />
      <p className="m-0 font-heading text-[19px] italic leading-snug text-foreground md:text-[23px]">
        {SEASON_GREETINGS[dressing]}
        <span className="mt-1.5 block font-body text-[13.5px] not-italic tracking-wide text-muted-foreground">
          {SEASON_SIGNATURE}
        </span>
      </p>
    </aside>
  );
}

/** Brin de houx en tête du pied de page, à Noël seulement (fond sombre). */
export function SeasonFooterSprig() {
  const [dressing] = useState(() => currentDressing());
  if (dressing !== "noel") return null;
  const art = SEASON_ART.noel.sprig;
  return (
    <img
      src={art.src}
      alt=""
      aria-hidden="true"
      data-season-footer-sprig="noel"
      width={art.width}
      height={art.height}
      loading="lazy"
      decoding="async"
      className="pointer-events-none mx-auto mb-6 block h-auto w-[210px] select-none"
    />
  );
}
