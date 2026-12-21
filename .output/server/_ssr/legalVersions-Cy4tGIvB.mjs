//#region node_modules/.nitro/vite/services/ssr/assets/legalVersions-Cy4tGIvB.js
var LEGAL_VERSIONS = [
	{
		document: "cgu",
		version: "8",
		publishedOn: "2026-10-14",
		effectiveOn: "2026-10-14",
		requiresReaccept: false
	},
	{
		document: "cgs",
		version: "2",
		publishedOn: "2026-10-14",
		effectiveOn: "2026-10-14",
		requiresReaccept: false
	},
	{
		document: "privacy",
		version: "5",
		publishedOn: "2026-10-14",
		effectiveOn: "2026-10-14",
		requiresReaccept: false
	},
	{
		document: "cgu",
		version: "9",
		publishedOn: "2026-10-16",
		effectiveOn: "2026-11-16",
		requiresReaccept: true
	},
	{
		document: "cgs",
		version: "3",
		publishedOn: "2026-10-16",
		effectiveOn: "2026-11-16",
		requiresReaccept: true
	},
	{
		document: "privacy",
		version: "6",
		publishedOn: "2026-10-16",
		effectiveOn: "2026-10-16",
		requiresReaccept: false
	},
	{
		document: "cgu",
		version: "10",
		publishedOn: "2026-11-14",
		effectiveOn: "2026-12-14",
		requiresReaccept: true
	},
	{
		document: "privacy",
		version: "7",
		publishedOn: "2026-12-08",
		effectiveOn: "2026-12-08",
		requiresReaccept: false
	}
];
/** Jour courant à Paris, AAAA-MM-JJ. */
function parisToday(now = /* @__PURE__ */ new Date()) {
	return new Intl.DateTimeFormat("en-CA", {
		timeZone: "Europe/Paris",
		year: "numeric",
		month: "2-digit",
		day: "2-digit"
	}).format(now);
}
/** Version en vigueur d'un document à une date donnée. */
function versionInForce(document, today = parisToday()) {
	return LEGAL_VERSIONS.filter((v) => v.document === document && v.effectiveOn <= today).sort((a, b) => b.effectiveOn.localeCompare(a.effectiveOn))[0];
}
/** Version publiée mais pas encore en vigueur, s'il y en a une. */
function upcomingVersion(document, today = parisToday()) {
	return LEGAL_VERSIONS.find((v) => v.document === document && v.publishedOn <= today && v.effectiveOn > today) ?? null;
}
/** Date lisible en français (16 novembre 2026). */
function frenchDate(iso) {
	const [y, m, d] = iso.split("-").map(Number);
	return new Intl.DateTimeFormat("fr-FR", {
		day: "numeric",
		month: "long",
		year: "numeric",
		timeZone: "UTC"
	}).format(new Date(Date.UTC(y, m - 1, d)));
}
/**
* Lot J2b : plus proche date d'effet d'une version qui exige une acceptation
* expresse, ou null. Avant ce jour, la porte de réacceptation reste inerte
* (aucun fichier chargé, aucun appel réseau).
*/
function firstReacceptEffectiveOn() {
	return LEGAL_VERSIONS.filter((v) => v.requiresReaccept).map((v) => v.effectiveOn).sort()[0] ?? null;
}
/** Vrai si une version à réaccepter est entrée en vigueur (calcul local). */
function reacceptCheckDue(today = parisToday()) {
	const first = firstReacceptEffectiveOn();
	return first !== null && first <= today;
}
//#endregion
export { upcomingVersion as a, reacceptCheckDue as i, frenchDate as n, versionInForce as o, parisToday as r, LEGAL_VERSIONS as t };
