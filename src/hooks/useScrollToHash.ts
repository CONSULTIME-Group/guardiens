import { useEffect } from "react";
import { useLocation } from "@/lib/router-compat";

/**
 * Lot PIED1, partagé par le lot ASSO-5b : ScrollToTop remet chaque nouvelle page en haut et écrase
 * l'ancre. On y descend juste après, sans défilement animé (les textes légaux sont très longs).
 */
export const useScrollToHash = () => {
  const { hash } = useLocation();
  useEffect(() => {
    const id = hash.replace(/^#/, "");
    if (!id) return;
    const timer = window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: "start" }), 80);
    return () => window.clearTimeout(timer);
  }, [hash]);
};
