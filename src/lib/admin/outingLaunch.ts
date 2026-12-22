/**
 * Lot ENT-ADM1, volet Sorties (29/11/2026) : nom d'une ville et phrase juste sur
 * l'alerte sorties. Module pur.
 */

const SMALL = new Set(["de", "du", "des", "la", "le", "les", "sur", "en", "et", "aux", "au"]);
/** « saint-denis » devient « Saint-Denis », les petits mots restent en minuscules. */
export function cityDisplay(city: string): string {
  return city
    .trim()
    .toLowerCase()
    .split(/(\s+|-)/)
    .map((w, i) => (i > 0 && SMALL.has(w)) || /^(\s+|-)$/.test(w) ? w : w.charAt(0).toUpperCase() + w.slice(1))
    .join("");
}

/**
 * L'alerte sorties est allumée par défaut : elle part à chaque membre actif du
 * rayon, 15 km ou 30 km quand moins de 10 membres sont à portée (SORT15), sauf à ceux qui l'ont coupée. Un membre qui coupe tous ses emails la
 * coupe aussi (reprise ALR6 du 14/11/2026). Ces choix se respectent.
 */
export function outingAlertLine(stopped: number): string {
  if (stopped <= 0) return "L'alerte sorties part à tous les membres actifs du rayon d'une sortie.";
  return `L'alerte sorties part à tous les membres actifs du rayon d'une sortie, sauf ${stopped} ${stopped > 1 ? "membres qui l'ont coupée" : "membre qui l'a coupée"}.`;
}
