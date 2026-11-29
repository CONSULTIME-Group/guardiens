/**
 * Lot GR1 (29/11/2026, demande de Jérémie) : après la connexion, un pop-up
 * invite chaque membre, une seule fois par compte, à laisser un avis Google.
 *
 * Lot GR1b (29/11/2026) : texte et mise en page plus chaleureux (aquarelle,
 * étoiles, mot des fondateurs) ; un nouveau compte le voit à sa première
 * reconnexion, jamais lors de la visite de son inscription.
 *
 * Lot GR1c (29/11/2026) : un membre qui répond « Plus tard » (ou ferme le
 * pop-up) le revoit une seule fois, 15 jours plus tard.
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
  "Mais il a besoin de vous pour se faire connaître et faire grandir le réseau. Un simple avis Google nous aide beaucoup.";
export const GOOGLE_REVIEW_POPUP_CTA = "Laisser un avis Google";
export const GOOGLE_REVIEW_POPUP_LATER = "Plus tard";
export const GOOGLE_REVIEW_POPUP_THANKS = "Merci à vous";
export const GOOGLE_REVIEW_POPUP_SIGNATURE = "Jérémie et Elisa, fondateurs de Guardiens";

/** Délai après l'affichage de la page avant d'ouvrir le pop-up (ms). */
export const GOOGLE_REVIEW_POPUP_DELAY_MS = 4000;
/** Une connexion qui suit l'inscription d'au moins ce délai est une reconnexion. */
export const RECONNECT_GAP_MS = 30 * 60 * 1000;
/** Session restée ouverte depuis l'inscription : retour un autre jour. */
export const RETURN_VISIT_MS = 24 * 60 * 60 * 1000;

/** Pages où le pop-up ne s'ouvre jamais (tunnels, arrivée, messagerie, avis). */
const QUIET_ROUTE =
  /^\/(messages|settings|onboarding|arrivee|bienvenue|review|login|register|auth)(\/|$)|\/(create|edit)(\/|$)/;

export function isQuietRouteForGoogleReview(pathname: string): boolean {
  return QUIET_ROUTE.test(pathname);
}

/**
 * Le membre revient : il s'est reconnecté après son inscription, ou son
 * compte a plus d'un jour (session restée ouverte). La visite de
 * l'inscription n'est jamais concernée.
 */
export function isReturningMember(
  account: { createdAt?: string | null; lastSignInAt?: string | null } | null | undefined,
  now: Date = new Date(),
): boolean {
  const created = account?.createdAt ? Date.parse(account.createdAt) : NaN;
  if (Number.isNaN(created)) return false;
  if (now.getTime() - created >= RETURN_VISIT_MS) return true;
  const lastSignIn = account?.lastSignInAt ? Date.parse(account.lastSignInAt) : NaN;
  return !Number.isNaN(lastSignIn) && lastSignIn - created >= RECONNECT_GAP_MS;
}

/** « Plus tard » : le pop-up revient une seule fois après ce délai. */
export const LATER_REMINDER_MS = 15 * 24 * 60 * 60 * 1000;

/**
 * Rappel dû : le membre a répondu « Plus tard » il y a au moins 15 jours, et
 * le pop-up ne lui a pas été remontré depuis (dernier affichage antérieur à
 * sa réponse). Au rappel, seul shown_at avance ; un second « Plus tard »
 * laisse acted_at inchangé, donc shown_at reste postérieur et il n'y a pas
 * de troisième affichage.
 */
export function isLaterReminderDue(
  row: { action?: string | null; shown_at?: string | null; acted_at?: string | null } | null | undefined,
  now: Date = new Date(),
): boolean {
  if (!row || row.action !== "later" || !row.acted_at || !row.shown_at) return false;
  const acted = Date.parse(row.acted_at);
  const shown = Date.parse(row.shown_at);
  if (Number.isNaN(acted) || Number.isNaN(shown)) return false;
  return shown < acted && now.getTime() - acted >= LATER_REMINDER_MS;
}
