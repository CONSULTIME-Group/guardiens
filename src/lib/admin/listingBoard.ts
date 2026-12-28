/**
 * Lot ANN8 (22/12/2026, maquettes https://claude.ai/artifact/8XfcoWcmGh5oWjH4BDc5BT
 * validées par Jérémie) : la page Annonces range chaque annonce en ligne dans
 * un seul groupe : « À vous de jouer » (un geste utile reste possible), « En
 * attente d'une réponse » (geste fait, date de retour) ou « Suit son cours ».
 * Module pur, bâti sur admin_listings_follow (migration 0243) : un candidat
 * attend quand il a le dernier mot, une diffusion compte dès un gardien touché.
 */
import { calendarDate } from "@/lib/calendarDate";
import { FRENCH_COUNTRY_CODES } from "./memberList";
import { daysUntil } from "./listingUrgency";
import { ownerAbsentDays } from "./ownerAbsence";
import { TO_STAFF_AFTER_HOURS } from "./listingToStaff";

export type GestureKind = "owner_written" | "candidates_notified" | "broadcast_sent" | "shared";

export interface ListingFollow {
  waiting: number;
  oldestWaitingAt: string | null;
  newestWaitingAt: string | null;
  discussing: number;
  refused: number;
  toNotifyIds: string[];
  gestureKind: GestureKind | null;
  gestureAt: string | null;
  gestureCount: number;
  gestureNames: string[];
  returnAt: string | null;
}

export interface ListingReach {
  tiers: Array<{ km: number; count: number }>;
  national: number | null;
  /** Commune à situer : la diffusion est impossible. */
  noPlace?: boolean;
}

export interface BoardListing {
  start_date?: string | null;
  published_at?: string | null;
  country?: string | null;
  owner?: { first_name?: string | null; last_seen_at?: string | null } | null;
}

export type BoardGroup = "todo" | "waiting" | "moving";
export type BoardAction = "ask_dates" | "notify" | "write_owner" | "broadcast" | "share" | "locate" | "withdraw" | null;
export type ChipTone = "urgent" | "soon" | "calm";

export interface BoardLine {
  group: BoardGroup;
  chip: string;
  chipTone: ChipTone;
  detail: string;
  action: BoardAction;
  /** Nombre dit par le bouton : candidats à prévenir ou gardiens à toucher. */
  count: number | null;
  radiusKm: number | null;
  national: boolean;
  /** Garde commencée ou départ sous 3 jours : le bouton est plein. */
  strong: boolean;
  lastGesture: string;
  returnLabel: string | null;
  daysToStart: number | null;
}

/** Une diffusion vaut le coup à partir de 3 gardiens ; 5 suffisent pour s'arrêter à cette distance. */
export const REACH_MIN = 3;
export const REACH_ENOUGH = 5;
export const STRONG_DAYS = 3;
const SOON_DAYS = 14;
const WAITING_LONG_DAYS = 7;
const DAY = 86_400_000;
/** Un refus arrive dans la foulée de l'envoi ; au-delà, il concerne un autre email. */
const REFUSAL_WINDOW_MS = 30 * 60_000;
const MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

const s = (n: number) => (n > 1 ? "s" : "");
const days = (n: number) => `${n} jour${s(n)}`;
const since = (iso: string, now: Date) => Math.max(0, Math.floor((now.getTime() - Date.parse(iso)) / DAY));
const ago = (n: number) => (n === 0 ? "depuis aujourd'hui" : `depuis ${days(n)}`);
export const shortDay = (iso: string) =>
  new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "2-digit", timeZone: "Europe/Paris" }).format(new Date(iso));

/** « 24 déc. au 1er janv. » : une seule écriture des dates sur la page. */
export function datesLabel(start?: string | null, end?: string | null): string {
  const one = (d: string) => {
    const c = calendarDate(d);
    const m = new Intl.DateTimeFormat("fr-FR", { month: "short" }).format(c);
    return `${c.getDate() === 1 ? "1er" : c.getDate()} ${m}`;
  };
  if (!start && !end) return "Dates à choisir";
  if (!start || !end) return one((start ?? end) as string);
  return `${one(start)} au ${one(end)}`;
}

