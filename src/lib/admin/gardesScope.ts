/**
 * Lot GAR1 (30/11/2026, audit en ligne de /admin/sits-management du même jour,
 * « ok go tout » de Jérémie) : ce qu'est une garde pour la page admin Gardes.
 *
 * Une garde, c'est une annonce qui a eu un gardien accepté. Le statut seul ne
 * le dit pas : la tâche auto_archive_past_sits passe une garde terminée en
 * « archived » 30 jours après sa fin, et « cancelled » range aussi les annonces
 * retirées par leur propriétaire avant toute acceptation. Relevé du 30/11/2026 :
 * 14 gardes avec un gardien accepté, la page en montrait 7, plus 8 annonces
 * retirées sans gardien.
 *
 * Module pur : aucune lecture, aucune date implicite (now en paramètre).
 */
import { calendarDate, compareCalendarDates, daysFromToday, isPastDay } from "@/lib/calendarDate";
import { FRENCH_COUNTRY_CODES } from "@/lib/admin/memberList";

/** Statuts lus par la page : les gardes vivent dans ces cinq statuts. */
export const GARDE_READ_STATUSES = ["confirmed", "in_progress", "completed", "cancelled", "archived"] as const;

/** Statuts qui, dans l'historique, prouvent qu'un gardien a été accepté. */
export const CONFIRMED_TRAIL_STATUSES = ["confirmed", "in_progress", "completed"] as const;

export interface GardeSit {
  status?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  hidden_by?: string | null;
}

export interface GardeFacts {
  /** Un gardien accepté (admin_get_accepted_sitters). */
  hasSitter: boolean;
  /** L'historique passe par confirmée, en cours ou terminée. */
  wentConfirmed: boolean;
}

/** La ligne est une garde : confirmée, en cours, terminée, ou close après une acceptation. */
export function isGardeRow(sit: GardeSit, facts: GardeFacts): boolean {
  if (sit.status === "confirmed" || sit.status === "in_progress" || sit.status === "completed") return true;
  if (sit.status === "cancelled") {
    // Un masquage par l'équipe (hidden_by) n'est pas l'annulation d'une garde.
    if (sit.hidden_by) return false;
    return facts.hasSitter || facts.wentConfirmed;
  }
  if (sit.status === "archived") return facts.hasSitter || facts.wentConfirmed;
  return false;
}

export type GardePhase = "overdue" | "in_progress" | "upcoming" | "completed" | "cancelled";

/** Où en est la garde dans le temps, pour le tri, le filtre et la colonne « Déroulé ». */
export function gardePhase(sit: GardeSit, hasSitter: boolean, now: Date = new Date()): GardePhase {
  if (sit.status === "cancelled") return "cancelled";
  if (sit.status === "archived") return hasSitter ? "completed" : "cancelled";
  if (sit.status === "completed") return "completed";
  if (sit.end_date && isPastDay(sit.end_date, now)) return "overdue";
  if (!sit.start_date || (daysFromToday(sit.start_date, now) ?? 0) > 0) return "upcoming";
  return "in_progress";
}

export const PHASE_LABELS: Record<GardePhase, string> = {
  overdue: "Dates passées",
  in_progress: "En cours",
  upcoming: "À venir",
  completed: "Terminée",
  cancelled: "Annulée",
};

/** Valeurs du filtre de la page (liste écrite dans la page, verrou admin-sits-screens-status). */
export type GardeFilter = "all" | "confirmed" | "in_progress" | "completed" | "cancelled";

export function gardeFilterMatches(filter: string, phase: GardePhase): boolean {
  if (filter === "all") return true;
  if (filter === "confirmed") return phase === "upcoming";
  if (filter === "in_progress") return phase === "in_progress" || phase === "overdue";
  if (filter === "completed") return phase === "completed";
  if (filter === "cancelled") return phase === "cancelled";
  return true;
}

