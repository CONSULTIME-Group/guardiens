/**
 * Lot ANN-7 (29/11/2026, maquette Claude Design « Admin Annonces : avant /
 * après », « ok parfait go » de Jérémie) : une annonce dont le titre nomme
 * un mois que ses dates ne couvrent pas (« 1 semaine en mars 2027 » publiée
 * du 6 au 19 décembre) se signale dans la page Annonces de l'admin, avant
 * toute diffusion. Module pur.
 */
import { calendarDate } from "@/lib/calendarDate";

const MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const FOLDED = MONTHS.map(fold);

/** Mois nommés dans un titre, dans l'ordre du calendrier (indices 0 à 11). */
export function monthsInTitle(title: string | null | undefined): number[] {
  if (!title) return [];
  const words = fold(title).split(/[^a-z]+/).filter(Boolean);
  return FOLDED.map((m, i) => (words.includes(m) ? i : -1)).filter((i) => i >= 0);
}

/** Mois couverts par les dates de la garde, début et fin compris (13 au plus). */
export function monthsCovered(start: string | null | undefined, end: string | null | undefined): number[] {
  if (!start) return [];
  const a = calendarDate(start);
  const b = end ? calendarDate(end) : a;
  const out: number[] = [];
  let y = a.getFullYear();
  let m = a.getMonth();
  for (let i = 0; i < 13; i++) {
    if (y > b.getFullYear() || (y === b.getFullYear() && m > b.getMonth())) break;
    if (!out.includes(m)) out.push(m);
    m += 1;
    if (m > 11) { m = 0; y += 1; }
  }
  return out;
}

export interface TitleDatesMismatch {
  /** « Titre en mars, dates en décembre » */
  label: string;
  titleMonth: string;
  datesMonth: string;
}

/**
 * Écart quand aucun mois du titre ne tombe dans les dates ; null sinon
 * (titre sans mois, dates absentes, accord).
 */
export function titleDatesMismatch(title: string | null | undefined, start: string | null | undefined, end: string | null | undefined): TitleDatesMismatch | null {
  const named = monthsInTitle(title);
  const covered = monthsCovered(start, end);
  if (!named.length || !covered.length) return null;
  if (named.some((m) => covered.includes(m))) return null;
  const titleMonth = MONTHS[named[0]];
  const datesMonth = MONTHS[covered[0]];
  return { label: `Titre en ${titleMonth}, dates en ${datesMonth}`, titleMonth, datesMonth };
}
