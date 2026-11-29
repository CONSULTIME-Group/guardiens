/**
 * Lot VIT3 (29/11/2026) : annonces à la une de la home, choisies par l'admin.
 * Même plafond que public.admin_set_home_featured (drizzle/migrations/0187).
 */
export const HOME_FEATURED_MAX = 3;

/** Refus de la base quand les trois places sont déjà prises (message featured_limit, hint home_featured_limit). */
export function isFeaturedLimitError(error: { message?: string | null; hint?: string | null } | null | undefined): boolean {
  if (!error) return false;
  return error.hint === "home_featured_limit" || /featured_limit/.test(error.message ?? "");
}
