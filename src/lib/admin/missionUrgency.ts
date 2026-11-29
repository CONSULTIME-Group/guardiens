/**
 * Lot ENT-ADM1 (29/11/2026, maquette Claude Design « Admin Entraide et
 * Sorties : avant / après », « ok go » de Jérémie) : la page Entraide de
 * l'admin dit, pour chaque besoin ouvert, ce qu'il est, ce qui se passe en
 * une phrase et le geste utile. Module pur.
 *
 * Doctrine : un besoin qui parle d'animaux devient une garde quand quelqu'un
 * s'installe chez l'auteur (sit_mode at_home) ; l'animal confié chez l'aidant
 * (at_helper) ou des passages (visits) restent un coup de main.
 */
import { calendarDate } from "@/lib/calendarDate";
import { daysUntil } from "./listingUrgency";
import { ownerAbsentDays } from "./ownerAbsence";

export type MissionKind = "home_sit" | "helper_offer" | "pet_at_helper" | "pet_visits" | "help";

export const MISSION_KIND_LABEL: Record<MissionKind, string> = {
  home_sit: "C'est une garde",
  helper_offer: "Propose son aide",
  pet_at_helper: "Animal chez l'aidant",
  pet_visits: "Passages chez l'auteur",
  help: "Coup de main",
};

/** Une personne qui cherche des gardes ou propose ses services, publiée comme un besoin. */
const OFFER_RX =
  /\bje\s+(re)?cherche\s+des?\s+(opportunit\w*|gardes?|missions?)\b|\bje\s+propose\s+(mes\s+services|de\s+garder|mon\s+aide)\b|\bdisponible\s+pour\s+(garder|des\s+gardes)\b/i;

export interface MissionLike {
  status?: string | null;
  category?: string | null;
  sit_mode?: string | null;
  title?: string | null;
  description?: string | null;
  date_needed?: string | null;
  end_date?: string | null;
  created_at?: string | null;
}

export function missionKind(m: MissionLike): MissionKind {
  const text = `${m.title ?? ""} ${m.description ?? ""}`;
  if (OFFER_RX.test(text)) return "helper_offer";
  if (m.category === "animals") {
    if (m.sit_mode === "at_home") return "home_sit";
    if (m.sit_mode === "at_helper") return "pet_at_helper";
    if (m.sit_mode === "visits") return "pet_visits";
  }
  return "help";
}

export type MissionUrgencyKey = "past" | "started" | "soon" | "no_answer" | "answered";
export type MissionTone = "urgent" | "late" | "normal" | "good";

export interface MissionUrgency {
  key: MissionUrgencyKey;
  phrase: string;
  tone: MissionTone;
  /** Plus petit = plus urgent. */
  rank: number;
  daysToStart: number | null;
}

const MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const DAY = 86_400_000;
const frDay = (day: string) => {
  const d = calendarDate(day);
  return `${d.getDate() === 1 ? "1er" : d.getDate()} ${MONTHS[d.getMonth()]}`;
};
const plural = (n: number, one: string, many: string) => (n > 1 ? many : one);
const answersPart = (n: number | null) =>
  n === null ? "." : n === 0 ? ", aucune réponse." : `, ${n} ${plural(n, "réponse en attente", "réponses en attente")}.`;

/** Départ sous 7 jours : rouge ; de 8 à 14 jours : brun. */
export const MISSION_SOON_DAYS = 14;
export const MISSION_URGENT_DAYS = 7;

/**
 * Phrase et rang d'un besoin ouvert. responses null = réponses non lues
 * (la phrase n'en dit rien). Un besoin non ouvert n'a pas d'urgence.
 */
