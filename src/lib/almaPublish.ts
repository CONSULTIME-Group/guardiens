/**
 * Lot ALP1 (25/12/2026, maquette https://claude.ai/artifact/PLPoTw9GjGMVhcaBraw4Nu,
 * « go » de Jérémie) : Alma accompagne l'annonce jusqu'à la publication. Une
 * question à la fois (dates, puis photo), une relecture, et un seul retour le
 * jour choisi. Logique pure, sans écran.
 */
import type { DeparturePeriod } from "@/lib/ownerDeparture";
import type { PublishBlocker } from "@/lib/sitPublishRules";
import { calendarDate, daysBetween } from "@/lib/calendarDate";

export const ALMA_PUBLISH_FLAG = "alma_publie";

export type AlmaPublishStep = "dates" | "photo" | "relire" | "plus_tard" | "solution";
export type AlmaReturnAbout = "dates" | "photo";

const isDate = (id: string) => id.startsWith("date");
export const missesDates = (blocking: Pick<PublishBlocker, "id">[]) => blocking.some((b) => isDate(b.id));
export const missesPhoto = (blocking: Pick<PublishBlocker, "id">[]) => blocking.some((b) => b.id === "photo");

/** La prochaine question : les dates, puis la photo, puis la relecture. */
export function nextAlmaStep(blocking: Pick<PublishBlocker, "id">[]): "dates" | "photo" | "relire" {
  return missesDates(blocking) ? "dates" : missesPhoto(blocking) ? "photo" : "relire";
}

/** Brouillon repris : Alma prend la main quand il ne manque que des dates ou une photo, ou quand tout est prêt. */
export function almaResumes(blocking: Pick<PublishBlocker, "id">[]): boolean {
  return blocking.every((b) => isDate(b.id) || b.id === "photo");
}

export function almaStatus(step: AlmaPublishStep, blocking: Pick<PublishBlocker, "id">[]): string {
  if (step === "plus_tard" || step === "solution") return "Gardée dans vos brouillons";
  const left = Number(missesDates(blocking)) + Number(missesPhoto(blocking));
  if (left === 0) return blocking.length === 0 ? "Tout est prêt" : "Encore un détail";
  return left === 1 ? "Encore une chose" : "Encore deux choses";
}

export interface ReturnChoice { days: 1 | 3 | 7 | 14 | 30; label: string }
const RETURN_CHOICES: Record<AlmaReturnAbout, ReturnChoice[]> = {
  dates: [{ days: 3, label: "Dans quelques jours" }, { days: 14, label: "Dans deux semaines" }, { days: 30, label: "Dans un mois" }],
  photo: [{ days: 1, label: "Demain" }, { days: 3, label: "Dans quelques jours" }, { days: 7, label: "Dans une semaine" }],
};
/** Photo : un retour prévu après le départ n'aiderait plus, il n'est pas proposé. */
export function returnChoices(about: AlmaReturnAbout, startDate: string, todayParis: string): ReturnChoice[] {
  const until = about === "photo" && startDate ? daysBetween(todayParis, startDate) : null;
  const fit = RETURN_CHOICES[about].filter((c) => until === null || c.days < until);
  return fit.length > 0 ? fit : RETURN_CHOICES[about].slice(0, 1);
}

export const parisToday = (now = new Date()): string =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);

/** « vendredi 8 janvier », le jour de Paris où l'email part. */
export function returnDay(days: number, todayParis: string): string {
  const d = calendarDate(todayParis);
  d.setDate(d.getDate() + days);
  return new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long" }).format(d);
}

/* ------------------------------ Le calendrier ------------------------------ */

const iso = (y: number, m: number, d: number) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
export interface MonthRef { y: number; m: number }
export const monthOf = (day: string): MonthRef => ({ y: Number(day.slice(0, 4)), m: Number(day.slice(5, 7)) });
export const shiftMonth = ({ y, m }: MonthRef, by: number): MonthRef => {
  const n = y * 12 + (m - 1) + by;
  return { y: Math.floor(n / 12), m: (n % 12) + 1 };
};
/** Lot RCT1 : le mois où l'on part le plus, dans chaque saison (vacances scolaires des trois zones). */
const SEASON: Partial<Record<DeparturePeriod, { from: number; peak: number; to: number }>> = {
  hiver: { from: 1, peak: 2, to: 3 },
  printemps: { from: 4, peak: 4, to: 6 },
  ete: { from: 7, peak: 7, to: 9 },
};
/** Saison choisie sur l'accueil : le calendrier s'ouvre sur son mois, ou sur le mois en cours si elle est déjà bien entamée. */
export function openingMonth(period: DeparturePeriod, today: string): MonthRef {
  const now = monthOf(today);
  const s = SEASON[period];
  if (!s) return now;
  if (now.m > s.peak && now.m <= s.to) return now;
  return { y: now.m > s.to ? now.y + 1 : now.y, m: s.peak };
}
export const monthLabel = ({ y, m }: MonthRef): string => {
  const s = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" }).format(new Date(y, m - 1, 1));
  return s.charAt(0).toUpperCase() + s.slice(1);
};
/** Cases du mois, lundi d'abord. Les cases vides du début sont nulles. */
export function monthDays({ y, m }: MonthRef): Array<string | null> {
  const lead = (new Date(y, m - 1, 1).getDay() + 6) % 7;
  const count = new Date(y, m, 0).getDate();
  return [...Array<null>(lead).fill(null), ...Array.from({ length: count }, (_, i) => iso(y, m, i + 1))];
}
/** Premier toucher : départ. Second, plus tard : retour. Sinon on recommence. */
export function pickDay(day: string, start: string, end: string): { start: string; end: string } {
  return !start || end || day <= start ? { start: day, end: "" } : { start, end: day };
}
