/**
 * Lot ENT8 (22/12/2026, maquettes https://claude.ai/artifact/AVudsA9ThF7VAfGaNY1hKi
 * validées par Jérémie) : la page Entraide range chaque besoin vivant dans un
 * seul groupe, comme les Annonces (ANN8) : « À vous de jouer », « En attente
 * d'une réponse », « Suit son cours ». Une personne retenue reste suivie
 * jusqu'au jour dit. Module pur, bâti sur admin_missions_follow (migration 0244).
 */
import { dayMonth } from "./gestures";
import { daysUntil } from "./listingUrgency";
import { chipOf, datesLabel, shortDay, STRONG_DAYS, type ChipTone } from "./listingBoard";
import { missionKind, type MissionLike } from "./missionKind";
import { ownerAbsentDays } from "./ownerAbsence";

export type MissionGestureKind = "author_written" | "author_written_sit" | "helpers_notified" | "broadcast_sent" | "shared";

export interface MissionFollow {
  waiting: number;
  oldestWaitingAt: string | null;
  newestWaitingAt: string | null;
  waitingNames: string[];
  discussing: number;
  toNotifyIds: string[];
  keptId: string | null;
  keptName: string;
  keptAt: string | null;
  keptSeenAt: string | null;
  /** Qui a écrit en dernier entre l'auteur et la personne retenue. */
  lastWord: "author" | "helper" | null;
  lastWordAt: string | null;
  /** Début du silence de l'autre. */
  silentSince: string | null;
  responses: number;
  notified: number;
  helpersLeft: number;
  gestureKind: MissionGestureKind | null;
  gestureAt: string | null;
  gestureCount: number;
  gestureNames: string[];
  returnAt: string | null;
}

export interface BoardMission extends MissionLike {
  mission_type?: string | null;
  poster?: { first_name?: string | null; last_seen_at?: string | null } | null;
}

export type MissionGroup = "todo" | "waiting" | "moving";
export type MissionAction = "write_kept" | "write_author" | "notify" | "make_known" | "propose_sit" | "show_sits" | null;

export interface MissionLine {
  group: MissionGroup;
  chip: string;
  chipTone: ChipTone;
  detail: string;
  action: MissionAction;
  /** Départ sous 3 jours ou besoin commencé : le bouton est plein. */
  strong: boolean;
  lastGesture: string;
  returnLabel: string | null;
  daysToStart: number | null;
}

/** Un besoin qui vient d'être publié laisse d'abord répondre les personnes prévenues. */
export const FRESH_HOURS = 72;
/** Silence admis entre l'auteur et la personne retenue : 3 jours près du départ, 7 sinon. */
export const SILENCE_NEAR_DAYS = 3;
export const SILENCE_DAYS = 7;
const NEAR_DAYS = 7;
const DAY = 86_400_000;

const s = (n: number) => (n > 1 ? "s" : "");
const since = (iso: string, now: Date) => Math.max(0, Math.floor((now.getTime() - Date.parse(iso)) / DAY));
const ago = (n: number) => (n === 0 ? "depuis aujourd'hui" : `depuis ${n} jour${s(n)}`);

/** « d'Ingrid », « de Myriam », « de l'auteur ». */
export const de = (name: string) => (/^[aeiouyhàâäéèêëîïôöùûü]/i.test(name) ? `d'${name}` : `de ${name}`);

export const isLiveMission = (m: MissionLike) => m.status === "open" || m.status === "in_progress";
/** Offre dont la période est finie : elle se clôt dans la nuit et quitte les besoins en cours. */
export const isEndedOffer = (m: BoardMission, now = new Date()) =>
  m.mission_type === "offre" && !!m.end_date && daysUntil(m.end_date, now) < 0;

/** « 24 au 26 déc. », « avant le 31 déc. », vide sans date. */
export function missionDates(m: MissionLike): string {
  if (!m.date_needed && !m.end_date) return "";
  if (!m.date_needed) return `avant le ${datesLabel(null, m.end_date)}`;
  if (!m.end_date || m.end_date === m.date_needed) return datesLabel(m.date_needed, null);
  const start = datesLabel(m.date_needed, null);
  const end = datesLabel(m.end_date, null);
  return `${m.date_needed.slice(0, 7) === m.end_date.slice(0, 7) ? start.split(" ")[0] : start} au ${end}`;
}

/** « du 24 au 26 décembre », « le 24 décembre », « avant le 31 décembre » : dates d'un message. */
export function missionPeriod(m: MissionLike): string {
  if (!m.date_needed) return m.end_date ? `avant le ${dayMonth(m.end_date)}` : "";
  if (!m.end_date || m.end_date === m.date_needed) return `le ${dayMonth(m.date_needed)}`;
  const start = dayMonth(m.date_needed);
  return `du ${m.date_needed.slice(0, 7) === m.end_date.slice(0, 7) ? start.split(" ")[0] : start} au ${dayMonth(m.end_date)}`;
}

