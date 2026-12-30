import * as React from "react";
import { initialIsMobile, useIsHydratingHere } from "@/lib/ssr/sink";

const MOBILE_BREAKPOINT = 768;

/** Vrai sous la largeur donnée, en pixels. */
export function useIsBelow(breakpoint: number) {
  // Lot SSR-B : depart sur la valeur devinee par le serveur (meme rendu des deux cotes), puis
  // la vraie largeur dans l'effet.
  const hydratingHere = useIsHydratingHere();
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(() => initialIsMobile(breakpoint, hydratingHere));

  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${breakpoint - 1}px)`);
    const onChange = () => {
      setIsMobile(window.innerWidth < breakpoint);
    };
    mql.addEventListener("change", onChange);
    setIsMobile(window.innerWidth < breakpoint);
    return () => mql.removeEventListener("change", onChange);
  }, [breakpoint]);

  return !!isMobile;
}

export const useIsMobile = () => useIsBelow(MOBILE_BREAKPOINT);