const PHASE_RANK: Record<GardePhase, number> = { overdue: 0, in_progress: 1, upcoming: 2, completed: 3, cancelled: 4 };

export interface SortableGarde extends GardeSit {
  phase: GardePhase;
  cancelled_at?: string | null;
  updated_at?: string | null;
}

/**
 * Ordre de lecture : dates passées encore ouvertes, en cours, à venir (la plus
 * proche d'abord), terminées (la plus récente d'abord), annulées en dernier.
 */
export function compareGardes(a: SortableGarde, b: SortableGarde): number {
  const r = PHASE_RANK[a.phase] - PHASE_RANK[b.phase];
  if (r !== 0) return r;
  if (a.phase === "upcoming") return compareCalendarDates(a.start_date, b.start_date);
  if (a.phase === "completed" || a.phase === "in_progress" || a.phase === "overdue") return -compareCalendarDates(a.end_date, b.end_date);
  const at = new Date(a.cancelled_at || a.updated_at || 0).getTime();
  const bt = new Date(b.cancelled_at || b.updated_at || 0).getTime();
  return bt - at;
}

/** France et outre-mer (Polynésie française, Réunion…) comptent en France. */
export function isFrenchCountry(code: string | null | undefined): boolean {
  return FRENCH_COUNTRY_CODES.includes((code || "FR").toUpperCase());
}

/** Relances automatiques d'avis (send-avis-j1, j5, j10, j20), jour de fin + N. */
export const REVIEW_FOLLOWUPS = [
  { day: 1, flag: "review_j1_sent" },
  { day: 5, flag: "review_j5_sent" },
  { day: 10, flag: "review_j10_sent" },
  { day: 20, flag: "review_j20_sent" },
] as const;

export interface ReviewState { owner: boolean; sitter: boolean }

const frDay = (d: Date) => d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });

function plusDays(day: string, n: number): Date {
  const d = calendarDate(day);
  d.setDate(d.getDate() + n);
  return d;
}

/**
 * Phrase « Avis » d'une garde. Avant la fin : le jour de la première demande.
 * Après : les relances faites et la prochaine, ou leur fin. Rien quand les deux
 * avis sont là.
 */
export function reviewFollowupLine(
  sit: GardeSit & Record<string, unknown>,
  phase: GardePhase,
  rev: ReviewState,
): string | null {
  if (phase === "cancelled" || !sit.end_date) return null;
  if (phase === "upcoming" || phase === "in_progress") return `Demande d'avis le ${frDay(plusDays(sit.end_date, 1))}`;
  if (rev.owner && rev.sitter) return null;
  const sent = REVIEW_FOLLOWUPS.filter((f) => sit[f.flag] === true).map((f) => `J+${f.day}`);
  const next = REVIEW_FOLLOWUPS.find((f) => sit[f.flag] !== true);
  const done = sent.length ? `Relances ${sent.join(", ")} envoyées.` : "";
  if (!next) return `${done} Relances automatiques terminées.`.trim();
  const day = frDay(plusDays(sit.end_date, next.day));
  return `${done} Prochaine relance J+${next.day}, le ${day}${day.endsWith(".") ? "" : "."}`.trim();
}

/** Les relances automatiques sont toutes parties et un avis manque : le geste revient à l'équipe. */
export function reviewNeedsTeam(sit: Record<string, unknown>, phase: GardePhase, rev: ReviewState): boolean {
  if (phase !== "completed" || (rev.owner && rev.sitter)) return false;
  return REVIEW_FOLLOWUPS.every((f) => sit[f.flag] === true);
}

/** Avis manquant 14 jours au moins après la fin, gardes archivées comprises. */
export function isReviewMissingAfter14Days(sit: GardeSit, phase: GardePhase, rev: ReviewState, now: Date = new Date()): boolean {
  if (phase !== "completed" || !sit.end_date) return false;
  if (rev.owner && rev.sitter) return false;
  return -(daysFromToday(sit.end_date, now) ?? 0) >= 14;
}
