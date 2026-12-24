/**
 * Lot DRAFT3 (08/12/2026) : ce que la carte « Annonce en brouillon » de la vue
 * d'ensemble dit avant tout clic.
 *
 * Même politique que le serveur (draftReminderStageDecision de
 * supabase/functions/_shared/draft-reminder-policy.ts) : la carte annonce les
 * relances déjà parties, la dernière visite du propriétaire, et ne propose
 * « Relancer » que lorsqu'une relance peut encore partir. Sinon, le geste utile
 * est un message personnel (« Écrire à {prénom} »).
 *
 * Relevé du 08/12/2026 : 26 brouillons signalés, 24 avec une ou deux relances
 * déjà parties ; le bouton « Relancer » répondait « aucun envoi » après 10 s
 * (Aurélia, Lyon : relance du 23/09, dernière visite le 01/10).
 */
import {
  draftReminderStageDecision,
  DRAFT_REMINDER_SKIP_LABELS,
  type DraftReminderLog,
} from "../../../supabase/functions/_shared/draft-reminder-policy";

export const RESUME_LINK_LABEL = "Reprendre mon annonce";
export const draftResumeLink = (sitId: string) => `https://guardiens.fr/sits/create?resume=${encodeURIComponent(sitId)}`;

export type StaleDraftGesture = "relaunch" | "write" | "close";

export interface StaleDraftState {
  gesture: StaleDraftGesture;
  /** Phrases affichées sur la carte, dans l'ordre. */
  lines: string[];
}

const MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

/** « 1er octobre », « 23 septembre » ; l'année seulement quand elle diffère de celle de now. */
export function frenchDay(iso: string, now = Date.now()): string {
  const d = new Date(iso.length === 10 ? `${iso}T12:00:00Z` : iso);
  if (Number.isNaN(d.getTime())) return "";
  const parts = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", day: "numeric", month: "numeric", year: "numeric" })
    .formatToParts(d);
  const day = Number(parts.find((p) => p.type === "day")?.value);
  const month = Number(parts.find((p) => p.type === "month")?.value);
  const year = Number(parts.find((p) => p.type === "year")?.value);
  const nowYear = Number(new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", year: "numeric" }).format(new Date(now)));
  return `${day === 1 ? "1er" : day} ${MONTHS[month - 1]}${year !== nowYear ? ` ${year}` : ""}`;
}

function parisToday(now: number): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(new Date(now));
}

export function staleDraftState(input: {
  logs: DraftReminderLog[];
  lastSeen: string | null;
  startDate: string | null;
  ownerName?: string | null;
  now?: number;
}): StaleDraftState {
  const now = input.now ?? Date.now();
  const lines: string[] = [];

  if (input.startDate && input.startDate < parisToday(now)) {
    return { gesture: "close", lines: [`Date de début passée (${frenchDay(input.startDate, now)}) : ce brouillon peut être classé.`] };
  }

  const sent = input.logs
    .filter((l) => l.status === "sent")
    .map((l) => l.created_at)
    .sort();
  if (sent.length === 1) lines.push(`Relance automatique partie le ${frenchDay(sent[0], now)}.`);
  if (sent.length >= 2) lines.push(`${sent.length} relances automatiques parties : ${sent.map((s) => frenchDay(s, now)).join(" et ")}.`);
  const name = input.ownerName?.trim();
  if (input.lastSeen) lines.push(`Dernière visite${name ? ` de ${name}` : ""} : ${frenchDay(input.lastSeen, now)}.`);

  const decision = draftReminderStageDecision(input.logs, input.lastSeen, now, { startDate: input.startDate });
  if (decision.stage !== null) {
    lines.push(decision.stage === 2 ? "Une seconde relance automatique peut partir." : "Une relance automatique peut partir.");
    return { gesture: "relaunch", lines };
  }
  if (decision.reason === "send_in_progress") {
    lines.push("Une relance est en file d'envoi.");
    return { gesture: "close", lines };
  }
  lines.push(`Relance automatique fermée : ${DRAFT_REMINDER_SKIP_LABELS[decision.reason].toLowerCase()}. Un message personnel prend le relais.`);
  return { gesture: "write", lines };
}
