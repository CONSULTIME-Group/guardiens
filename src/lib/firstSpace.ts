/**
 * Lot TDB1 (26/12/2026) : côté ouvert à l'arrivée d'un compte « les deux ».
 *
 * Constat : le compte s'ouvrait toujours côté propriétaire. 7 des 12 membres
 * actifs qui ne font que postuler ont vu « Commencer mon annonce », dont une
 * gardienne qui avait une garde confirmée. La règle du 08/11 (pickFirstStory,
 * le plus pressé d'abord) n'était branchée nulle part.
 *
 * Mêmes rangs que le récit : candidature à lire, garde en cours, garde sous
 * 45 jours, choix à faire, réponse attendue, annonce en ligne, brouillon. Sans
 * rien de pressé : ce que la personne a déjà fait, puis son choix d'inscription.
 */
import { isAwaitingDecision } from "@/lib/applicationsAwaiting";
import { CONFIRMED_URGENT_DAYS } from "@/lib/dashboardStory";
import { daysBetween } from "@/lib/calendarDate";

export type Space = "owner" | "sitter";

interface SitRow { id: string; status: string; start_date?: string | null; end_date?: string | null; cancellation_reason?: string | null }
interface SentRow { status: string; sit?: { status?: string | null; start_date?: string | null; end_date?: string | null } | null }
interface ReceivedRow { sit_id: string; status: string }

export interface FirstSpaceInput {
  today: string;
  sits: SitRow[];
  sent: SentRow[];
  received: ReceivedRow[];
  intent?: string | null;
  fallback: Space;
}

const NONE = 99;
const live = (end: string | null | undefined, today: string) => !end || end.slice(0, 10) >= today;

/** Rang d'une garde confirmée : en cours, bientôt, plus tard. */
function confirmedRank(start: string | null | undefined, today: string): number {
  if (!start) return 7;
  const n = daysBetween(today, start.slice(0, 10));
  if (n === null) return 7;
  return n <= 0 ? 2 : n <= CONFIRMED_URGENT_DAYS ? 3 : 7;
}

export function ownerRank(i: FirstSpaceInput): number {
  const open = new Set(i.sits.filter((s) => s.status === "published" && live(s.end_date, i.today)).map((s) => s.id));
  const waiting = i.received.filter((a) => open.has(a.sit_id) && isAwaitingDecision(a.status));
  const ranks = [NONE];
  if (waiting.some((a) => a.status === "pending")) ranks.push(1);
  else if (waiting.length > 0) ranks.push(4);
  for (const s of i.sits) if (s.status === "confirmed" && live(s.end_date, i.today)) ranks.push(confirmedRank(s.start_date, i.today));
  if (open.size > 0) ranks.push(8);
  if (i.sits.some((s) => s.status === "draft" && s.cancellation_reason !== "archived" && live(s.end_date, i.today))) ranks.push(9);
  return Math.min(...ranks);
}

export function sitterRank(i: FirstSpaceInput): number {
  const ranks = [NONE];
  for (const a of i.sent) {
    if (!live(a.sit?.end_date, i.today)) continue;
    if (a.status === "accepted" && a.sit?.status === "confirmed") ranks.push(confirmedRank(a.sit.start_date, i.today));
    else if (isAwaitingDecision(a.status) && a.sit?.status === "published") ranks.push(5);
  }
  return Math.min(...ranks);
}

export function pickFirstSpace(i: FirstSpaceInput): Space {
  const o = ownerRank(i);
  const s = sitterRank(i);
  if (o !== s) return s < o ? "sitter" : "owner";
  if (o !== NONE) return "owner";
  const published = i.sits.some((x) => x.status !== "draft");
  if (i.sent.length > 0 && !published) return "sitter";
  if (published && i.sent.length === 0) return "owner";
  if (i.intent === "sitter") return "sitter";
  if (i.intent === "owner") return "owner";
  return i.fallback;
}
