import * as React from "react";
import { initialIsMobile, useIsHydratingHere } from "@/lib/ssr/sink";

const MOBILE_BREAKPOINT = 768;

export function useIsMobile() {
  // Lot SSR-B : depart sur la valeur devinee par le serveur (meme rendu des deux cotes), puis
  // la vraie largeur dans l'effet.
  const hydratingHere = useIsHydratingHere();
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(() => initialIsMobile(MOBILE_BREAKPOINT, hydratingHere));

  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`);
    const onChange = () => {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    };
    mql.addEventListener("change", onChange);
    setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  return !!isMobile;
}
