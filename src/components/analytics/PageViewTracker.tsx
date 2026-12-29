import { inAppHost } from "@/lib/inAppBrowser";
import { useEffect, useRef } from "react";
import { useLocation } from "@/lib/router-compat";
import { trackEvent } from "@/lib/analytics";
import { captureUtmFromUrl } from "@/lib/campaignAttribution";
import { trackGoogleAnalyticsPageView } from "@/lib/cookieConsent";
import { trackMatomoPageView } from "@/lib/matomo";
import { recordPath } from "@/lib/navHistory";
import { markNavigation } from "@/lib/perfMarks";
import { captureSignupSource, maskClickIds } from "@/lib/signupSource";

/**
 * Track une vue de page à chaque changement de route.
 * Doit être monté à l'intérieur de <BrowserRouter>.
 *
 * Dédup stricte :
 * - on n'émet pas deux page_view consécutifs pour le même pathname
 * - on n'émet pas deux page_view pour le même pathname à moins de 1500 ms d'intervalle
 *   (évite les double-fires StrictMode + remounts + changements de querystring purement UI)
 */
const PageViewTracker = () => {
  const location = useLocation();
  const lastPath = useRef<string | null>(null);
  const lastEmitAt = useRef<number>(0);

  useEffect(() => {
    const path = location.pathname;

    // Ignore les chemins parasites :
    // - /assets/* : bundles JS/CSS, sourcemaps (.js.map), tombent dans le SPA fallback
    //   et seraient comptés comme page_view alors que ce sont des requêtes de crawlers
    //   ou de bots qui scannent les sourcemaps. On y trouve aussi des littéraux de
    //   template non interpolés (ex: /assets/${e}, /assets/'+e+') extraits du code
    //   minifié, du bruit pur.
    // - extensions de fichiers statiques requêtés en direct.
    const isAssetNoise =
      path.startsWith("/assets/") ||
      /\.(js|css|map|png|jpg|jpeg|gif|svg|webp|avif|ico|woff2?|ttf|eot|json|xml|txt)$/i.test(path);
    if (isAssetNoise) return;
    // Lot M2 : page précédente, lue par les formulaires pour savoir d'où l'on vient.
    recordPath(path);
    // Lot perf 1 : début d'une vue interne pour les jalons de vitesse.
    markNavigation(path);

    // Lot SRC1 : source d'arrivée, retenue à la première page vue de la visite.
    captureSignupSource({
      search: location.search,
      pathname: location.pathname,
      referrer: typeof document !== "undefined" ? document.referrer : null,
    });

    const now = Date.now();
    if (lastPath.current === path && now - lastEmitAt.current < 1500) return;
    // Lot RCH1 (14/11/2026) : même chemin que la vue précédente = seuls les
    // paramètres ont changé (filtre, tri, zone de la recherche). La vue reste
    // émise, marquée kind « filter », pour que les comptes de visites ne la
    // prennent plus pour une page vue de plus.
    const sameAsPrevious = lastPath.current === path;

    lastPath.current = path;
    lastEmitAt.current = now;

    trackEvent("page_view", {
      source: location.pathname,
      metadata: {
        path: location.pathname,
        ...(sameAsPrevious ? { kind: "filter" } : {}),
        // Lot SRC1 : la valeur d'un identifiant de clic publicitaire n'est jamais stockée.
        search: maskClickIds(location.search),
        referrer: typeof document !== "undefined" ? document.referrer || undefined : undefined,
        // Lot TRF2 : application hôte (Instagram, TikTok, Facebook), lue par admin_channel_leads.
        ap: inAppHost(),
      },
    });

    trackGoogleAnalyticsPageView(`${location.pathname}${location.search}`);
    if (!sameAsPrevious) trackMatomoPageView(location.pathname);

    // Attribution mail : capture les UTM si présents (best-effort, jamais bloquant).
    void captureUtmFromUrl(location.search, location.pathname);
  }, [location.pathname, location.search]);

  return null;
};

export default PageViewTracker;
