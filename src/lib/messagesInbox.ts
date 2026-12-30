/**
 * Lots MSG1 et MSG3 (17/12/2026, audit claude/lots/audit-messagerie-16-decembre-2026.md).
 */

/** Pages de la messagerie : écran plein cadre, sans fil d'Ariane ni marge basse. */
export const MESSAGES_FULL_HEIGHT_RE = /^\/messages(\/|$)/;

export function isMessagesFullHeight(pathname: string): boolean {
  return MESSAGES_FULL_HEIGHT_RE.test(pathname);
}

/**
 * Lot MSG1 : amène le fil au dernier message en ne faisant défiler que lui.
 * scrollIntoView faisait défiler la page entière à l'ordinateur.
 */
export function scrollThreadToEnd(el: HTMLElement | null, behavior: ScrollBehavior = "auto"): void {
  if (!el) return;
  const top = el.scrollHeight;
  if (typeof el.scrollTo === "function") el.scrollTo({ top, behavior });
  else el.scrollTop = top;
}

/** Lot MSG3 : délai après le dernier message d'une garde terminée ou annulée. */
export const AUTO_ARCHIVE_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

export interface ArchiveInput {
  userId: string;
  archivedBy: string[];
  sitStatus: string | null | undefined;
  unreadCount: number;
  lastActivityAt: string | null | undefined;
}

/**
 * Une conversation est archivée quand le membre l'a archivée, ou quand sa
 * garde est terminée ou annulée depuis plus de AUTO_ARCHIVE_DAYS jours sans
 * message. Un message non lu la garde toujours dans la liste : la pastille
 * Messages le compte, la liste doit le montrer.
 */
export function isConversationArchived(input: ArchiveInput, now: number = Date.now()): boolean {
  if (input.unreadCount > 0) return false;
  if (input.archivedBy.includes(input.userId)) return true;
  if (input.sitStatus !== "completed" && input.sitStatus !== "cancelled") return false;
  const last = input.lastActivityAt ? Date.parse(input.lastActivityAt) : NaN;
  if (!Number.isFinite(last)) return true;
  return now - last > AUTO_ARCHIVE_DAYS * DAY_MS;
}

/**
 * Lot FP2b : une conversation ouverte sans qu'aucun message soit parti ne se montre
 * qu'à la personne qui l'a ouverte. L'autre découvrait un échange vide à son nom.
 * Pour une prise de contact, celle qui ouvre est toujours `owner_id`
 * (fonction get_or_create_conversation). Sans date connue, on la montre.
 */
export function isUnsentFromOther(c: { context_type: string | null; owner_id: string; last_message_at?: string | null; unread_count: number }, userId: string): boolean {
  if (c.unread_count > 0 || c.last_message_at !== null) return false;
  if (c.context_type !== "sitter_inquiry" && c.context_type !== "helper_inquiry") return false;
  return c.owner_id !== userId;
}
