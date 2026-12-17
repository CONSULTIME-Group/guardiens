/** Lot VID1 (17/12/2026) : règles pures de la fonction video-room, partagées avec les tests du site. */

const RULE_REASONS = ["not_participant", "not_accepted", "too_early", "too_late"] as const;

/** Nom de salle stable pour un appel (lettres, chiffres et tirets, comme Daily l'exige). */
export function dailyRoomName(callId: string): string {
  return `guardiens-${callId.replace(/-/g, "").slice(0, 24)}`;
}

/** Fin de vie de la salle et du jeton : fin du créneau plus une heure, en secondes Unix. */
export function roomExpiry(slotAt: string, durationMin: number): number {
  return Math.floor(new Date(slotAt).getTime() / 1000) + (durationMin + 60) * 60;
}

/** Adresse d'entrée du membre : la salle et son jeton. */
export function joinUrl(roomUrl: string, token: string): string {
  return `${roomUrl}${roomUrl.includes("?") ? "&" : "?"}t=${encodeURIComponent(token)}`;
}

/** Raison métier d'un refus de video_call_room_context, null pour une autre erreur. */
export function ruleReason(message: string | undefined | null): string | null {
  const m = String(message ?? "");
  for (const r of RULE_REASONS) if (m.includes(r)) return r;
  return null;
}