/** Distance conseillée : la première qui touche assez de monde, sinon la plus large si elle en touche quelques-uns. */
export function bestReach(r: ListingReach | undefined): { km: number; count: number; national: boolean } | null {
  if (!r) return null;
  const enough = r.tiers.find((t) => t.count >= REACH_ENOUGH);
  if (enough) return { ...enough, national: false };
  const widest = r.tiers[r.tiers.length - 1];
  if (widest && widest.count >= REACH_MIN) {
    const same = r.tiers.find((t) => t.count === widest.count) ?? widest;
    return { ...same, national: false };
  }
  if ((r.national ?? 0) >= REACH_MIN) return { km: 1000, count: r.national as number, national: true };
  return null;
}

export function gestureLabel(f: ListingFollow): string {
  if (!f.gestureKind || !f.gestureAt) return "Premier geste à faire";
  const on = `le ${shortDay(f.gestureAt)}`;
  switch (f.gestureKind) {
    case "owner_written": return `Écrit au propriétaire ${on}`;
    case "candidates_notified":
      return f.gestureNames.length === 1 ? `${f.gestureNames[0].trim()} : prévenu·e ${on}` : `${f.gestureCount} candidats prévenus ${on}`;
    case "broadcast_sent": return `Diffusée ${on} à ${f.gestureCount} gardien${s(f.gestureCount)}`;
    case "shared": return `Partagée ${on}`;
  }
}

export function chipOf(d: number | null, start: string | null | undefined): { chip: string; chipTone: ChipTone } {
  if (d === null) return { chip: "Dates à préciser", chipTone: "calm" };
  if (d < 0) {
    const c = calendarDate(start as string);
    return { chip: `Commencée le ${c.getDate() === 1 ? "1er" : c.getDate()} ${MONTHS[c.getMonth()]}`, chipTone: "urgent" };
  }
  const chip = d === 0 ? "Départ aujourd'hui" : d === 1 ? "Départ demain" : `Départ dans ${days(d)}`;
  return { chip, chipTone: d <= STRONG_DAYS ? "urgent" : d <= SOON_DAYS ? "soon" : "calm" };
}

