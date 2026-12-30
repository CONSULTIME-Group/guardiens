/**
 * Demarrage cote navigateur, repris de l'ancien src/main.tsx (migration TanStack Start).
 * Appele une fois, avant le premier rendu React, depuis src/routes/__root.tsx.
 * Rien ne s'execute cote serveur.
 */
import { installGlobalErrorHandlers } from "@/lib/logger";
import { installGlobalErrorLogger } from "@/lib/errorLogger";
import { reloadOnceForStaleChunk } from "@/lib/staleChunk";
import { initConsent } from "@/lib/cookieConsent";
import { installStorageFallback } from "@/lib/storageFallback";
import { installDomTranslationGuard } from "@/lib/domTranslationGuard";
import { initPwaInstall } from "@/lib/pwa-install";
import { prefetchRouteChunk, setPreloadLists } from "@/lib/bootSchedule";
import { PRELOAD_LISTS } from "@/app/preloadLists";
import { supabase } from "@/integrations/supabase/client";
import { installVisitorReads } from "@/lib/visitorReads";
import { guardRealtimeConnect } from "@/lib/realtimeGuard";
import { applySeasonalFavicon } from "@/lib/seasonalBrand";
import { applySeasonDressing } from "@/lib/seasonDressing";
import { applyLook } from "@/lib/lookPreview";

// Routes qui ecrivent leurs metadonnees apres un chargement de donnees : le verrou
// Prerender reste pose jusqu'a l'ecriture par PageMeta.
const LATE_META_PATH = /^\/(gardiens|projets|departement|house-sitting|petites-missions|races|associations|guides|annonces|actualites)(\/|$)/;

let booted = false;

export function runClientBoot(): void {
  if (typeof window === "undefined" || booted) return;
  booted = true;

  installDomTranslationGuard();
  installStorageFallback();
  // Lot DATA1 : avant toute lecture, un visiteur lit les listes de membres par le site.
  if (import.meta.env.PROD) installVisitorReads(window, import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY);
  // Lot F2 : un WebSocket refuse ne fait jamais tomber une page.
  guardRealtimeConnect(supabase);
  initPwaInstall();
  // Lot SAIS1 et LIS1 : habillage de saison et allure « pinceau » poses sur <html>.
  try {
    applySeasonDressing();
    applyLook();
  } catch {
    /* le site garde son habit de toujours */
  }
  // Lot NOEL1 : favicon de saison.
  try {
    applySeasonalFavicon();
  } catch {
    /* le favicon de l'annee reste en place */
  }
  if (import.meta.env.DEV) {
    void import("@/lib/oauthLogger").then((m) => m.installOAuthDebugHelper());
  }
  setPreloadLists(PRELOAD_LISTS);
  prefetchRouteChunk(window.location.pathname);

  // RGPD : en production, niveau de journal restrictif pour les bibliotheques tierces.
  if (import.meta.env.PROD) {
    try {
      const ls = localStorage;
      if (!/^(ERROR|WARN|SILENT)$/i.test(ls.getItem("loglevel") || "")) ls.setItem("loglevel", "ERROR");
      ls.removeItem("debug");
    } catch {
      // stockage indisponible, aucune action
    }
  }

  if (LATE_META_PATH.test(window.location.pathname)) {
    window.prerenderMetaPending = true;
    window.prerenderReady = false;
  }

  // Repli prerenderReady pour les routes sans PageMeta.
  const markPrerenderReady = () => {
    if (window.location.pathname.startsWith("/annonces")) return;
    if (window.prerenderMetaPending) return;
    window.prerenderReady = true;
  };
  setTimeout(markPrerenderReady, 10000);

  installGlobalErrorHandlers();
  installGlobalErrorLogger();
  // Lot F1 : prechargement d'un fichier d'une version remplacee.
  window.addEventListener("vite:preloadError", (e) => {
    if (reloadOnceForStaleChunk()) e.preventDefault();
  });
  initConsent();
}
