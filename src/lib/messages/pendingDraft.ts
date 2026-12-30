/**
 * Lot FP2b (30/12/2026) : le brouillon qui accompagne l'ouverture d'une conversation.
 *
 * `/messages?c=<id>&draft=…` renvoie vers `/messages/<id>` : ce sont deux routes, la page est
 * remontée entre les deux. Gardé dans une ref, le brouillon disparaissait avec la première.
 * Il vit donc ici, le temps du trajet, et n'est rendu qu'une fois, à la conversation visée.
 */
export type PendingDraft = { convId: string | null; text: string; chosen: boolean };

export const DRAFT_TTL_MS = 120_000;

let pending: { draft: PendingDraft; at: number } | null = null;

export function keepDraft(draft: PendingDraft, now: number = Date.now()): void {
  pending = { draft, at: now };
}

export function takeDraft(convId: string, now: number = Date.now()): PendingDraft | null {
  if (!pending) return null;
  const { draft, at } = pending;
  if (now - at > DRAFT_TTL_MS) { pending = null; return null; }
  if (draft.convId && draft.convId !== convId) return null;
  pending = null;
  return draft;
}
