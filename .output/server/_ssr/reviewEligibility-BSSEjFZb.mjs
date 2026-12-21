//#region node_modules/.nitro/vite/services/ssr/assets/reviewEligibility-BSSEjFZb.js
var REVIEW_PUBLICATION_RULE = `Votre avis est publié dès que l'autre partie a déposé le sien, ou au plus tard 14 jours après votre dépôt.`;
/**
* Lot Z : conversation de la garde entre les deux parties évaluées. Un
* propriétaire a une conversation par candidat sur la même annonce : filtrer
* sur l'un ou l'autre participant renvoyait plusieurs lignes et maybeSingle
* échouait. On cible le couple exact propriétaire, gardien retenu.
*/
function reviewConversationPair(input) {
	return input.isOwnerReview ? {
		owner_id: input.userId,
		sitter_id: input.revieweeId
	} : {
		owner_id: input.revieweeId,
		sitter_id: input.userId
	};
}
/** Jour local au format AAAA-MM-JJ. */
function localDay(d) {
	return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function isSitReviewable(sit, now = /* @__PURE__ */ new Date()) {
	if (!sit) return false;
	if (sit.status === "completed") return true;
	if (sit.status !== "archived" || !sit.end_date) return false;
	return sit.end_date.slice(0, 10) < localDay(now);
}
/** Vrai quand la garde attend encore un avis du membre : terminée (ou archivée sans annulation) depuis 90 jours au plus. */
function reviewReminderDue(sit, now = /* @__PURE__ */ new Date()) {
	if (!sit || !sit.end_date || sit.cancelled_at) return false;
	if (!isSitReviewable(sit, now)) return false;
	const end = /* @__PURE__ */ new Date(`${sit.end_date.slice(0, 10)}T12:00:00`);
	const days = Math.floor((now.getTime() - end.getTime()) / 864e5);
	return days >= 0 && days <= 90;
}
/** Note passée par l'email (?note=1 à 5), sinon 0. */
function noteFromQuery(raw) {
	return raw && /^[1-5]$/.test(raw) ? Number(raw) : 0;
}
/** Lot FIN5 : état d'un avis déposé, dit en clair. */
function reviewStateLine(review, otherFirstName) {
	if (review.moderation_hidden_at) return "En relecture par l'équipe Guardiens.";
	if (review.published) return "Publié sur Guardiens.";
	const created = review.created_at ? new Date(review.created_at) : null;
	if (!created || Number.isNaN(created.getTime())) return `Déposé. Publié avec celui de ${otherFirstName}.`;
	return `Déposé. Publié avec celui de ${otherFirstName}, ou le ${new Date(created.getTime() + 12096e5).toLocaleDateString("fr-FR", {
		day: "numeric",
		month: "long"
	})} au plus tard.`;
}
/**
* Lot FIN3 : note choisie dans l'email de rappel.
* Le lien /acces peut passer par une session (lien magique) qui perd la requête :
* la note est aussi gardée 30 minutes dans le stockage de session.
*/
var REVIEW_NOTE_KEY = "guardiens_review_note";
var REVIEW_NOTE_TTL_MS = 18e5;
function withReviewNote(next, note) {
	if (!note || !next.startsWith("/review/")) return next;
	if (/[?&]note=/.test(next)) return next;
	return `${next}${next.includes("?") ? "&" : "?"}note=${note}`;
}
function rememberReviewNote(note, now = Date.now()) {
	if (!note) return;
	try {
		sessionStorage.setItem(REVIEW_NOTE_KEY, JSON.stringify({
			note,
			at: now
		}));
	} catch {}
}
function takeReviewNote(now = Date.now()) {
	try {
		const raw = sessionStorage.getItem(REVIEW_NOTE_KEY);
		if (!raw) return 0;
		sessionStorage.removeItem(REVIEW_NOTE_KEY);
		const v = JSON.parse(raw);
		if (!v || typeof v.note !== "number" || typeof v.at !== "number") return 0;
		if (now - v.at > REVIEW_NOTE_TTL_MS) return 0;
		return v.note >= 1 && v.note <= 5 ? Math.round(v.note) : 0;
	} catch {
		return 0;
	}
}
//#endregion
export { reviewConversationPair as a, takeReviewNote as c, rememberReviewNote as i, withReviewNote as l, isSitReviewable as n, reviewReminderDue as o, noteFromQuery as r, reviewStateLine as s, REVIEW_PUBLICATION_RULE as t };
