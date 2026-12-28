/**
 * Lot ALM1 (23/12/2026, accord de Jérémie) : Alma reste discrète le jour de
 * l'inscription. Sur 53 membres qui l'ont masquée en 30 jours, 23 l'ont fait
 * dans les 24 premières heures, 10 d'entre eux depuis leur page de profil.
 * Pendant ce temps, Alma attend qu'on lui parle : aucun message d'elle-même,
 * et une pastille réduite à son portrait, qui ouvre toujours la conversation.
 */
export const ALMA_QUIET_MS = 24 * 60 * 60 * 1000;

export function isAlmaFirstDay(createdAt: string | null | undefined, now: number = Date.now()): boolean {
  const at = createdAt ? new Date(createdAt).getTime() : NaN;
  return Number.isFinite(at) && now - at < ALMA_QUIET_MS;
}
