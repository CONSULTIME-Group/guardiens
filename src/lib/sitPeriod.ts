/**
 * Période d'une garde pour un visiteur non connecté (lot RGPD1, 08/12/2026).
 *
 * Les dates exactes d'une annonce ouverte sont réservées aux membres
 * connectés : publiées et indexées, elles signalaient une maison vide à des
 * dates connues. Le visiteur voit la période (« fin décembre 2026 ») et une
 * durée arrondie (« environ 2 semaines »).
 *
 * Même découpage que get_public_sit (migration 0200) : jours 1 à 10 « début »,
 * 11 à 20 « mi- », 21 et plus « fin ».
 */
const MONTHS = [
  "janvier", "février", "mars", "avril", "mai", "juin",
  "juillet", "août", "septembre", "octobre", "novembre", "décembre",
];

function ymd(value: string | null | undefined): { y: number; m: number; d: number } | null {
  if (!value) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  return m ? { y: +m[1], m: +m[2], d: +m[3] } : null;
}

/** « fin décembre 2026 », à partir de la date de début. */
export function periodFromStart(start: string | null | undefined): string | null {
  const s = ymd(start);
  if (!s) return null;
  const part = s.d <= 10 ? "début " : s.d <= 20 ? "mi-" : "fin ";
  return `${part}${MONTHS[s.m - 1]} ${s.y}`;
}

/** Durée arrondie, sans jamais permettre de retrouver les dates exactes. */
export function roughDuration(days: number | null | undefined): string | null {
  if (!days || days < 1) return null;
  if (days <= 3) return "quelques jours";
  if (days <= 10) return "environ une semaine";
  if (days <= 24) return `environ ${Math.round(days / 7)} semaines`;
  if (days <= 45) return "environ un mois";
  return `environ ${Math.round(days / 30)} mois`;
}

/** « Fin décembre 2026 · environ 2 semaines ». */
export function publicPeriodLabel(period: string | null | undefined, days: number | null | undefined): string | null {
  if (!period) return null;
  const head = period.charAt(0).toUpperCase() + period.slice(1);
  const dur = roughDuration(days);
  return dur ? `${head} · ${dur}` : head;
}

/** Nombre de jours inclusifs entre deux dates « AAAA-MM-JJ ». */
export function inclusiveDays(start: string | null | undefined, end: string | null | undefined): number | null {
  const s = ymd(start);
  const e = ymd(end);
  if (!s || !e) return null;
  const a = Date.UTC(s.y, s.m - 1, s.d);
  const b = Date.UTC(e.y, e.m - 1, e.d);
  return Math.round((b - a) / 86400000) + 1;
}

/** Libellé visiteur à partir des dates, pour les listes lues côté client. */
export function visitorPeriodFromDates(start: string | null | undefined, end: string | null | undefined): string | null {
  return publicPeriodLabel(periodFromStart(start), inclusiveDays(start, end));
}
