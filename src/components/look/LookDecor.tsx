import { LOOK_ART } from "@/lib/lookPreview";

/**
 * Lot LIS1 : décors d'hiver peints dans la même aquarelle que les boutons
 * (Higgsfield GPT Image 2.6, 13/12/2026). Décor pur, thème clair seulement.
 */

/**
 * Sol de neige du bas du hero : les bosses de neige sont peintes au-dessus d'un
 * aplat à la couleur exacte du fond de page (#FAF8F5), la page sort de la photo.
 */
export function LookSnowGround() {
  return (
    <div
      aria-hidden="true"
      data-testid="look-snow-ground"
      className="pointer-events-none absolute inset-x-0 -bottom-[1px] z-[5] h-[72px] select-none bg-no-repeat dark:hidden md:h-[84px]"
      style={{ backgroundImage: `url(${LOOK_ART.neigeSol})`, backgroundSize: "100% 100%", backgroundPosition: "center bottom" }}
    />
  );
}

/** Branche enneigée aux baies terracotta, à côté d'un titre de section. */
export function LookBranch({ className = "h-[72px] md:h-[104px]" }: { className?: string }) {
  return (
    <img
      src={LOOK_ART.branche.src}
      alt=""
      aria-hidden="true"
      width={LOOK_ART.branche.width}
      height={LOOK_ART.branche.height}
      loading="lazy"
      decoding="async"
      data-testid="look-branch"
      className={`pointer-events-none w-auto flex-none select-none dark:hidden ${className}`}
    />
  );
}
