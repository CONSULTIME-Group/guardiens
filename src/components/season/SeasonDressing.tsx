import { useState } from "react";
import { currentDressing, SEASON_ART, SEASON_GREETINGS, SEASON_SIGNATURE } from "@/lib/seasonDressing";

/**
 * Lot SAIS1 : carte de vœux de saison, signée des fondateurs. Ne rend rien
 * hors saison. Thème clair seulement (la neige des aquarelles disparaît sur
 * fond sombre).
 */
export function SeasonGreeting({ className = "" }: { className?: string }) {
  const [dressing] = useState(() => currentDressing());
  if (!dressing) return null;
  const art = SEASON_ART[dressing].greeting;
  const imgWidth = "w-[190px] md:w-[240px]";
  const tone = "border-[hsl(204_18%_87%)] bg-[hsl(204_30%_96%)]";
  return (
    <aside
      data-testid="season-greeting"
      data-season-greeting={dressing}
      aria-label="Un mot de saison"
      className={`mx-auto flex max-w-xl flex-col items-center gap-3.5 rounded-[20px] border px-6 py-7 text-center dark:hidden md:px-10 md:py-9 ${tone} ${className}`}
    >
      <img
        src={art.src}
        alt=""
        aria-hidden="true"
        width={art.width}
        height={art.height}
        loading="lazy"
        decoding="async"
        className={`pointer-events-none h-auto select-none ${imgWidth}`}
      />
      <p className="m-0 font-heading text-[22px] italic leading-snug text-foreground md:text-[26px]">
        {SEASON_GREETINGS[dressing]}
      </p>
      <p className="m-0 font-body text-sm tracking-wide text-muted-foreground">{SEASON_SIGNATURE}</p>
    </aside>
  );
}
