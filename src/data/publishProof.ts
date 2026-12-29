/**
 * Lot DEP1 (29/12/2026) : ce qu'obtient une annonce de garde, relevé en base et
 * écrit ici avec sa date. Les candidatures ne sont pas lisibles par un visiteur,
 * le nombre n'est donc pas recalculé à l'affichage : à relire chaque trimestre.
 *
 * Relevé : gardes publiées depuis le 13/05/2026, comptes fondateurs écartés des
 * deux côtés (propriétaire et gardien). 90 sur 114 ont au moins une candidature.
 * Délai lisible sur 84 d'entre elles (les autres ont été republiées depuis) :
 * 45 l'ont reçue en moins de 24 heures, médiane 20,5 heures.
 */
export const PUBLISH_PROOF = {
  published: 114,
  withApplication: 90,
  measured: 84,
  withinOneDay: 45,
  readOn: "29 décembre 2026",
} as const;
