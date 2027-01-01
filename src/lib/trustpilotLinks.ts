/**
 * Lot TRU4 (01/01/2027, « Ok go » de Jérémie) : la cloche et le centre de
 * récompenses mènent à Trustpilot, plus à Google. Alma ne murmure plus sa
 * demande : elle la fait déjà sur l'accueil (lot TRU3).
 */
import { trackEvent } from "@/lib/analytics";
import { TRUSTPILOT_REVIEW_URL } from "@/lib/constants";
import { saveInviteAnswer } from "@/lib/trustpilotInvite";

/** Type posé en base le 10/11/2026 (lot ALMA3). Il garde son nom, l'écran parle de Trustpilot. */
export const REVIEW_NOTICE_TYPE = "google_review_invite";
export const REVIEW_NOTICE = {
  title: "Votre avis compte",
  body: "Vous faites vivre Guardiens près de chez vous. Dites sur Trustpilot ce qui vous plaît et ce qui pourrait être mieux.",
  link: TRUSTPILOT_REVIEW_URL,
} as const;

/** Les invitations déjà envoyées portent l'ancien texte en base : elles s'affichent avec le nouveau. */
export function withReviewNotice<T extends { type?: string | null }>(n: T): T {
  return n.type === REVIEW_NOTICE_TYPE ? { ...n, ...REVIEW_NOTICE } : n;
}

/** Seul lien externe que la cloche et la page Notifications ont le droit d'ouvrir. */
export function isAllowedExternalLink(href: string | null | undefined): href is string {
  return typeof href === "string" && href.trim() === TRUSTPILOT_REVIEW_URL;
}

/** Ouvre le formulaire et range les autres demandes : une seule suffit. */
export function openTrustpilotReview(source: "notification_bell" | "notification_page" | "rewards", userId?: string | null): void {
  void trackEvent("trustpilot_invite_clicked", { metadata: { source } });
  window.open(TRUSTPILOT_REVIEW_URL, "_blank", "noopener,noreferrer");
  if (userId) void saveInviteAnswer(userId, "review", false);
}