function chip(m: MissionLike, now: Date): { chip: string; chipTone: ChipTone; d: number | null } {
  if (m.date_needed) {
    const d = daysUntil(m.date_needed, now);
    const c = chipOf(d, m.date_needed);
    return { chip: d < 0 ? c.chip.replace("Commencée", "Commencé") : c.chip, chipTone: c.chipTone, d };
  }
  if (m.end_date) {
    const d = daysUntil(m.end_date, now);
    const text = d < 0 ? "Date passée" : d === 0 ? "Dernier jour" : `Plus que ${d} jour${s(d)}`;
    return { chip: text, chipTone: d <= STRONG_DAYS ? "urgent" : d <= 14 ? "soon" : "calm", d };
  }
  return { chip: "Sans date", chipTone: "calm", d: null };
}

export function missionGestureLabel(f: MissionFollow): string {
  if (!f.gestureKind || !f.gestureAt) return "Premier geste à faire";
  const on = `le ${shortDay(f.gestureAt)}`;
  switch (f.gestureKind) {
    case "author_written": return `Écrit à l'auteur ${on}`;
    case "author_written_sit": return `Écrit à l'auteur ${on}, pour sa garde aux mêmes dates`;
    case "helpers_notified":
      return f.gestureNames.length === 1 ? `${f.gestureNames[0].trim()} : prévenu·e ${on}` : `${f.gestureCount} personnes prévenues ${on}`;
    case "broadcast_sent": return `Envoyé ${on} à ${f.gestureCount} personne${s(f.gestureCount)}`;
    case "shared": return `Partagé ${on}`;
  }
}

export function missionLine(m: BoardMission, f: MissionFollow, author: string, now: Date = new Date()): MissionLine {
  const c = chip(m, now);
  const started = !!m.date_needed && (c.d as number) < 0;
  const absent = ownerAbsentDays(m.poster?.last_seen_at, now.getTime()) !== null;
  const who = author || "l'auteur";
  const base = {
    chip: c.chip, chipTone: c.chipTone, daysToStart: c.d,
    strong: c.d !== null && c.d <= STRONG_DAYS, lastGesture: missionGestureLabel(f), returnLabel: null as string | null,
  };
  const oldest = f.oldestWaitingAt ? since(f.oldestWaitingAt, now) : 0;
  const told = f.notified > 0 ? ` · ${f.notified} personne${s(f.notified)} prévenue${s(f.notified)}` : "";
  const age = m.created_at ? since(m.created_at, now) : 0;

  const kept = `Aide retenue${f.keptName ? ` : ${f.keptName}` : ""}`;
  const silent = f.silentSince ? since(f.silentSince, now) : 0;
  const detail = m.status === "in_progress"
    ? f.lastWord ? `${kept}. Dernier message : ${f.lastWord === "author" ? who : f.keptName || "cette personne"}, le ${shortDay(f.lastWordAt as string)}` : kept
    : f.waiting === 1 ? `${f.waitingNames[0]?.trim() || "Une personne"} attend une réponse ${ago(oldest)}`
      : f.waiting > 1 ? `${f.waiting} personnes attendent une réponse, la première ${ago(oldest)}`
        : f.discussing > 0 ? `En discussion avec ${f.discussing} personne${s(f.discussing)}`
          : `Aucune réponse en ${age} jour${s(age)}${told}`;

  // Geste fait : la ligne attend sa date de retour, sauf si une nouvelle réponse attend depuis.
  // Pour une personne retenue, un nouveau message entre eux suffit.
  const news = m.status === "in_progress" ? f.lastWordAt : f.newestWaitingAt;
  const fresh = !!news && !!f.gestureAt && news > f.gestureAt;
  if (f.gestureAt && f.returnAt && Date.parse(f.returnAt) > now.getTime() && !fresh) {
    return { ...base, group: "waiting", detail, action: null, returnLabel: `retour le ${shortDay(f.returnAt)}` };
  }
  const todo = (action: MissionAction, text = detail): MissionLine => ({ ...base, group: "todo", detail: text, action });
  const moving = (text = detail): MissionLine => ({ ...base, group: "moving", detail: text, action: null });

  if (m.status === "in_progress") {
    if (started) return moving(`${kept}. Le coup de main a commencé`);
    const limit = c.d !== null && c.d <= NEAR_DAYS ? SILENCE_NEAR_DAYS : SILENCE_DAYS;
    if (!f.lastWord) return f.keptAt && since(f.keptAt, now) >= limit ? todo("write_kept", `${kept}. Aucun message échangé`) : moving();
    // Près du départ, le dernier message compte : une relance récente laisse le temps de répondre.
    if (since(f.lastWordAt as string, now) < limit) return moving();
    return todo("write_kept", f.lastWord === "author"
      ? `${kept}. Sa réponse au message ${de(who)} du ${shortDay(f.lastWordAt as string)} se fait attendre`
      : `${kept}, qui attend une réponse ${de(who)} ${ago(silent)}`);
  }
  if (m.mission_type === "offre") return moving("Offre d'aide en ligne");
  const kind = missionKind(m);
  if (kind === "helper_offer") return todo("show_sits", "Cette personne propose son aide");
  if (kind === "home_sit") return todo("propose_sit", "Quelqu'un s'installe chez l'auteur : c'est une garde");
  if (f.waiting > 0) {
    if (absent) return todo(f.toNotifyIds.length > 0 ? "notify" : "write_author");
    return started || oldest > SILENCE_DAYS || (c.d !== null && c.d <= NEAR_DAYS) ? todo("write_author") : moving();
  }
  if (f.discussing > 0) return started || (c.d !== null && c.d <= 2) ? todo("write_author") : moving();
  if (started) return todo("write_author");
  if (m.created_at && now.getTime() - Date.parse(m.created_at) < FRESH_HOURS * 3_600_000) {
    return moving(f.notified > 0 ? `Publié récemment${told}` : "Publié récemment, les premières réponses sont à venir");
  }
  return todo("make_known");
}

