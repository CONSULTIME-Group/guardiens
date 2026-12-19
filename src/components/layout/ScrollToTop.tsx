import { useEffect, useRef } from "react";
import { useLocation } from "@/lib/router-compat";

/**
 * Scroll handling sur changement de route :
 * - PUSH / REPLACE : scroll en haut (nouvelle page).
 * - POP (back navigateur) : on laisse le navigateur restaurer la position.
 * Évite le flash désagréable « tout en haut » lorsque l'utilisateur revient en arrière.
 */
const ScrollToTop = () => {
  const { pathname } = useLocation();
  // Un retour ou une avance du navigateur émet « popstate » avant le changement de chemin.
  const popRef = useRef(false);

  useEffect(() => {
    const onPop = () => {
      popRef.current = true;
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    if (popRef.current) {
      popRef.current = false;
      return;
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname]);

  return null;
};

export default ScrollToTop;