export function boardLine(l: BoardListing, f: ListingFollow, reach?: ListingReach, opts: { datesGap?: string | null; now?: Date; mailRefusedAt?: string | null } = {}): BoardLine {
  const now = opts.now ?? new Date();
  const d = l.start_date ? daysUntil(l.start_date, now) : null;
  const started = d !== null && d < 0;
  const absent = ownerAbsentDays(l.owner?.last_seen_at, now.getTime()) !== null;
  const oldest = f.oldestWaitingAt ? since(f.oldestWaitingAt, now) : 0;
  const base = {
    ...chipOf(d, l.start_date), daysToStart: d, count: null as number | null, radiusKm: null as number | null, national: false,
    strong: d !== null && d <= STRONG_DAYS, lastGesture: gestureLabel(f), returnLabel: null as string | null,
  };

  const refused = f.refused > 0 ? `${f.refused} candidature${s(f.refused)} refusée${s(f.refused)} par le propriétaire` : "Aucune candidature";
  const waitingText = f.waiting === 1
    ? `1 candidat attend ${ago(oldest)}`
    : `${f.waiting} candidats attendent, le plus ancien ${ago(oldest)}`;
  const talking = f.discussing > 0 ? `En discussion avec ${f.discussing} gardien${s(f.discussing)}` : "";
  const detail = f.waiting > 0 ? [waitingText, talking && talking.toLowerCase()].filter(Boolean).join(", ") : talking || refused;

  // Geste fait : la ligne attend sa date de retour, sauf si un nouveau candidat attend depuis.
  const fresh = !!f.newestWaitingAt && !!f.gestureAt && f.newestWaitingAt > f.gestureAt && f.gestureKind !== "owner_written";
  // Lot ANN10 : un email refusé ne compte pas comme un geste fait, la ligne reste à traiter.
  const bounced = f.gestureKind === "owner_written" && !!f.gestureAt && !!opts.mailRefusedAt
    && Math.abs(Date.parse(opts.mailRefusedAt) - Date.parse(f.gestureAt)) < REFUSAL_WINDOW_MS;
  if (f.gestureAt && f.returnAt && Date.parse(f.returnAt) > now.getTime() && !fresh && !bounced) {
    return { ...base, group: "waiting", detail, action: null, returnLabel: `retour le ${shortDay(f.returnAt)}` };
  }

  const todo = (action: BoardAction, extra: Partial<BoardLine> = {}): BoardLine => ({ ...base, group: "todo", detail, action, ...extra });
  const moving = (text = detail): BoardLine => ({ ...base, group: "moving", detail: text, action: null });

  if (opts.datesGap) return todo("ask_dates", { detail: opts.datesGap });
  if (f.waiting > 0) {
    if (absent && f.toNotifyIds.length > 0) return todo("notify", { count: f.toNotifyIds.length });
    // Lot ANN9 : garde commencée, propriétaire absent plus de 14 jours, candidats prévenus.
    if (absent) return todo(started ? "withdraw" : "write_owner");
    return started || oldest > WAITING_LONG_DAYS || (d !== null && d <= SOON_DAYS) ? todo("write_owner") : moving();
  }
  if (f.discussing > 0) return started || (d !== null && d <= 2) ? todo("write_owner") : moving();
  if (started) return todo(absent ? "withdraw" : "write_owner");
  if (l.published_at && now.getTime() - Date.parse(l.published_at) < TO_STAFF_AFTER_HOURS * 3_600_000) {
    return moving("Publiée récemment, premières candidatures à venir");
  }
  if (reach?.noPlace || !FRENCH_COUNTRY_CODES.includes((l.country || "FR").toUpperCase())) {
    return todo("locate", { detail: `${refused} · lieu à situer pour diffuser` });
  }
  if (d === 0) return todo("write_owner");
  if (!reach) return todo("broadcast");
  const best = bestReach(reach);
  if (best) return todo("broadcast", { count: best.count, radiusKm: best.km, national: best.national });
  const left = reach.tiers[reach.tiers.length - 1]?.count ?? 0;
  return todo("share", { detail: `${refused} · ${left > 0 ? `${left} gardien${s(left)} encore à prévenir à 200 km` : "gardiens à 200 km déjà prévenus"}` });
}

/** Garde commencée d'abord, puis le départ le plus proche ; sans date, en dernier. */
export function compareBoard(a: BoardLine, b: BoardLine): number {
  return (a.daysToStart ?? 99_999) - (b.daysToStart ?? 99_999);
}

export function boardActionLabel(line: BoardLine, ownerFirst: string): string {
  switch (line.action) {
    case "ask_dates": return "Demander les bonnes dates";
    case "notify": return (line.count ?? 0) > 1 ? `Prévenir les ${line.count} candidats` : "Prévenir le candidat";
    case "write_owner": return ownerFirst ? `Écrire à ${ownerFirst}` : "Écrire au propriétaire";
    case "broadcast": return line.count ? `Diffuser à ${line.count} gardien${s(line.count)}` : "Diffuser l'annonce";
    case "share": return "Partager sur Facebook";
    case "locate": return "Situer l'annonce";
    case "withdraw": return "Retirer l'annonce";
    default: return "";
  }
}

/** Ligne d'admin_listings_follow. */
export function readFollow(r: any): ListingFollow {
  return {
    waiting: Number(r.waiting_count) || 0,
    oldestWaitingAt: r.oldest_waiting_at ?? null,
    newestWaitingAt: r.newest_waiting_at ?? null,
    discussing: Number(r.discussing_count) || 0,
    refused: Number(r.refused_count) || 0,
    toNotifyIds: r.to_notify_ids ?? [],
    gestureKind: r.gesture_kind ?? null,
    gestureAt: r.gesture_at ?? null,
    gestureCount: Number(r.gesture_count) || 0,
    gestureNames: (r.gesture_names ?? []).filter(Boolean),
    returnAt: r.return_at ?? null,
  };
}
