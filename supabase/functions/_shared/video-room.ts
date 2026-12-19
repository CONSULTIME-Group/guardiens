/** Lot VID1 (17/12/2026), salle Jitsi depuis VID2 (19/12/2026) : règles pures de la fonction video-room, partagées avec les tests du site. */

const RULE_REASONS = ["not_participant", "not_accepted", "too_early", "too_late"] as const;

/** Nom de salle propre à l'appel : 24 signes de l'identifiant (96 bits), impossible à deviner. */
export function jitsiRoomName(callId: string): string {
  return `guardiens-${callId.replace(/-/g, "").slice(0, 24)}`;
}

export const JITSI_HOST = "https://meet.jit.si";

/** Adresse de la salle, sans le prénom (celle que la base garde). */
export function jitsiRoomUrl(roomName: string): string {
  return `${JITSI_HOST}/${roomName}`;
}

/** Adresse d'entrée du membre : la salle, son prénom déjà affiché. */
export function joinUrl(roomUrl: string, firstName: string): string {
  const name = firstName.trim() || "Membre Guardiens";
  return `${roomUrl}#userInfo.displayName=${encodeURIComponent(JSON.stringify(name))}`;
}

/** Raison métier d'un refus de video_call_room_context, null pour une autre erreur. */
export function ruleReason(message: string | undefined | null): string | null {
  const m = String(message ?? "");
  for (const r of RULE_REASONS) if (m.includes(r)) return r;
  return null;
}
