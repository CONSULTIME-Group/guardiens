import { useEffect, useRef } from "react";
import { useLocation } from "@/lib/router-compat";
import { toast } from "sonner";
import { reportError } from "@/lib/errorLogger";
import { networkFingerprintKey } from "@/lib/networkFingerprint";
import { trackEvent } from "@/lib/analytics";
import { cleanRefusalMessage, isDatabaseRefusal, isGuardRefusal, refusalTarget } from "@/lib/memberActionRefusal";

/**
 * Routes critiques où une réponse réseau non-2xx doit déclencher
 * une alerte visible utilisateur + un log admin.
 *
 * Les autres routes laissent les composants gérer leurs erreurs localement.
 */
const CRITICAL_ROUTE_PATTERNS: RegExp[] = [
  /^\/dashboard/,
  /^\/profile/,
  /^\/owner-profile/,
  /^\/sits(\/|$)/,
  /^\/messages/,
  /^\/search/,
  /^\/recherche/,
  /^\/mon-abonnement/,
  /^\/petites-missions(\/|$)/,
  /^\/notifications/,
  /^\/admin(\/|$)/,
];

/**
 * Domaines / chemins à ignorer (analytics, third-party, endpoints qui
 * peuvent légitimement renvoyer 4xx, ex: vérification d'unicité).
 */
const IGNORED_URL_PATTERNS: RegExp[] = [
  /google-analytics\.com/,
  /analytics\.google\.com/,
  /googletagmanager\.com/,
  /doubleclick\.net/,
  /facebook\.com\/tr/,
  /connect\.facebook\.net/,
  /sentry\.io/,
  /\/auth\/v1\/token/,           // login attempts → 400 attendus
  /\/auth\/v1\/recover/,
  /\/auth\/v1\/otp/,
  /\/auth\/v1\/user/,            // peut renvoyer 401 normalement
  /\/rest\/v1\/.*\?.*head=true/, // HEAD checks
  /\/storage\/v1\/object\/sign/, // signed-url retries
  // Edge functions optionnelles dont l'échec est géré gracieusement
  // (fallback UI, valeur null acceptée). Inutile d'alerter l'utilisateur
  // ni de polluer l'admin avec des 5xx transitoires (Nominatim, etc.).
  /\/functions\/v1\/geocode(\?|$|\/)/,
  /\/functions\/v1\/geocode-guide-places(\?|$|\/)/,
  /\/functions\/v1\/og-/,           // OG image previews
  /\/functions\/v1\/fetch-seo-data/, // SEO scraping best-effort
  // Lot ERR1 : mesure d'audience injectée par l'hébergeur (Lovable), hors du
  // code du site ; un 503 y affichait « Problème de connexion au service » à un
  // visiteur de /petites-missions et /search sans que rien ne soit cassé.
  /\/__l5e\//,
];

/**
 * Statuts ignorés (gérés explicitement par le code applicatif).
 *  - 401/403 : auth flows (login, refresh)
 *  - 402 : crédits IA épuisés (Lovable AI Gateway), géré par toast métier côté appelant
 *  - 404 : ressource introuvable (souvent géré par UI)
 *  - 406 : PostgREST `.single()`/`.maybeSingle()` quand 0 ligne (comportement normal)
 *  - 409 : conflits métier (ex: doublons)
 *  - 416 : range non satisfaisable (pagination)
 *  - 422 : validation côté serveur
 *  - 429 : rate limit (IA ou API), géré par toast métier côté appelant
 */
const IGNORED_STATUSES = new Set([401, 403, 402, 404, 406, 409, 416, 422, 429]);

/**
 * Extensions d'assets statiques. Les échecs sur ces ressources n'ont pas
 * besoin d'alerter l'utilisateur (fallbacks UI, lazyWithRetry, polices système…).
 */
