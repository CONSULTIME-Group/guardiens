/**
 * Lot GR1 (29/11/2026, demande de Jérémie) : après la connexion, un pop-up
 * invite chaque membre, une seule fois par compte, à laisser un avis Google.
 *
 * Règle Google : l'invitation va à tous les membres, sans tri par
 * satisfaction (un tri serait de la sélection d'avis). Le suivi « déjà vu »
 * est en base (table google_review_prompts), donc valable sur tous les
 * appareils du membre.
 */
import { GOOGLE_REVIEW_URL } from "@/lib/constants";

export { GOOGLE_REVIEW_URL };

export const GOOGLE_REVIEW_POPUP_TITLE = "Guardiens est gratuit";
export const GOOGLE_REVIEW_POPUP_BODY =
  "Un mot de votre part sur Google nous aide à faire connaître Guardiens près de chez vous.";
export const GOOGLE_REVIEW_POPUP_CTA = "Laisser un avis Google";
export const GOOGLE_REVIEW_POPUP_LATER = "Plus tard";

/** Ancienneté minimale du compte avant la première invitation (jours). */
export const GOOGLE_REVIEW_POPUP_MIN_ACCOUNT_DAYS = 2;
/** Délai après l'affichage de la page avant d'ouvrir le pop-up (ms). */
export const GOOGLE_REVIEW_POPUP_DELAY_MS = 4000;

/** Pages où le pop-up ne s'ouvre jamais (tunnels, arrivée, messagerie, avis). */
const QUIET_ROUTE =
  /^\/(messages|settings|onboarding|arrivee|bienvenue|review|login|register|auth)(\/|$)|\/(create|edit)(\/|$)/;

export function isQuietRouteForGoogleReview(pathname: string): boolean {
  return QUIET_ROUTE.test(pathname);
}

/** Compte assez ancien pour que l'invitation ait du sens. */
export function isAccountOldEnough(createdAt: string | null | undefined, now: Date = new Date()): boolean {
  if (!createdAt) return false;
  const t = Date.parse(createdAt);
  if (Number.isNaN(t)) return false;
  return now.getTime() - t >= GOOGLE_REVIEW_POPUP_MIN_ACCOUNT_DAYS * 24 * 60 * 60 * 1000;
}
