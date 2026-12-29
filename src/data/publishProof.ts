/**
 * Lot DEP4 (29/12/2026) : ce que la page département dit de Guardiens, relevé en
 * base et écrit ici avec sa date. À relire chaque trimestre.
 *
 * Équipe = rôle `admin`. `is_founder` désigne les premiers membres, de vraies
 * personnes, à compter comme les autres. Première candidature : 46 des 87 délais
 * lisibles tiennent en moins de 24 heures. Inscrits : 1 690 comptes créés du
 * 13/05 au 28/12, sur 32,9 semaines.
 */
export const PUBLISH_PROOF = {
  measured: 87,
  withinOneDay: 46,
  signupsPerWeek: 51,
  readOn: "29 décembre 2026",
} as const;
