import { a as petSpeciesCountLabel } from "./petLabels-DCdS3d38.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/itemListFacts-C5qIaVlg.js
/**
* Lot RCH4 (14/11/2026) : « Publiée il y a 2 jours », sans dépendance (la vue
* de démarrage de /annonces l'emploie aussi). Null sans date valide.
*/
function publishedAgoLabel(iso, now = /* @__PURE__ */ new Date()) {
	if (!iso) return null;
	const at = new Date(iso);
	if (isNaN(at.getTime())) return null;
	const minutes = Math.max(1, Math.floor((now.getTime() - at.getTime()) / 6e4));
	const unit = (n, one, many) => `${n} ${n > 1 ? many : one}`;
	let span;
	if (minutes < 60) span = unit(minutes, "minute", "minutes");
	else if (minutes < 1440) span = unit(Math.floor(minutes / 60), "heure", "heures");
	else if (minutes < 43200) span = unit(Math.floor(minutes / 1440), "jour", "jours");
	else if (minutes < 525600) span = unit(Math.floor(minutes / 43200), "mois", "mois");
	else span = unit(Math.floor(minutes / 525600), "an", "ans");
	return `Publiée il y a ${span}`;
}
/** « Nouvelle » : publiée depuis moins de 48 heures. */
function isNewlyPublished(iso, now = /* @__PURE__ */ new Date()) {
	if (!iso) return false;
	const at = new Date(iso);
	if (isNaN(at.getTime())) return false;
	return now.getTime() - at.getTime() < 1728e5;
}
var GLOBAL = "__GUARDIENS_LISTINGS__";
var KEYS = [
	"open",
	"closed",
	"owners",
	"gallery",
	"pets",
	"reviews",
	"badges",
	"ownerProfs"
];
function isListingsPrefetch(v) {
	if (!v || typeof v !== "object") return false;
	return KEYS.every((k) => Array.isArray(v[k]));
}
/**
* Reprend les lectures lancées par le HTML, une seule fois. `eligible` dit si
* la recherche courante est celle que le HTML a lue (visiteur, mode public,
* sans dates).
*/
async function takeListingsPrefetch(eligible) {
	if (typeof window === "undefined") return null;
	const w = window;
	const slot = w[GLOBAL];
	if (!slot) return null;
	w[GLOBAL] = null;
	if (!eligible || typeof slot.at !== "number" || Date.now() - slot.at > 6e4) return null;
	try {
		const v = await slot.p;
		return isListingsPrefetch(v) ? v : null;
	} catch {
		return null;
	}
}
/**
* Lot perf 4 : retire le premier affichage de /annonces posé avant le code
* (src/boot/bootListingsEntry.ts). Sans effet s'il n'existe pas.
*/
function endBootListings() {
	if (typeof window === "undefined") return;
	try {
		window.__guardiensBootListingsDone?.();
	} catch {}
}
/**
* Lot perf 4 : compteurs posés par le premier affichage, repris par
* PublicListings pour que la vraie page s'ouvre avec les mêmes lignes (aucun
* saut au relais). null si absents ou anciens.
*/
function takeBootListingsCounts() {
	if (typeof window === "undefined") return null;
	const c = window.__GUARDIENS_LISTINGS_COUNTS__;
	if (!c || typeof c.at !== "number" || Date.now() - c.at > 6e4) return null;
	return [
		"openCount",
		"citiesCount",
		"intlCount"
	].every((k) => Number.isInteger(c[k]) && c[k] >= 0) ? {
		openCount: c.openCount,
		citiesCount: c.citiesCount,
		intlCount: c.intlCount
	} : null;
}
/**
* Lot RCH7 (14/11/2026) : faits d'une garde repris dans l'ItemList de
* /annonces (« 2 chats · Chazay-d'Azergues »). Seulement ce que la carte affiche.
*/
function itemListPlace(sit) {
	return String(sit?.locationCity ?? sit?.city ?? "").trim() || null;
}
function itemListSpecies(sit) {
	const groups = {};
	(sit?.pets || []).forEach((p) => {
		if (p?.species) groups[p.species] = (groups[p.species] || 0) + 1;
	});
	return Object.entries(groups).map(([sp, n]) => petSpeciesCountLabel(sp, n)).filter(Boolean).join(", ") || null;
}
function itemListDescription(item) {
	const parts = [item.species, item.place].filter((v) => !!v && v.trim().length > 0);
	return parts.length > 0 ? parts.join(" · ") : null;
}
//#endregion
export { itemListPlace as a, takeBootListingsCounts as c, itemListDescription as i, takeListingsPrefetch as l, isListingsPrefetch as n, itemListSpecies as o, isNewlyPublished as r, publishedAgoLabel as s, endBootListings as t };
