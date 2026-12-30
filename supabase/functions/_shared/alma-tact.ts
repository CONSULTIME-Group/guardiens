/**
 * Lot ALM8 (25/12/2026, demandes de Jérémie) : le prix et les moments délicats.
 *
 * 1. Alma ne parle du prix de Guardiens que si on le lui demande. Interrogée,
 *    elle dit la vérité : gratuit aujourd'hui, une contribution viendra (ALM10).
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

/**
 * Lot ALM10 (décision de Jérémie du 25/12/2026, 17 h) : Alma dit aussi la
 * suite. Une contribution viendra, parce que le site coûte cher ; aucune date
 * n'est fixée, probablement au second semestre 2027. Souscription volontaire :
 * CGS v3, article 8.
 */
export const PRICE_DIRECTIVE = [
  "PRIX, LA QUESTION EST POSÉE : réponds la vérité, simplement, en trois phrases au plus, puis arrête-toi.",
  "1. Aujourd'hui : « Guardiens est gratuit », mot pour mot, pour les propriétaires comme pour les gardiens, sans commission sur les gardes.",
  "2. La suite, que tu dis de toi-même dès qu'on te parle du prix du site : un jour, Jérémie et Elisa demanderont une contribution. Faire vivre et développer le site et la communauté coûte cher, et ils paient tout eux-mêmes aujourd'hui.",
  "3. Quand : aucune date n'est fixée, ce sera probablement au second semestre 2027. Tu gardes toujours « probablement » et « aucune date fixée » ensemble.",
  "Si on te demande combien : le montant n'est pas décidé, tu n'en donnes aucun. Si on s'inquiète d'être prélevé : personne ne paiera sans l'avoir choisi.",
  "Si la question porte seulement sur l'argent entre membres (être payé pour une garde, payer un coup de main) : tout s'échange en temps et en services, le gardien ne paie pas le logement et n'est pas payé. Tu t'en tiens à cela.",
  "Ton direct et chaleureux, sans excuse ni appel aux sentiments. Tu n'écris jamais « sans durée », « sans condition », « pour toujours », ni une date précise.",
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

/** Lot ALM17 : « je reçois trop d'emails » recevait un brouillon d'annonce à publier (question test du 30/12/2026). */
export const SETTING_DIRECTIVE = "LA PERSONNE DEMANDE UN RÉGLAGE : dis où il se trouve et ce qu'elle peut y choisir, en trois phrases au plus. Puis arrête-toi : aucun rappel de brouillon, d'annonce, de garde ni de profil.";

/** Lot ALM14b : « comment faire pour que tu ne me parles plus ? » recevait un brouillon d'annonce à publier (question test du 30/12/2026). */
export const QUIET_DIRECTIVE = "LA PERSONNE VEUT QUE TU TE FASSES DISCRÈTE : dis en deux phrases au plus que tu peux ne parler que lorsqu'elle vient te voir, et que ce choix se fait dans ses réglages, rubrique Alma. Puis arrête-toi : aucune proposition, aucun rappel de brouillon, de garde ni de profil, aucun regret.";
