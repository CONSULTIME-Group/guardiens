/**
 * Lot ENQ1c (22/12/2026) : quand et où l'enquête s'ouvre. À part des textes
 * (memberSurvey.ts) : AppLayout et le point de montage lisent ces règles seules.
 */
/** Clôture : le 10 janvier 2027 inclus, heure de Paris (même borne en base). */
export const SURVEY_CLOSES_AT = Date.parse("2027-01-10T23:00:00Z");
/** « Plus tard » : l'enquête revient à la prochaine connexion (clé de session). */
export const SURVEY_LATER_KEY = "guardiens_enquete_plus_tard";

export function surveyIsOpen(now: number = Date.now()): boolean {
  return now < SURVEY_CLOSES_AT;
}

/**
 * Lot ENQ1c (demande de Jérémie du 22/12/2026 : « sur tous les espaces si t'es
 * connecté ») : l'enquête s'ouvre sur toutes les pages d'un membre connecté,
 * sauf là où il est en train d'écrire, de publier, de répondre ou d'entrer.
 */
const SURVEY_QUIET = [
  // Conversation, appel, avis, réponse à une candidature ou à une proposition.
  /^\/(messages|messagerie|appel|review|candidatures|candidature|propositions)(\/|$)/,
  // Entrée sur le site, liens d'email et désinscription.
  /^\/(login|register|inscription|connexion|se-connecter|auth|forgot-password|mot-de-passe-oublie|reset-password|onboarding|arrivee|bienvenue|acces|go|unsubscribe|email-preferences|preferences-email|annonce-noel|ma-periode|brouillon|envies)(\/|$)/,
  // Formulaires de publication et d'écriture.
  /^\/(publier|ma-ligne|house-guide)(\/|$)/,
  /\/(create|edit|raconter|creer|nouveau|nouvelle|proposer|partager|publier|modifier)(\/|$)/,
  // Administration et pages d'essai.
  /^\/(admin|dev|test|test-accord|planche-badges)(\/|$)/,
];
/** Lien qui ouvre déjà une candidature, une invitation ou une visite guidée. */
const SURVEY_QUIET_PARAMS = ["postuler", "invitation", "visite", "tour"];

export function surveyRoute(pathname: string, search = ""): boolean {
  if (SURVEY_QUIET.some((r) => r.test(pathname))) return false;
  const params = new URLSearchParams(search);
  return !SURVEY_QUIET_PARAMS.some((p) => params.has(p));
}

/** Enquête déjà terminée : plus aucune lecture en base dans cet onglet. */
export const SURVEY_DONE_KEY = "guardiens_enquete_terminee";

function readFlag(key: string): boolean {
  try { return window.sessionStorage.getItem(key) === "1"; } catch { return false; }
}
export function writeSurveyFlag(key: string): void {
  try { window.sessionStorage.setItem(key, "1"); } catch { /* stockage fermé : la fenêtre se referme quand même */ }
}
/** Rangée (« Plus tard », croix, fin) ou terminée : elle reste fermée pour cette connexion. */
export function surveySettled(): boolean {
  return readFlag(SURVEY_LATER_KEY) || readFlag(SURVEY_DONE_KEY);
}

/**
 * L'invitation Google passe après l'enquête, qui se termine par une demande
 * d'avis Trustpilot : elle attend sur les pages calmes de l'enquête et pendant la
 * connexion où le membre vient de la ranger.
 */
export function surveyHoldsGoogle(pathname: string, search = ""): boolean {
  if (!surveyIsOpen() || readFlag(SURVEY_DONE_KEY)) return false;
  return readFlag(SURVEY_LATER_KEY) || !surveyRoute(pathname, search);
}