/** D'abord ce qui peut encore être sauvé (départ à venir), puis ce qui a commencé, puis le reste par date. */
export function compareMissionLines(a: MissionLine, b: MissionLine): number {
  const rank = (l: MissionLine) => (l.daysToStart === null ? 3 : l.daysToStart < 0 ? 1 : l.daysToStart <= STRONG_DAYS ? 0 : 2);
  return rank(a) - rank(b) || (a.daysToStart ?? 0) - (b.daysToStart ?? 0);
}

export function missionActionLabel(line: MissionLine, author: string, f: MissionFollow): string {
  switch (line.action) {
    case "write_kept":
    case "write_author": return author ? `Écrire à ${author}` : "Écrire à l'auteur";
    case "notify": return f.toNotifyIds.length > 1 ? `Prévenir ${f.toNotifyIds.length} personnes` : `Prévenir ${(f.waiting === 1 && f.waitingNames[0]?.trim()) || "la personne"}`;
    case "make_known": return "Faire connaître";
    case "propose_sit": return "Proposer une annonce de garde";
    case "show_sits": return "Lui montrer les gardes proches";
    default: return "";
  }
}

/** Texte prêt pour un groupe Facebook ; le lien se pose à la suite. */
export function shareText(o: { author: string; city: string; title: string; dates: string }): string {
  const t = o.title.trim().replace(/[\u2014\u2013]/g, ",").replace(/\s+/g, " ").replace(/[.\s]+$/, "");
  return `${o.city ? `À ${o.city}, ` : ""}${o.author || "un membre de Guardiens"} cherche un coup de main${o.dates ? ` (${o.dates})` : ""} : «\u00a0${t}\u00a0».\n\nSi vous êtes du coin et que l'idée vous plaît, sa demande est ici :`;
}

/** Ligne d'admin_missions_follow. */
export function readMissionFollow(r: any): MissionFollow {
  return {
    waiting: Number(r.waiting_count) || 0,
    oldestWaitingAt: r.oldest_waiting_at ?? null,
    newestWaitingAt: r.newest_waiting_at ?? null,
    waitingNames: (r.waiting_names ?? []).filter(Boolean),
    discussing: Number(r.discussing_count) || 0,
    toNotifyIds: r.to_notify_ids ?? [],
    keptId: r.kept_id ?? null,
    keptName: (r.kept_name ?? "").trim(),
    keptAt: r.kept_at ?? null,
    keptSeenAt: r.kept_seen_at ?? null,
    lastWord: r.last_word ?? null,
    lastWordAt: r.last_word_at ?? null,
    silentSince: r.silent_since ?? null,
    responses: Number(r.response_count) || 0,
    notified: Number(r.notified_count) || 0,
    helpersLeft: Number(r.helpers_left) || 0,
    gestureKind: r.gesture_kind ?? null,
    gestureAt: r.gesture_at ?? null,
    gestureCount: Number(r.gesture_count) || 0,
    gestureNames: (r.gesture_names ?? []).filter(Boolean),
    returnAt: r.return_at ?? null,
  };
}
