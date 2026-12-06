/**
 * Garde commun des dates du formulaire de création d'annonce : une chaîne
 * « AAAA-MM-JJ » est valide seulement si elle désigne un vrai jour du
 * calendrier. Une valeur invalide se traite comme un champ vide, jamais
 * comme une erreur levée.
 */
export function isValidIsoDate(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!m) return false;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const date = new Date(y, mo - 1, d, 12, 0, 0);
  return date.getFullYear() === y && date.getMonth() === mo - 1 && date.getDate() === d;
}

/** Valeur restaurée (brouillon, URL) : la date si elle est valide, sinon vide. */
export function safeIsoDate(value: unknown): string {
  return isValidIsoDate(value) ? (value as string).trim() : "";
}

export const INVALID_DATE_MESSAGE = "Date invalide, vérifiez le jour et le mois.";
export const END_BEFORE_START_MESSAGE = "La date de fin doit être après la date de début.";
export const START_IN_PAST_MESSAGE = "La date de début ne peut pas être dans le passé.";

/** Message de champ des dates, ou null quand tout va bien. */
export function sitDateError(start: string, end: string, today: string): string | null {
  if ((start && !isValidIsoDate(start)) || (end && !isValidIsoDate(end))) return INVALID_DATE_MESSAGE;
  if (start && end && start >= end) return END_BEFORE_START_MESSAGE;
  if (start && start < today) return START_IN_PAST_MESSAGE;
  return null;
}

/** Libellé français d'une date, ou null si elle est invalide. */
export function formatIsoDateFr(value: string, opts: Intl.DateTimeFormatOptions): string | null {
  if (!isValidIsoDate(value)) return null;
  return new Date(value.trim() + "T12:00:00").toLocaleDateString("fr-FR", opts);
}
