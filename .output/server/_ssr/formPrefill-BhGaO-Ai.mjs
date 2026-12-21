import { t as sanitizeUserTitle } from "./sanitizeTitle-CiYUc7Aw.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/formPrefill-BhGaO-Ai.js
/**
* Lot J2-A : préremplissage des formulaires de publication depuis l'adresse.
* Paramètres `titre`, `description`, `categorie`. Nettoyage : balises et
* caractères de contrôle retirés, espaces compactés, longueur plafonnée.
* La personne relit et publie elle même.
*/
function clean(raw, max, multiline) {
	if (!raw) return "";
	let s = raw.replace(/<[^>]*>/g, "").replace(/[<>]/g, "").replace(multiline ? /[\u0000-\u0009\u000B-\u001F\u007F]/g : /[\u0000-\u001F\u007F]/g, " ").replace(/[\u2014\u2013]/g, ",");
	s = multiline ? s.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim() : s.replace(/\s+/g, " ").trim();
	return s.slice(0, max).trim();
}
function readFormPrefill(params, limits) {
	const title = sanitizeUserTitle(clean(params.get("titre"), limits.titleMax, false)).slice(0, limits.titleMax);
	const description = clean(params.get("description"), limits.descriptionMax, true);
	const cat = (params.get("categorie") || "").trim();
	return {
		title,
		description,
		category: limits.categories && limits.categories.includes(cat) ? cat : null
	};
}
/** Lot A3 : origines de publication mesurées (liste fermée). */
var PUBLISH_VIA_VALUES = [
	"alma",
	"recherche_gardiens",
	"annonces",
	"ville",
	"guide"
];
/**
* Lot A3 : `?via=alma` posé par Alma sur /sits/create et
* /petites-missions/creer, repris dans l'événement de publication réussie.
* Toute autre valeur est ignorée.
*/
function readPublishVia(params) {
	const raw = (params.get("via") || "").trim();
	return PUBLISH_VIA_VALUES.includes(raw) ? raw : null;
}
//#endregion
export { readPublishVia as n, readFormPrefill as t };
