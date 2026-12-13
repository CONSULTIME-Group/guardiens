import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { installGlobalErrorHandlers } from "./lib/logger";
import { installGlobalErrorLogger } from "./lib/errorLogger";
import { reloadOnceForStaleChunk } from "./lib/staleChunk";
import { initConsent } from "./lib/cookieConsent";
import { installStorageFallback } from "./lib/storageFallback";
import { installDomTranslationGuard } from "./lib/domTranslationGuard";
import { initPwaInstall } from "./lib/pwa-install";
import "./i18n";
import { runAfterFirstPaint, prefetchRouteChunk } from "./lib/bootSchedule";
import { supabase } from "./integrations/supabase/client";
import { guardRealtimeConnect } from "./lib/realtimeGuard";
import { applySeasonalFavicon } from "./lib/seasonalBrand";
import { applySeasonDressing } from "./lib/seasonDressing";
import { applyLook, isLookOn } from "./lib/lookPreview";

// Lot P2, travaux gardés avant le rendu (justesse) :
// - installDomTranslationGuard : protège le DOM contre la traduction du
//   navigateur, doit précéder la première écriture de React ;
// - installStorageFallback : l'authentification lit le stockage au démarrage ;
// - initPwaInstall : l'événement d'installation peut arriver très tôt et
//   n'est émis qu'une fois ;
// - gestionnaires d'erreurs et consentement (plus bas) : légers, et doivent
//   couvrir le démarrage lui-même.
installDomTranslationGuard();
installStorageFallback();
// Lot F2 : un WebSocket refusé ne fait jamais tomber une page.
guardRealtimeConnect(supabase);
initPwaInstall();
// Lot SAIS1 : habillage de saison posé sur <html> avant le premier rendu.
try {
  applySeasonDressing();
  // Lot LIS1 : allure « pinceau » (aperçu ?pinceau=1 tant que LOOK_LIVE est fermé).
  applyLook();
  // Lot LIS2 : avec l'allure ouverte, les liens d'action ronds écrits à la main prennent le trait de pinceau.
  if (isLookOn()) void import("./lib/lookAutoTag").then((m) => m.startLookAutoTag()).catch(() => {});
} catch {
  /* le site garde son habit de toujours */
}
// Lot NOEL1 : favicon de saison (g au bonnet du 1er décembre au 6 janvier).
try {
  applySeasonalFavicon();
} catch {
  /* le favicon de l'année reste en place */
}
// Outil de débogage OAuth : jamais dans le parcours de production.
if (import.meta.env.DEV) {
  void import("./lib/oauthLogger").then((m) => m.installOAuthDebugHelper());
}
// Tableau de bord : son fichier est demandé dès le démarrage, en parallèle
// de la vérification de session, quand un jeton est présent.
prefetchRouteChunk(window.location.pathname);

// RGPD : en production, forcer un loglevel restrictif pour éviter que des
// données personnelles ne fuient dans la console navigateur via des libs
// tierces qui lisent `localStorage['loglevel']` (loglevel, debug, etc.).
// Ne touche pas aux environnements dev / preview.
if (import.meta.env.PROD) {
  try {
    const ls = localStorage;
    if (!/^(ERROR|WARN|SILENT)$/i.test(ls.getItem("loglevel") || "")) ls.setItem("loglevel", "ERROR");
    // Neutralise également le canal `debug` (npm `debug`) qui log en clair.
    ls.removeItem("debug");
  } catch {
    // storage indisponible (mode privé, iframe cross-origin), aucune action
  }
}

// Routes lazy qui écrivent leurs métadonnées tardivement (après un chargement
// de données). Le verrou est posé ici, avant le rendu, car le chunk de la
// route peut arriver après le délai du repli global sur réseau dégradé.
// Les pages publiques qui attendent des donnees gardent ce verrou jusqu'a
// l'ecriture de leurs metadonnees. Le repli ne doit pas capturer leur squelette.
const LATE_META_PATH = /^\/(gardiens|projets|departement|house-sitting|petites-missions|races|associations|guides|annonces|actualites)(\/|$)/;

// Ce module ne s'exécute que dans le navigateur (document lu plus haut).
if (LATE_META_PATH.test(location.pathname)) {
  window.prerenderMetaPending = true;
  window.prerenderReady = false;
}

// Guardiens est monolingue français : le seul dictionnaire (fr) est importé
// statiquement par i18next à l'init, il n'y a plus rien à précharger avant le
// premier rendu. Le repli des anciennes URL `?lang=xx` est géré par
// LangUrlSync et `src/lib/lang.ts`.
// Lot P2b : rendu immédiat, jamais suspendu à un chargement réseau.
// React lève lui-même une erreur si #root est absent.
createRoot(document.getElementById("root")!).render(<App />);

// Fallback prerenderReady : PageMeta est la source de vérité et lève le drapeau
// à la fin de son useEffect, après écriture du canonical. Ce fallback couvre
// uniquement les routes sans PageMeta. Une page qui prépare ses métadonnées
// garde explicitement le verrou, même si son chargement dépasse le délai.
const markPrerenderReady = () => {
  // /annonces (hub, lot SEO-4) et /annonces/:slug : jamais par ce repli,
  // PublicListings et la fiche lèvent le drapeau une fois leur liste rendue.
  if (location.pathname.startsWith("/annonces")) return;
  if (window.prerenderMetaPending) return;
  window.prerenderReady = true;
};

setTimeout(markPrerenderReady, 10000);

// Lot P2b : la mesure réelle (webVitals) démarre avec AfterPaintExtras, après le premier affichage.
installGlobalErrorHandlers();
installGlobalErrorLogger();
// Lot F1 : préchargement d'un chunk d'une version remplacée.
window.addEventListener("vite:preloadError", (e) => {
  if (reloadOnceForStaleChunk()) e.preventDefault();
});
initConsent();
