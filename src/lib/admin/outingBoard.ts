/**
 * Lot SORT15 (22/12/2026, maquettes https://claude.ai/artifact/YBEVEuDFjA7XVG1ohHg1Ee
 * validées par Jérémie) : l'onglet Sorties range chaque sortie comme les besoins
 * d'entraide (ENT8). Une sortie vide se fait connaître avant le jour dit, et son
 * organisateur a un mot après. Module pur, bâti sur admin_outings_overview (0245).
 */
import { calendarDate } from "@/lib/calendarDate";
import { outingDateLabel } from "@/lib/outings";
import { daysUntil } from "./listingUrgency";
import { shortDay, type ChipTone } from "./listingBoard";
import { adminOutingState, organizerAway, type AdminOutingRow } from "./outingsAdmin";
import { properName } from "./gestures";

export type OutingGroup = "todo" | "waiting" | "moving" | "done";
export type OutingAction = "share" | "write" | "reports" | null;

export interface OutingLine {
  group: OutingGroup;
  chip: string;
  chipTone: ChipTone;
  detail: string;
  action: OutingAction;
  strong: boolean;
  lastGesture: string;
  returnLabel: string | null;
}

/** Sous ce délai, une sortie vide se fait connaître même si elle vient d'être publiée. */
export const SOON_DAYS = 3;
/** Une sortie laisse d'abord l'alerte faire son travail. */
export const FRESH_HOURS = 72;
/** Au-delà, un mot à l'organisateur arrive trop tard. */
export const AFTER_DAYS = 7;

const s = (n: number) => (n > 1 ? "s" : "");
const parisDay = (iso: string) => new Intl.DateTimeFormat("fr-CA", { timeZone: "Europe/Paris" }).format(new Date(iso));

export function outingGestureLabel(row: AdminOutingRow): string {
  if (!row.gesture_kind || !row.gesture_at) return "Premier geste à faire";
  return `${row.gesture_kind === "shared" ? "Partagée" : "Écrit à l'organisateur"} le ${shortDay(row.gesture_at)}`;
}

/** Ce qui s'est passé, en une ligne : inscrits, place libérée, alerte. */
export function outingDetail(row: AdminOutingRow): string {
  const name = properName(row.organizer_first_name || "") || "L'organisateur";
  const parts = [row.taken > 0 ? `${row.taken} inscrit${s(row.taken)}` : "Sans inscrit"];
  if (row.taken === 0 && row.last_left_name && row.last_left_at) {
    parts.push(`${properName(row.last_left_name)} a libéré sa place le ${shortDay(row.last_left_at)}${row.left_told ? "" : ` : ${name} attend encore de l'apprendre`}`);
  }
  if (row.alerts_sent > 0) parts.push(`${row.alerts_sent} personne${s(row.alerts_sent)} prévenue${s(row.alerts_sent)} par email`);
  return parts.join(". ");
}

export function outingLine(row: AdminOutingRow, now: Date = new Date()): OutingLine {
  const state = adminOutingState(row, now);
  const d = daysUntil(parisDay(row.starts_at), now);
  const chip = state === "hidden" ? "Masquée" : state === "cancelled" ? "Annulée"
    : state === "past" ? (d === 0 ? "Passée aujourd'hui" : `Passée il y a ${-d} jour${s(-d)}`)
      : d === 0 ? "Aujourd'hui" : d === 1 ? "Demain" : `Dans ${d} jours`;
  const upcoming = state === "open" || state === "full";
  const base = {
    chip,
    chipTone: (upcoming ? (d <= SOON_DAYS ? "urgent" : d <= 14 ? "soon" : "calm") : "calm") as ChipTone,
    detail: outingDetail(row),
    strong: upcoming && d <= SOON_DAYS,
    lastGesture: outingGestureLabel(row),
    returnLabel: null as string | null,
  };
  const line = (group: OutingGroup, action: OutingAction = null): OutingLine => ({ ...base, group, action });

  if (row.reports_open > 0) return { ...line("todo", "reports"), detail: `${row.reports_open} signalement${s(row.reports_open)} à lire. ${base.detail}` };
  if (state === "past") return row.taken === 0 && -d <= AFTER_DAYS && !row.gesture_kind ? line("todo", "write") : line("done");
  if (!upcoming) return line("done");
  if (row.gesture_at && row.return_at && Date.parse(row.return_at) > now.getTime()) {
    return { ...line("waiting"), returnLabel: `retour le ${shortDay(row.return_at)}` };
  }
  if (organizerAway(row, now)) return line("todo", "write");
  if (row.taken === 0 && (d <= SOON_DAYS || now.getTime() - Date.parse(row.created_at) > FRESH_HOURS * 3_600_000)) return line("todo", "share");
  return line("moving");
}

/** À venir par date, puis les passées de la plus récente à la plus ancienne. */
export function compareOutings(a: AdminOutingRow, b: AdminOutingRow, now: Date = new Date()): number {
  const ta = Date.parse(a.starts_at); const tb = Date.parse(b.starts_at); const n = now.getTime();
  if (ta > n !== tb > n) return ta > n ? -1 : 1;
  return ta > n ? ta - tb : tb - ta;
}

/** « dimanche 20 décembre » : le jour d'une sortie dans un message. */
export const outingDay = (iso: string) =>
  new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Paris" }).format(new Date(iso));
/** « 17 décembre ». */
export const dayInWords = (iso: string) => {
  const c = calendarDate(parisDay(iso));
  return new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long" }).format(c);
};

/** Texte prêt pour un groupe Facebook ; le lien se pose à la suite. */
export function outingAdminShareText(row: AdminOutingRow): string {
  const left = Math.max(0, row.capacity - row.reserved - row.taken);
  const title = row.title.trim().replace(/[\u2014\u2013]/g, ",").replace(/\s+/g, " ").replace(/[.\s]+$/, "");
  const who = properName(row.organizer_first_name || "") || "Un membre de Guardiens";
  const where = row.place_kind === "online" ? "en ligne" : row.city ? `à ${properName(row.city)}` : "";
  return `${outingDateLabel(row.starts_at)}${where ? `, ${where}` : ""} : ${who} propose «\u00a0${title}\u00a0».\n\n${left > 1 ? `Il reste ${left} places` : "Il reste une place"}, et l'inscription est gratuite. Envie d'y aller ? C'est ici :`;
}
export const outingAdminShareUrl = (row: Pick<AdminOutingRow, "slug">) =>
  `https://guardiens.fr/sorties/${row.slug}?via=proche&utm_source=facebook&utm_medium=share&utm_campaign=admin_outing_share`;
