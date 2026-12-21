//#region node_modules/.nitro/vite/services/ssr/assets/applicationSitState-DpV83rXl.js
var ACTIVE_SIT_STATUSES = [
	"published",
	"confirmed",
	"in_progress"
];
/** L'annonce est-elle encore active pour le gardien ? */
function isActiveSitStatus(status) {
	return ACTIVE_SIT_STATUSES.includes(String(status));
}
/** Le contenu de l'annonce peut-il etre expose ? Un brouillon reste masque. */
function canShowSitContent(status) {
	return String(status) !== "draft";
}
function sitStateNote(status, ctx = {}) {
	if (ctx.cancelledByMe) return "Vous avez annulé votre participation";
	if (String(status) === "draft" && ctx.fromProposal && isOpenApplicationStatus(ctx.appStatus)) return "Vous avez dit oui. Le propriétaire confirme la garde avec vous.";
	switch (String(status)) {
		case "cancelled": return "Annonce annulée par le propriétaire";
		case "archived": return "Annonce archivée";
		case "expired": return "Annonce expirée, les dates sont dépassées";
		case "in_progress": return "Garde en cours";
		case "completed": return "Garde terminée";
		case "draft": return "Annonce remise en brouillon par le propriétaire";
		case "confirmed": return "Un gardien a été retenu pour cette garde";
		default: return null;
	}
}
/** Jour local au format AAAA-MM-JJ. */
function localDay(d) {
	return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
/**
* Lot Z : garde réalisée par le gardien. Candidature acceptée sur une annonce
* terminée, ou archivée après sa date de fin (même règle que isSitReviewable).
* Lot Z2 : sit_reviewable, quand get_my_applications le fournit, tranche.
* Avant ce lot, ces gardes apparaissaient sous « Candidatures sans suite ».
*/
function isCompletedSitForSitter(a, now = /* @__PURE__ */ new Date()) {
	if (a.status !== "accepted") return false;
	if (typeof a.sit_reviewable === "boolean") return a.sit_reviewable;
	if (a.sit_status === "completed") return true;
	if (a.sit_status !== "archived" || !a.sit_end_date) return false;
	return String(a.sit_end_date).slice(0, 10) < localDay(now);
}
/**
* Repartit les candidatures en trois sections lisibles : en cours, gardes
* réalisées (lot Z), sans suite.
* Lot X3a (B-07) : une candidature ouverte née d'une proposition privée
* (annonce en brouillon) reste « en cours », le propriétaire doit confirmer.
*/
function groupApplications(apps, opts = {}) {
	const active = [];
	const done = [];
	const closed = [];
	const now = opts.now ?? /* @__PURE__ */ new Date();
	for (const a of apps) if (isActiveSitStatus(a.sit_status)) active.push(a);
	else if (String(a.sit_status) === "draft" && isOpenApplicationStatus(a.status) && opts.isProposal?.(a)) active.push(a);
	else if (isCompletedSitForSitter(a, now)) done.push(a);
	else closed.push(a);
	return {
		active,
		done,
		closed
	};
}
/**
* Lot X3a (B-04) : libellé d'une candidature passée en cancelled. Une
* clôture système (annonce expirée, archivée, annulée) n'est jamais
* présentée comme un retrait du gardien.
*/
function cancelledApplicationLabel(sitStatus, cancelledByMe = false) {
	if (cancelledByMe) return "Participation annulée";
	switch (String(sitStatus)) {
		case "expired": return "Annonce expirée";
		case "archived":
		case "cancelled":
		case "completed":
		case "draft": return "Annonce close";
		default: return "Retirée";
	}
}
/**
* Candidature encore ouverte, donc acceptable par le propriétaire :
* pending, viewed ou discussing (même ensemble que la RPC accept_application).
*/
function isOpenApplicationStatus(status) {
	return status === "pending" || status === "viewed" || status === "discussing";
}
//#endregion
export { sitStateNote as a, isOpenApplicationStatus as i, cancelledApplicationLabel as n, groupApplications as r, canShowSitContent as t };
