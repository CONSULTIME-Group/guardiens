import type { LeashSeason, Outing } from "@/data/cityGuideOutings";

/** Lot GVIL14 : calculs des guides bâtis autour de sorties, sans affichage. */

const MONTH_DAYS = [31, 28.25, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

/** « AAAA-MM-JJ » en mois × 100 + jour. */
const dayKey = (iso: string) => Number(iso.slice(5, 7)) * 100 + Number(iso.slice(8, 10));

/** Part de l'année écoulée au début de ce jour, en pourcentage, mois de largeur égale comme les lettres de la frise. */
export function yearPercent(key: number): number {
  const month = Math.floor(key / 100);
  return ((month - 1 + ((key % 100) - 1) / MONTH_DAYS[month - 1]) / 12) * 100;
}

export function leashEverywhere(season: Pick<LeashSeason, "from" | "to">, iso: string): boolean {
  const key = dayKey(iso);
  return key >= season.from && key <= season.to;
}

/** Largeurs de la frise : sans laisse, laisse, sans laisse. */
export function seasonBands(season: Pick<LeashSeason, "from" | "to">): [number, number, number] {
  const start = yearPercent(season.from);
  const end = yearPercent(season.to) + 100 / 12 / MONTH_DAYS[Math.floor(season.to / 100) - 1];
  return [start, end - start, 100 - end];
}

export const todayPercent = (iso: string) => yearPercent(dayKey(iso));

export const outingAnchor = (rank: number) => `sortie-${rank}`;

export const outingRouteUrl = (o: Pick<Outing, "to">) =>
  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(o.to)}`;

/** « 04 50 23 36 95 » en lien d'appel. */
export const telHref = (phone: string) => `tel:+33${phone.replace(/\D/g, "").slice(1)}`;