const ASSET_EXTENSION_RE =
  /\.(png|jpe?g|gif|webp|avif|svg|ico|bmp|tiff?|js|mjs|css|map|woff2?|ttf|otf|eot|mp3|mp4|webm|ogg|wav|m4a|pdf|zip|wasm)(\?.*)?(#.*)?$/i;

/**
 * Destinations Request indiquant un asset (Fetch spec `request.destination`).
 */
const ASSET_DESTINATIONS = new Set([
  "image", "script", "style", "font", "audio", "video", "track",
  "object", "embed", "manifest", "worker", "sharedworker", "serviceworker",
]);

const isAssetRequest = (url: string, input: RequestInfo | URL): boolean => {
  if (input instanceof Request && input.destination && ASSET_DESTINATIONS.has(input.destination)) {
    return true;
  }
  try {
    const u = new URL(url, typeof window !== "undefined" ? window.location.href : "http://x");
    if (ASSET_EXTENSION_RE.test(u.pathname)) return true;
  } catch {
    if (ASSET_EXTENSION_RE.test(url)) return true;
  }
  return false;
};

const isCriticalRoute = (pathname: string) =>
  CRITICAL_ROUTE_PATTERNS.some((re) => re.test(pathname));

const shouldIgnoreUrl = (url: string) =>
  IGNORED_URL_PATTERNS.some((re) => re.test(url));

/** Longueur max du corps de réponse journalisé. */
const MAX_BODY_CHARS = 500;

const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;

/**
 * Lit le corps d'une réponse d'erreur pour le diagnostic (PostgREST renvoie
 * message / details / hint / code). Lecture sur un CLONE uniquement : le flux
 * d'origine reste intact pour l'application. Jamais de corps de requête,
 * jamais d'en-tête, jamais de jeton. Les emails sont masqués.
 */
const readErrorBody = async (response: Response): Promise<string | null> => {
  try {
    const clone = response.clone();
    const raw = await clone.text();
    if (!raw) return null;
    return raw.slice(0, MAX_BODY_CHARS).replace(EMAIL_RE, "[email masqué]");
  } catch {
    return null;
  }
};

/**
 * Extrait les champs d'erreur PostgREST (code / message / details / hint) quand
 * le corps est du JSON. Silencieux si le corps n'est pas exploitable.
 */
const extractPgFields = (body: string | null): Record<string, string> => {
  if (!body) return {};
  try {
    const parsed = JSON.parse(body);
    if (!parsed || typeof parsed !== "object") return {};
    const out: Record<string, string> = {};
    const mask = (v: unknown) =>
      String(v).slice(0, MAX_BODY_CHARS).replace(EMAIL_RE, "[email masqué]");
    if (parsed.code) out.pg_code = mask(parsed.code);
    if (parsed.message) out.pg_message = mask(parsed.message);
    if (parsed.details) out.pg_details = mask(parsed.details);
    if (parsed.hint) out.pg_hint = mask(parsed.hint);
    return out;
  } catch {
    return {};
  }
};

/**
 * Erreurs métier levées volontairement par la base via RAISE EXCEPTION
 * (code P0001), que ce soit une fonction RPC ou un trigger sur une écriture
 * directe de table (ex: doublon de titre sur small_missions). PostgREST les
 * renvoie en 400, mais ce sont des refus fonctionnels attendus (doublon
 * d'alerte, quota de zones atteint, ville ou rayon invalide, annonce déjà
 * en ligne), déjà traités par un message clair côté appelant.
 * Aucun toast technique, aucun log admin.
 */
const isBusinessRpcRefusal = (
  url: string,
  status: number,
  pg: Record<string, string>,
): boolean =>
  status === 400 &&
  /\/rest\/v1\//.test(url) &&
  pg.pg_code === "P0001";

const NetworkErrorMonitor = () => {
  const location = useLocation();
  const pathnameRef = useRef(location.pathname);
  const lastAlertRef = useRef<{ key: string; ts: number } | null>(null);

  useEffect(() => {
    pathnameRef.current = location.pathname;
  }, [location.pathname]);

  useEffect(() => {
    if (typeof window === "undefined" || !window.fetch) return;
    // Évite double-patch en HMR
    if ((window as any).__networkMonitorInstalled) return;
    (window as any).__networkMonitorInstalled = true;

    const originalFetch = window.fetch.bind(window);

    window.fetch = async (...args: Parameters<typeof fetch>) => {
      const [input, init] = args;
      const url =
        typeof input === "string"
          ? input
          : input instanceof URL
          ? input.toString()
          : input.url;
      const method = (init?.method ?? (input instanceof Request ? input.method : "GET")).toUpperCase();

      let response: Response;
      try {
        response = await originalFetch(...args);
      } catch (err) {
        // Erreur réseau pure (offline, DNS…), déjà gérée par OfflineBanner
        throw err;
      }

      try {
        const path = pathnameRef.current;
        const status = response.status;

        // Lot REC2 : un refus de la base laisse une trace, sur toutes les
        // routes. Aucun toast : l'appelant affiche déjà son message.
        if ((status === 400 || status === 403) && /\/rest\/v1\//.test(url) && !shouldIgnoreUrl(url)) {
          void (async () => {
            try {
              const pg = extractPgFields(await readErrorBody(response));
              if (!isDatabaseRefusal(url, status, pg.pg_code)) return;
              const target = refusalTarget(url);
              const message = cleanRefusalMessage(pg.pg_message);
              void trackEvent("member_action_refused", {
                metadata: { target, method, route: path, message, ...(pg.pg_hint ? { hint: pg.pg_hint.slice(0, 60) } : {}) },
              });
              if (isGuardRefusal(pg.pg_message)) {
                reportError(
                  new Error(`Action refusée par un garde-fou : ${target} · ${message}`),
                  { source: "MemberActionRefused", route: path, method, target, status, ...pg },
                  { fingerprintKey: `refusal:${target}:${message}` },
                );
              }
            } catch {
              // Le suivi ne casse jamais la requête
            }
          })();
        }

        if (
          isCriticalRoute(path) &&
          !shouldIgnoreUrl(url) &&
          !isAssetRequest(url, input) &&
          !IGNORED_STATUSES.has(status) &&
          status >= 400 &&
          status < 600
        ) {
          // Dédoublonnage : même endpoint+statut dans les 5s = silence
          const dedupeKey = `${method}:${url}:${status}`;
          const now = Date.now();
          const last = lastAlertRef.current;
          if (!last || last.key !== dedupeKey || now - last.ts > 5000) {
            // Le corps est lu sur un clone avant toute alerte : il permet de
            // distinguer une panne technique d'un refus métier volontaire.
            void (async () => {
              const responseBody = await readErrorBody(response);
              const pgFields = extractPgFields(responseBody);

              if (isBusinessRpcRefusal(url, status, pgFields)) return;

              lastAlertRef.current = { key: dedupeKey, ts: now };

              // Action "Réessayer" :
              //  - GET idempotent, on rejoue silencieusement la même requête.
              //    Si elle réussit (2xx/3xx), on confirme. Sinon, on recharge.
              //  - Autres méthodes (POST/PUT/PATCH/DELETE), reload page direct
              //    pour éviter tout double-effet (paiement, message, etc.).
              const handleRetry = async () => {
                if (method === "GET") {
                  try {
                    const retryRes = await originalFetch(...args);
                    if (retryRes.ok) {
                      toast.success("Connexion rétablie", { duration: 3000 });
                      return;
                    }
                  } catch {
                    // ignore, fallback reload
                  }
                }
                window.location.reload();
              };

              // Lot ERR1 : aucune alerte sur un onglet en arrière-plan (le
              // dossier est tout de même enregistré).
              const pageVisible =
                typeof document === "undefined" || document.visibilityState !== "hidden";
              if (pageVisible) toast.error("Problème de connexion au service", {
                description: `Une requête a échoué (statut ${status}). Veuillez réessayer.`,
                duration: 8000,
                action: {
                  label: "Réessayer",
                  onClick: () => { void handleRetry(); },
                },
              });

              reportError(
                new Error(`Network non-2xx: ${status} ${method} ${url}`),
                {
                  source: "NetworkErrorMonitor",
                  route: path,
                  method,
                  url,
                  status,
                  ...(responseBody ? { response_body: responseBody } : {}),
                  ...pgFields,
                },
                { fingerprintKey: networkFingerprintKey(method, url, status) },
              );
            })();
          }
        }
      } catch {
        // Le monitoring ne doit jamais casser la requête réelle
      }

      return response;
    };

    return () => {
      window.fetch = originalFetch;
      (window as any).__networkMonitorInstalled = false;
    };
  }, []);

  return null;
};

export default NetworkErrorMonitor;
