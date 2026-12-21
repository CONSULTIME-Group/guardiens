//#region node_modules/.nitro/vite/services/ssr/assets/sitIndexability-Xu2k9yXl.js
/** Champs pris en compte dans le cumul. */
var RICH_TEXT_FIELDS = [
	"title",
	"owner_message",
	"daily_routine",
	"specific_expectations"
];
var len = (v) => typeof v === "string" ? v.trim().length : 0;
/**
* Cumul de caractères rédigés par le propriétaire.
* @param {Record<string, unknown>} sit
* @returns {number}
*/
function sitRichTextLength(sit) {
	if (!sit) return 0;
	return RICH_TEXT_FIELDS.reduce((total, field) => total + len(sit[field]), 0);
}
/**
* Motif de recalage, ou null si l'annonce satisfait la règle de richesse.
* @param {Record<string, unknown>} sit
* @returns {"titre_trop_court" | "contenu_insuffisant" | null}
*/
function sitRichnessRejectionReason(sit) {
	if ((sit && typeof sit.title === "string" ? sit.title.trim() : "").length < 10) return "titre_trop_court";
	if (sitRichTextLength(sit) < 200) return "contenu_insuffisant";
	return null;
}
/**
* Vrai si l'annonce est assez riche pour être indexée.
* @param {Record<string, unknown>} sit
* @returns {boolean}
*/
function isSitRichEnough(sit) {
	return sitRichnessRejectionReason(sit) === null;
}
/**
* Date du jour à Paris, au format AAAA-MM-JJ (lot RCH3).
* @param {Date} [now]
* @returns {string}
*/
function parisTodayForIndex(now = /* @__PURE__ */ new Date()) {
	return new Intl.DateTimeFormat("en-CA", {
		timeZone: "Europe/Paris",
		year: "numeric",
		month: "2-digit",
		day: "2-digit"
	}).format(now);
}
/**
* Vrai si la date de fin de la garde est passée (lot RCH3) : la page reste
* accessible mais n'est plus indexable ni listée dans le sitemap. Le jour de
* fin compte encore comme ouvert. Sans date de fin, rien n'est décidé ici.
* @param {Record<string, unknown>} sit
* @param {string} todayIso AAAA-MM-JJ, date du jour à Paris
* @returns {boolean}
*/
function isSitEndDatePast(sit, todayIso) {
	const end = sit && typeof sit.end_date === "string" ? sit.end_date.slice(0, 10) : "";
	if (!end || !todayIso) return false;
	return end < todayIso;
}
//#endregion
export { isSitRichEnough as n, parisTodayForIndex as r, isSitEndDatePast as t };
