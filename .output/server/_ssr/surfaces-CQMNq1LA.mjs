//#region node_modules/.nitro/vite/services/ssr/assets/surfaces-CQMNq1LA.js
var ALMA_MOOD_KEYS = [
	"petillante",
	"pelotonnee",
	"reveuse",
	"chiffonnee",
	"attentive",
	"endormie"
];
var MOOD_AVATAR = {
	petillante: "playful",
	pelotonnee: "idle",
	reveuse: "gentle",
	chiffonnee: "thinking",
	attentive: "attentive",
	endormie: "sleepy"
};
var MOOD_STATUS_LABEL = {
	petillante: "pétillante",
	pelotonnee: "pelotonnée",
	reveuse: "rêveuse",
	chiffonnee: "chiffonnée",
	attentive: "attentive",
	endormie: "endormie"
};
/** Saison météorologique, suffisante pour un registre d'ambiance. */
function seasonFromDate(date = /* @__PURE__ */ new Date()) {
	const m = date.getMonth() + 1;
	if (m >= 3 && m <= 5) return "printemps";
	if (m >= 6 && m <= 8) return "ete";
	if (m >= 9 && m <= 11) return "automne";
	return "hiver";
}
function timeOfDayFromDate(date = /* @__PURE__ */ new Date()) {
	const h = date.getHours();
	if (h >= 6 && h < 12) return "matin";
	if (h >= 12 && h < 18) return "apres_midi";
	if (h >= 18 && h < 22) return "soir";
	return "nuit";
}
/**
* Décide si Alma s'exprime, et sous quelle humeur.
* Elle se tait sur une garde en cours, sur une conversation ouverte et en
* mode silencieux. Sur une garde imminente ou une candidature à traiter,
* elle reste attentive, sans fantaisie.
*/
function resolveMoodPlan(ctx) {
	if (ctx.silent) return {
		express: false,
		forced: "endormie",
		avatar: "sleepy"
	};
	if (ctx.sitInProgress) return {
		express: false,
		forced: "attentive",
		avatar: "attentive"
	};
	if (ctx.conversationOpen) return {
		express: false,
		forced: "attentive",
		avatar: "attentive"
	};
	if (ctx.sitImminent || ctx.pendingApplication) return {
		express: true,
		forced: "attentive",
		avatar: "attentive"
	};
	if (ctx.timeOfDay === "nuit") return {
		express: true,
		forced: "endormie",
		avatar: "sleepy"
	};
	return {
		express: true,
		forced: null,
		avatar: "idle"
	};
}
/**
* Source unique des surfaces Alma.
*
* `surfaceFromPath` (utilisée par le dock) et le sélecteur de surface du
* diagnostic admin lisent la même liste : une surface câblée ici est
* toujours simulable côté admin.
*/
/** Surfaces produites par la navigation, donc par `surfaceFromPath`. */
var ALMA_NAV_SURFACES = [
	"owner_dashboard",
	"sitter_dashboard",
	"sits_list",
	"sit_detail",
	"favorites",
	"search_page",
	"sitter_profile",
	"mutual_aid",
	"listings"
];
/** Surfaces éditoriales, atteintes par le contenu et non par la navigation applicative. */
var ALMA_CONTENT_SURFACES = [
	"breed_page",
	"city_page",
	"house_guide",
	"missions"
];
var ALMA_SURFACES = [...ALMA_NAV_SURFACES, ...ALMA_CONTENT_SURFACES];
function surfaceFromPath(pathname, activeRole) {
	if (pathname.startsWith("/dashboard")) return activeRole === "sitter" ? "sitter_dashboard" : "owner_dashboard";
	if (pathname === "/sits" || pathname === "/sits/") return "sits_list";
	if (pathname.startsWith("/sits/")) return "sit_detail";
	if (pathname === "/favoris") return "favorites";
	if (pathname.startsWith("/recherche-gardiens")) return "search_page";
	if (pathname.startsWith("/gardiens/")) return "sitter_profile";
	if (pathname.startsWith("/petites-missions")) return "mutual_aid";
	return "listings";
}
//#endregion
export { resolveMoodPlan as a, timeOfDayFromDate as c, MOOD_STATUS_LABEL as i, ALMA_SURFACES as n, seasonFromDate as o, MOOD_AVATAR as r, surfaceFromPath as s, ALMA_MOOD_KEYS as t };
