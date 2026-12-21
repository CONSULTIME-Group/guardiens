import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { t as GOOGLE_REVIEW_URL } from "./constants-BtEKaTV6.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/googleReview-Bxs5RQE-.js
/**
* Lot ALMA3 (10/11/2026, demande de Jérémie) : Alma invite les membres actifs
* à donner leur avis sur Google, dans son aperçu, son panneau et la cloche.
*
* Fiche Google vérifiée le 10/11/2026 : « Guardiens », Vieux-Lyon (même
* identifiant que la recherche « guardiens.fr Lyon »). Le lien ouvre
* directement le formulaire d'avis.
*
* Règle Google : la demande va à tous les membres qui ont utilisé Guardiens,
* sans tri par satisfaction (un tri serait de la sélection d'avis).
*/
/** Type de la notification posée dans la cloche, et condition du murmure. */
var GOOGLE_REVIEW_NOTIFICATION_TYPE = "google_review_invite";
/** Liens externes qu'Alma et la cloche ont le droit d'ouvrir (liste fermée). */
var ALLOWED_EXTERNAL_LINKS = [GOOGLE_REVIEW_URL];
function isAllowedExternalLink(href) {
	return typeof href === "string" && ALLOWED_EXTERNAL_LINKS.includes(href.trim());
}
/** Aperçu : une ligne, le panneau porte le lien. */
var GOOGLE_REVIEW_PEEK = "Votre avis aide la communauté à grandir";
/** Panneau d'Alma : le mot « avis » porte le lien vers le formulaire Google. */
var GOOGLE_REVIEW_PANEL_MESSAGE = `Vous faites vivre Guardiens près de chez vous. Ce serait super d'aider la communauté à grandir : un mot de votre part sur Google, tout simplement, avec votre [avis](${GOOGLE_REVIEW_URL}).`;
function googleReviewDoneKey(userId) {
	return `alma_google_review_shown:${userId}`;
}
/** Ouvre le formulaire Google dans un nouvel onglet et mesure le clic. */
function openGoogleReview(source) {
	trackEvent("google_review_link_clicked", { metadata: { source } });
	if (typeof window !== "undefined") window.open(GOOGLE_REVIEW_URL, "_blank", "noopener,noreferrer");
}
/** Un clic depuis Alma vaut lecture de l'invitation dans la cloche. */
async function markGoogleReviewInviteRead(userId) {
	try {
		await supabase.from("notifications").update({ read_at: (/* @__PURE__ */ new Date()).toISOString() }).eq("user_id", userId).eq("type", GOOGLE_REVIEW_NOTIFICATION_TYPE).is("read_at", null);
	} catch {}
}
//#endregion
export { isAllowedExternalLink as a, googleReviewDoneKey as i, GOOGLE_REVIEW_PANEL_MESSAGE as n, markGoogleReviewInviteRead as o, GOOGLE_REVIEW_PEEK as r, openGoogleReview as s, GOOGLE_REVIEW_NOTIFICATION_TYPE as t };
