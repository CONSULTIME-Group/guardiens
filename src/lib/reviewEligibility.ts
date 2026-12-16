/**
 * Lot X3a (13/10/2026), constat A-08 : une garde terminée puis archivée
 * affichait « Garde introuvable. » sur /review/:id, et l'avis devenait
 * impossible (1 garde archivée le 16/08 sans aucun avis, base du 13/10).
 *
 * Côté écran : terminée, ou archivée avec une date de fin passée. La règle
 * serveur (sit_is_reviewable, migration X3a) exige en plus le passage par
 * « terminée » ; une garde annulée puis archivée y reste fermée.
 */

/**
 * Lot Z : règle réelle de publication d'un avis de garde. auto_publish_reviews
 * publie les deux avis dès que le second est déposé ; publish_stale_reviews
 * publie un avis resté seul 14 jours après son dépôt.
 */
export const REVIEW_STALE_DAYS = 14;
export const REVIEW_PUBLICATION_RULE =
  `Votre avis est publié dès que l'autre partie a déposé le sien, ou au plus tard ${REVIEW_STALE_DAYS} jours après votre dépôt.`;

/**
 * Lot Z : conversation de la garde entre les deux parties évaluées. Un
 * propriétaire a une conversation par candidat sur la même annonce : filtrer
 * sur l'un ou l'autre participant renvoyait plusieurs lignes et maybeSingle
 * échouait. On cible le couple exact propriétaire, gardien retenu.
 */
export function reviewConversationPair(input: {
  isOwnerReview: boolean;
  userId: string;
  revieweeId: string;
}): { owner_id: string; sitter_id: string } {
  return input.isOwnerReview
    ? { owner_id: input.userId, sitter_id: input.revieweeId }
    : { owner_id: input.revieweeId, sitter_id: input.userId };
}

/** Jour local au format AAAA-MM-JJ. */
function localDay(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function isSitReviewable(
  sit: { status?: string | null; end_date?: string | null } | null | undefined,
  now: Date = new Date(),
): boolean {
  if (!sit) return false;
  if (sit.status === "completed") return true;
  if (sit.status !== "archived" || !sit.end_date) return false;
  return sit.end_date.slice(0, 10) < localDay(now);
}

/**
 * Lot FIN2 (16/12/2026, audit claude/lots/audit-fin-de-garde-16-decembre-2026.md) :
 * le rappel « Laisser un avis » du tableau de bord tenait 14 jours ; les
 * relances par email vont jusqu'à J+20 et l'avis reste possible ensuite
 * (sit_is_reviewable). Base au 16/12 : 4 gardes sur 9 sans aucun avis, dont
 * une où les deux membres sont revenus sur le site sans rappel.
 */
export const REVIEW_REMINDER_DAYS = 90;

/** Vrai quand la garde attend encore un avis du membre : terminée (ou archivée sans annulation) depuis 90 jours au plus. */
export function reviewReminderDue(
  sit: { status?: string | null; end_date?: string | null; cancelled_at?: string | null } | null | undefined,
  now: Date = new Date(),
): boolean {
  if (!sit || !sit.end_date || sit.cancelled_at) return false;
  if (!isSitReviewable(sit, now)) return false;
  const end = new Date(`${sit.end_date.slice(0, 10)}T12:00:00`);
  const days = Math.floor((now.getTime() - end.getTime()) / 86_400_000);
  return days >= 0 && days <= REVIEW_REMINDER_DAYS;
}

/** Note passée par l'email (?note=1 à 5), sinon 0. */
export function noteFromQuery(raw: string | null | undefined): number {
  return raw && /^[1-5]$/.test(raw) ? Number(raw) : 0;
}

/** Lot FIN3 : un mot suffit (50 signes avant). */
export const REVIEW_COMMENT_MIN = 20;

/** Lot FIN5 : état d'un avis déposé, dit en clair. */
export function reviewStateLine(
  review: { published?: boolean | null; created_at?: string | null; moderation_hidden_at?: string | null },
  otherFirstName: string,
): string {
  if (review.moderation_hidden_at) return "En relecture par l'équipe Guardiens.";
  if (review.published) return `Publié, avec celui de ${otherFirstName} ou après 14 jours.`;
  const created = review.created_at ? new Date(review.created_at) : null;
  if (!created || Number.isNaN(created.getTime())) return `Déposé. Publié avec celui de ${otherFirstName}.`;
  const limit = new Date(created.getTime() + REVIEW_STALE_DAYS * 86_400_000);
  const label = limit.toLocaleDateString("fr-FR", { day: "numeric", month: "long" });
  return `Déposé. Publié avec celui de ${otherFirstName}, ou le ${label} au plus tard.`;
}

/**
 * Lot FIN3 : note choisie dans l'email de rappel.
 * Le lien /acces peut passer par une session (lien magique) qui perd la requête :
 * la note est aussi gardée 30 minutes dans le stockage de session.
 */
export const REVIEW_NOTE_KEY = "guardiens_review_note";
const REVIEW_NOTE_TTL_MS = 30 * 60 * 1000;

export function withReviewNote(next: string, note: number): string {
  if (!note || !next.startsWith("/review/")) return next;
  if (/[?&]note=/.test(next)) return next;
  return `${next}${next.includes("?") ? "&" : "?"}note=${note}`;
}

export function rememberReviewNote(note: number, now = Date.now()): void {
  if (!note) return;
  try { sessionStorage.setItem(REVIEW_NOTE_KEY, JSON.stringify({ note, at: now })); } catch { /* stockage indisponible */ }
}

export function takeReviewNote(now = Date.now()): number {
  try {
    const raw = sessionStorage.getItem(REVIEW_NOTE_KEY);
    if (!raw) return 0;
    sessionStorage.removeItem(REVIEW_NOTE_KEY);
    const v = JSON.parse(raw) as { note?: number; at?: number };
    if (!v || typeof v.note !== "number" || typeof v.at !== "number") return 0;
    if (now - v.at > REVIEW_NOTE_TTL_MS) return 0;
    return v.note >= 1 && v.note <= 5 ? Math.round(v.note) : 0;
  } catch {
    return 0;
  }
}
