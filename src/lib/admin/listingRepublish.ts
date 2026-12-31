/**
 * Lot ANN11 : annuler un retrait « propriétaire sans réponse ». Une annonce
 * retirée par son propriétaire ne se republie qu'avec son accord (décision de
 * Jérémie du 18/10/2026) : elle n'a pas ce geste.
 */
import { isTeamWithdrawn } from "@/lib/unpublishReason";
import { publishedSitExpiryReason } from "../../../supabase/functions/_shared/sit-expiry.ts";

export interface RepublishLike {
  status?: string | null;
  unpublished_at?: string | null;
  last_unpublished_reason?: string | null;
  start_date?: string | null;
  end_date?: string | null;
}

export const canRepublishListing = (l: RepublishLike): boolean =>
  l.status === "draft" && !!l.unpublished_at && isTeamWithdrawn(l.last_unpublished_reason);

/** Même règle que la tâche horaire : remise en ligne, l'annonce expirerait dans l'heure. */
export const republishBlockedByDates = (l: RepublishLike, today: string): boolean =>
  publishedSitExpiryReason(l.start_date, l.end_date, today) !== null;

export const republishListingUpdate = () => ({ status: "published", unpublished_at: null, last_unpublished_reason: null });