export function missionUrgency(m: MissionLike, responses: number | null, now: Date = new Date()): MissionUrgency | null {
  if (m.status !== "open") return null;
  const toStart = m.date_needed ? daysUntil(m.date_needed, now) : null;
  const toEnd = m.end_date ? daysUntil(m.end_date, now) : null;
  if (toEnd !== null && toEnd < 0) {
    return { key: "past", rank: 1, tone: "late", daysToStart: toStart, phrase: `Date de fin passée le ${frDay(m.end_date as string)}, besoin encore ouvert.` };
  }
  if (toStart !== null && toStart <= 0) {
    const head = toStart === 0 ? "Commence aujourd'hui" : `Commencé le ${frDay(m.date_needed as string)}`;
    return { key: "started", rank: 0, tone: "urgent", daysToStart: toStart, phrase: `${head}${answersPart(responses)}` };
  }
  if (toStart !== null && toStart <= MISSION_SOON_DAYS) {
    const head = toStart === 1 ? "Départ demain" : `Départ dans ${toStart} jours`;
    return { key: "soon", rank: 1, tone: toStart <= MISSION_URGENT_DAYS ? "urgent" : "late", daysToStart: toStart, phrase: `${head}${answersPart(responses)}` };
  }
  if (responses === 0) {
    const days = m.created_at ? Math.max(0, Math.floor((now.getTime() - Date.parse(m.created_at)) / DAY)) : 0;
    const when = toStart !== null ? `Départ dans ${toStart} jours, aucune réponse.` : `Aucune réponse en ${days} ${plural(days, "jour", "jours")}.`;
    return { key: "no_answer", rank: 2, tone: days > 2 ? "late" : "normal", daysToStart: toStart, phrase: when };
  }
  if (responses === null) {
    return { key: "answered", rank: 3, tone: "normal", daysToStart: toStart, phrase: toStart !== null ? `Départ dans ${toStart} jours.` : "Besoin ouvert." };
  }
  return { key: "answered", rank: 3, tone: "good", daysToStart: toStart, phrase: `${responses} ${plural(responses, "réponse", "réponses")}, à suivre par l'auteur.` };
}

export function compareMissionUrgency(a: MissionUrgency | null, b: MissionUrgency | null): number {
  if (!a || !b) return a ? -1 : b ? 1 : 0;
  if (a.rank !== b.rank) return a.rank - b.rank;
  return (a.daysToStart ?? 9999) - (b.daysToStart ?? 9999);
}

export type MissionGesture = "propose_sit" | "show_sits" | "notify_responders" | "broadcast" | "rebroadcast" | "write";

export const MISSION_GESTURE_LABEL: Record<Exclude<MissionGesture, "notify_responders" | "write">, string> = {
  propose_sit: "Proposer une annonce de garde",
  show_sits: "Lui montrer les gardes proches",
  broadcast: "Diffuser",
  rebroadcast: "Relancer la diffusion",
};

export interface GestureInput {
  kind: MissionKind;
  status?: string | null;
  responses: number | null;
  notified: number | null;
  /** Diffusion bloquée (proximityBlockReason). */
  blocked: boolean;
  authorLastSeenAt?: string | null;
}

/** Le geste conseillé, dans l'ordre de la doctrine. */
export function missionGesture(g: GestureInput, now: Date = new Date()): MissionGesture {
  if (g.status !== "open") return "write";
  if (g.kind === "helper_offer") return "show_sits";
  if (g.kind === "home_sit") return "propose_sit";
  const absent = ownerAbsentDays(g.authorLastSeenAt, now.getTime()) !== null;
  if (absent && (g.responses ?? 0) > 0) return "notify_responders";
  if (!g.blocked && g.notified === 0) return "broadcast";
  if (!g.blocked && g.responses === 0 && (g.notified ?? 0) > 0) return "rebroadcast";
  return "write";
}

/** Compteurs en tête de page (filtres). */
export const MISSION_COUNTERS = [
  { filter: "m_soon", label: "Commencés ou départ sous 14 jours" },
  { filter: "m_no_answer", label: "Aucune réponse" },
  { filter: "m_author_away", label: "Auteur absent depuis plus de 14 jours" },
  { filter: "m_to_orient", label: "À orienter : garde ou offre d'aide" },
] as const;
export type MissionCounter = typeof MISSION_COUNTERS[number]["filter"];

export function matchesMissionCounter(
  filter: MissionCounter,
  m: MissionLike,
  responses: number | null,
  authorLastSeenAt: string | null | undefined,
  now: Date = new Date(),
): boolean {
  if (m.status !== "open") return false;
  const u = missionUrgency(m, responses, now);
  switch (filter) {
    case "m_soon": return !!u && (u.key === "started" || u.key === "soon");
    case "m_no_answer": return responses === 0;
    case "m_author_away": return ownerAbsentDays(authorLastSeenAt, now.getTime()) !== null;
    case "m_to_orient": { const k = missionKind(m); return k === "home_sit" || k === "helper_offer"; }
  }
}
