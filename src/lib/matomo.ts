/**
 * Lot RGPD6 : page vue envoyée à Matomo (hébergé en Europe), sans cookie ni script tiers.
 * Partent : le chemin de la page sans paramètres ni identifiant, et le domaine
 * du site précédent. Jamais : compte, titre de page, campagne, taille d'écran.
 *
 * Ouvert le 29/12/2026 (Jérémie, 14 h 02), pour tous les visiteurs, connectés ou non.
 * Deux verrous : MATOMO_ENABLED (à couper si l'essai s'arrête sans abonnement), puis
 * l'entrée en vigueur de la version 10 de la politique de confidentialité.
 */
import { versionInForce } from "@/config/legalVersions";
import { isMeasureBlocked } from "@/lib/measureOptOut";

export const MATOMO_ENABLED = true;
const ENDPOINT = "https://guardiens.matomo.cloud/matomo.php";
const SITE_ID = "1";
const OPAQUE_ID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;

export function isMatomoInForce(today?: string): boolean {
  return Number(versionInForce("privacy", today).version) >= 10;
}

/** Adresse d'envoi. Fonction pure. */
export function buildMatomoHit(input: { pathname: string; origin: string; referrer?: string | null; rand: string }): string {
  const path = (input.pathname || "/").split(/[?#]/)[0].replace(OPAQUE_ID, "id");
  const params = new URLSearchParams({ idsite: SITE_ID, rec: "1", apiv: "1", cookie: "0", send_image: "0", rand: input.rand, url: `${input.origin}${path}`, action_name: path });
  try {
    const from = input.referrer ? new URL(input.referrer) : null;
    if (from && from.origin !== input.origin) params.set("urlref", `${from.origin}/`);
  } catch {
    /* provenance illisible : ignorée */
  }
  return `${ENDPOINT}?${params.toString()}`;
}

export function trackMatomoPageView(pathname: string, enabled: boolean = MATOMO_ENABLED): boolean {
  if (typeof window === "undefined" || !enabled) return false;
  if (!isMatomoInForce() || isMeasureBlocked()) return false;
  try {
    const url = buildMatomoHit({ pathname, origin: window.location.origin, referrer: document.referrer, rand: Math.random().toString(36).slice(2) });
    void fetch(url, { mode: "no-cors", credentials: "omit", referrerPolicy: "no-referrer", keepalive: true }).catch(() => undefined);
    return true;
  } catch {
    return false;
  }
}
