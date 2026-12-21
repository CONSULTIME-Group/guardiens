//#region node_modules/.nitro/vite/services/ssr/assets/seoActionLog-DuWhMX-t.js
var SEO_ACTION_LABELS = {
	titre_description: "Titre et description réécrits",
	indexnow: "Adresse poussée aux moteurs",
	redirection: "Redirection posée",
	noindex: "Sortie de l'index",
	fusion: "Fusion avec un autre article",
	traite: "Marqué traité",
	gabarit: "Gabarit de titres changé"
};
var dayMs = 864e5;
function reviewDate(createdAt) {
	return new Date(Date.parse(createdAt) + 28 * dayMs);
}
var frDay = (d) => new Intl.DateTimeFormat("fr-FR", {
	timeZone: "Europe/Paris",
	day: "2-digit",
	month: "2-digit"
}).format(typeof d === "string" ? new Date(d) : d);
/** Dernière action par chemin, parmi celles de moins de `days` jours. */
function recentActionsByPath(log, days = 28, now = /* @__PURE__ */ new Date()) {
	const out = /* @__PURE__ */ new Map();
	const limit = now.getTime() - days * dayMs;
	for (const e of [...log].sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))) {
		if (Date.parse(e.created_at) < limit) continue;
		if (!out.has(e.path)) out.set(e.path, e);
	}
	return out;
}
/** Prochaine date de relecture parmi les actions en cours, null si aucune. */
function nextReview(log, now = /* @__PURE__ */ new Date()) {
	return log.map((e) => reviewDate(e.created_at)).filter((d) => d.getTime() >= now.getTime()).sort((a, b) => a.getTime() - b.getTime())[0] ?? null;
}
/** Vrai quand la clé du relevé relève du chemin de l'action (« /house-sitting/* » couvre toutes les pages villes). */
function pathCovers(actionPath, key) {
	if (actionPath.endsWith("/*")) return key.startsWith(actionPath.slice(0, -1));
	return key === actionPath;
}
/**
* Clics avant et après une action : dernier relevé dont la période finit au
* plus tard le jour de l'action, premier relevé dont la période finit quatre
* semaines après ou plus tard.
*/
function clicksBeforeAfter(entry, points) {
	const actionDay = entry.created_at.slice(0, 10);
	const reviewDay = reviewDate(entry.created_at).toISOString().slice(0, 10);
	const mine = points.filter((p) => pathCovers(entry.path, p.key));
	const sumAt = (day) => mine.filter((p) => p.period_end === day).reduce((s, p) => s + p.clicks, 0);
	const days = [...new Set(mine.map((p) => p.period_end))].sort();
	const beforeAt = [...days].reverse().find((d) => d <= actionDay) ?? null;
	const afterAt = days.find((d) => d >= reviewDay) ?? null;
	return {
		before: beforeAt ? sumAt(beforeAt) : null,
		beforeAt,
		after: afterAt ? sumAt(afterAt) : null,
		afterAt
	};
}
/** Âge d'un article en jours, depuis sa publication. */
function articleAgeDays(publishedAt, createdAt, now = /* @__PURE__ */ new Date()) {
	return Math.floor((now.getTime() - Date.parse(publishedAt ?? createdAt)) / dayMs);
}
/** Lien court d'une publication : guardiens.fr/fb?utm_campaign=nom-de-la-publication. */
var SHORT_LINK_BY_CHANNEL = {
	facebook: "fb",
	instagram: "ig",
	youtube: "yt",
	tiktok: "tiktok"
};
function campaignSlug(name) {
	return name.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
}
function publicationShortLink(channel, name) {
	const short = SHORT_LINK_BY_CHANNEL[channel];
	const slug = campaignSlug(name);
	if (!short || !slug) return null;
	return `https://guardiens.fr/${short}?utm_campaign=${slug}`;
}
//#endregion
export { frDay as a, recentActionsByPath as c, clicksBeforeAfter as i, reviewDate as l, SHORT_LINK_BY_CHANNEL as n, nextReview as o, articleAgeDays as r, publicationShortLink as s, SEO_ACTION_LABELS as t };
