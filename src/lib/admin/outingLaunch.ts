/**
 * Lot ENT-ADM1, volet Sorties (29/11/2026) : écran de lancement quand aucune
 * sortie n'est publiée, et phrase juste sur l'alerte sorties. Module pur.
 */

/** Clé de regroupement d'une ville : sans accents, sans casse, espaces et tirets unifiés. */
export function cityKey(city: string): string {
  return city
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[-'’\s]+/g, " ")
    .trim();
}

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

export interface ActiveCity {
  city: string;
  members: number;
}

/** Les villes de profil qui comptent le plus de membres vus récemment. */
export function topActiveCities(rows: { city?: string | null }[], limit = 5): ActiveCity[] {
  const counts = new Map<string, { label: string; n: number }>();
  for (const r of rows) {
    const raw = r.city?.trim();
    if (!raw) continue;
    const k = cityKey(raw);
    if (!k) continue;
    const cur = counts.get(k);
    if (cur) cur.n += 1;
    else counts.set(k, { label: cityDisplay(raw), n: 1 });
  }
  return [...counts.values()]
    .sort((a, b) => b.n - a.n || a.label.localeCompare(b.label, "fr"))
    .slice(0, limit)
    .map((c) => ({ city: c.label, members: c.n }));
}

/** Fenêtre « vus ce mois-ci ». */
export const ACTIVE_CITY_WINDOW_DAYS = 30;

/**
 * L'alerte sorties est allumée par défaut : elle part à chaque membre actif du
 * rayon, sauf à ceux qui l'ont coupée. Un membre qui coupe tous ses emails la
 * coupe aussi (reprise ALR6 du 14/11/2026). Ces choix se respectent.
 */
export function outingAlertLine(stopped: number): string {
  if (stopped <= 0) return "L'alerte sorties part à tous les membres actifs du rayon d'une sortie.";
  return `L'alerte sorties part à tous les membres actifs du rayon d'une sortie, sauf ${stopped} ${stopped > 1 ? "membres qui l'ont coupée" : "membre qui l'a coupée"}.`;
}

/** Relevé daté qui explique le chiffre, gardé tant qu'il n'est pas relu en base. */
export const OUTING_ALERT_NOTE =
  "Relevé du 29/11/2026 : 116 membres l'ont coupée en se désinscrivant de tous les emails (reprise du 14/11), 1 membre l'a coupée elle-même. Leur choix reste tel quel.";
