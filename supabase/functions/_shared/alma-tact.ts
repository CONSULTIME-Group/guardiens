/**
 * Lot ALM8 (25/12/2026, demandes de Jérémie) : le prix et les moments délicats.
 *
 * 1. Alma ne parle du prix de Guardiens que si on le lui demande. Interrogée,
 *    elle dit la vérité : gratuit aujourd'hui, aucune promesse pour la suite.
 * 2. Sous une plainte, une panne ou un incident, elle s'occupe du problème et
 *    ne glisse aucune garde, sortie ni autre proposition.
 *
 * Module pur, testé par vitest (src/__tests__/alm8).
 */
import { foldText } from "./alma-site-knowledge.ts";
import { isAnimalEmergency, SITTER_SEARCH_WORDS, type AlmaAction, type NextActionResult } from "./alma-next-action.ts";

/* ------------------------------- Le prix ------------------------------- */

const PRICE_WORDS = /\b(gratuit\w*|payants?|payantes?|payer|paye[sz]?|paie\w*|paiements?|prix|tarifs?|tarification|cout|couts|coute\w*|couter\w*|abonnements?|abonner|commissions?|factur\w*|argent|euros?|premium|remuner\w*|debours\w*|frais|trop cher|c'est cher|modele economique|gagnez (votre|de l'argent)|vous financ\w*)\b|€/;

/** La question, ou la précédente quand celle-ci n'en est que la suite (« et plus tard ? »). */
export function asksAboutPrice(message: string, previous: string[] = []): boolean {
  if (PRICE_WORDS.test(foldText(message))) return true;
  const last = previous[previous.length - 1];
  return !!last && message.trim().length <= 60 && PRICE_WORDS.test(foldText(last));
}

export const PRICE_DIRECTIVE = [
  "PRIX, LA QUESTION EST POSÉE : réponds la vérité, en une ou deux phrases, puis arrête-toi.",
  "Les faits : « Guardiens est gratuit », mot pour mot, pour les propriétaires comme pour les gardiens. Aucune commission n'est prélevée sur les gardes. Entre membres, tout s'échange en temps et en services : le gardien ne paie pas le logement et n'est pas payé.",
  "Si on demande pourquoi : faire tourner le site a un coût (serveurs, emails, développements), que les fondateurs prennent à leur charge.",
  "Si on demande pour plus tard, pour toujours, ou jusqu'à quand : tu dis « Guardiens est gratuit aujourd'hui », et que tu ne peux rien promettre pour la suite.",
  "Tu n'écris jamais « sans durée », « sans condition », « pour toujours », ni qu'aucun changement n'est prévu. Tu ne donnes aucune date.",
].join("\n");

export const PRICE_SILENCE = "PRIX : personne ne te le demande. Tu ne dis rien du prix de Guardiens, ni qu'il est gratuit, ni qu'il n'y a rien à payer.";

const PROMISE = /,?\s*(?:et\s+)?(?:sans (?:aucune |limite de )?dur[ée]e(?: ni (?:aucune )?condition)?|sans (?:aucune )?condition(?: ni dur[ée]e)?|pour toujours|[àa] vie|d[ée]finitivement)(?![a-zà-ÿ])/gi;
const PRICE_TALK = /\bgratuit|\bsans frais\b|\brien (?:à )?(?:payer|d[ée]bourser)\b|\babsence de frais\b|\b(?:aucun|pas d['’e]) ?abonnement\b/i;
const OUTING_FEE = /\bsorties?\b|\bparticipation\b/i;

const sentences = (text: string): string[] => text.match(/[^.!?\n]+(?:[.!?]+|\n|$)\s*/g) ?? [text];

/**
 * Filet de sortie. Sans question sur le prix, la phrase qui en parle s'en va,
 * sauf si elle est toute la réponse. Avec la question, aucune promesse.
 */
export function tactfulPrice(text: string, asked: boolean): string {
  if (!text) return text;
  if (asked) return text.replace(PROMISE, "");
  const kept = sentences(text).filter((s) => !PRICE_TALK.test(s) || OUTING_FEE.test(s)).join("").replace(/\n{3,}/g, "\n\n").trim();
  return kept || text;
}

/* ------------------------- Les moments délicats ------------------------- */

const INCIDENT = /\bs'(?:est |etait |est encore )?(?:echapp|sauv|enfui)\w*|\bfugu\w*|\b(?:perdu|retrouve (?:pas|plus)) (?:le|la|un|une|son|sa|mon|ma|leur) (?:chien|chienne|chat|chatte|animal|lapin)\b|\b(?:chien|chienne|chat|chatte|animal|lapin|cheval)\b[^.?!]{0,30}\b(?:malade|blesse\w*|mort\w*|decede\w*|perdue?|disparue?|agressi\w*|a mordu|saigne)\b|\b(?:mort|deces|decede\w*|enterrement|hopital|cambriol\w*|incendie|inondation|fuite d'eau|degat\w*|arnaqu\w*|escroqu\w*|harcel\w*)\b/;

export function isIncident(message: string): boolean {
  return isAnimalEmergency(message) || INCIDENT.test(foldText(message));
}

/** Une plainte qui cherche quand même une garde garde ses propositions. */
export function isDelicateMoment(message: string, intent: { frustration: boolean; bugSuspected: boolean; churn: boolean }): boolean {
  if (isIncident(message)) return true;
  return (intent.frustration || intent.bugSuspected || intent.churn) && !SITTER_SEARCH_WORDS.test(foldText(message));
}

/** Propositions de circonstance : utiles un jour ordinaire, déplacées ici. */
const OFFERS = new Set([
  "annonce_proche", "annonce_lieu_demande", "candidature_sans_reponse", "rien_de_proche", "entraide_proche", "entraide_premiere",
  "projet_premier", "projet_proche", "question_sans_reponse", "international", "intention_garde", "profil_invisible",
]);
export const isOffer = (reason: string | null | undefined): boolean => OFFERS.has(reason ?? "");

/** Une proposition laisse sa place à la page utile, ou à rien sous un incident. */
export function withoutOffers(next: NextActionResult, instead: AlmaAction | null = null): NextActionResult {
  if (next.action && !isOffer(next.action.reason)) return { ...next, chips: [] };
  return { action: instead, chips: [], placement: instead ? "after" : "none" };
}

export const CONTACT_ACTION: AlmaAction = { label: "Écrire à Jérémie et Elisa", path: "/contact", reason: "page_contact" };
export const PRICE_ACTION: AlmaAction = { label: "Voir la page Tarifs", path: "/tarifs", reason: "page_tarifs" };

export const DELICATE_DIRECTIVE = "MOMENT DÉLICAT : la personne a un problème, une déception ou une peine. Occupe-toi de cela, et de rien d'autre. Ne propose aucune garde, sortie, coup de main, projet ni candidature, même en dernière phrase.";
