/** Lot FP2 : l'espace ouvert du lecteur connecté, ou null pour un visiteur. */
export const readerRole = (signedIn: boolean, activeRole: unknown): "owner" | "sitter" | null =>
  !signedIn ? null : activeRole === "owner" ? "owner" : "sitter";
