//#region node_modules/.nitro/vite/services/ssr/assets/almaVisitorSearch-CKx91u0X.js
/** Paramètre posé au retour d'inscription : l'alerte du secteur est créée une fois. */
var VISITOR_ALERT_PARAM = "alerte";
/** Destination de « Vous partez ? Publiez votre annonce » pour un visiteur. */
var VISITOR_OWNER_PUBLISH_SIGNUP_URL = `/inscription?role=owner&redirect=${encodeURIComponent("/sits/create")}`;
/** Lot RCH6 : « Publier ma garde » avec son origine mesurée (?via=), visiteur ou membre. */
function ownerPublishHref(isVisitor, via) {
	const target = `/sits/create?via=${via}`;
	return isVisitor ? `/inscription?role=owner&redirect=${encodeURIComponent(target)}` : target;
}
/**
* Recherche courante (chemin et requête), avec la zone quand elle diffère du
* rayon (la zone n'est pas recopiée dans l'URL par la recherche) et le
* marqueur de reprise de l'alerte.
*/
function visitorSearchRedirect(pathname, search, zoneMode) {
	const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
	if (zoneMode !== "france") params.set("zone", zoneMode);
	params.set(VISITOR_ALERT_PARAM, "1");
	return `${pathname && pathname.startsWith("/") ? pathname : "/annonces"}?${params.toString()}`;
}
/** « Recevoir les annonces de ce secteur » : inscription gardien, retour à la recherche. */
function visitorSectorSignupUrl(redirect) {
	return `/inscription?role=sitter&redirect=${encodeURIComponent(redirect)}`;
}
/**
* Carte Alma d'un profil public, visiteur : inscription avec le rôle attendu
* (propriétaire devant un gardien, gardien devant un propriétaire), retour au profil.
*/
function profileSignupHref(role, redirect) {
	return `/inscription?role=${role}&redirect=${encodeURIComponent(redirect)}`;
}
/** « Élargir à la région » n'a de sens que pour un rayon ou un département. */
function canExpandToRegion(zoneMode) {
	return zoneMode === "radius" || zoneMode === "dept";
}
/**
* Au retour d'inscription, l'alerte n'est créée que si la recherche porte une
* zone exploitable : une ville pour le rayon, sinon département ou France.
*/
function shouldResumeVisitorAlert(input) {
	if (!input.isMember || input.alertParam !== "1") return false;
	if (input.zoneMode === "radius" || input.zoneMode === "region") return input.city.trim().length > 0;
	return true;
}
//#endregion
export { profileSignupHref as a, visitorSectorSignupUrl as c, ownerPublishHref as i, VISITOR_OWNER_PUBLISH_SIGNUP_URL as n, shouldResumeVisitorAlert as o, canExpandToRegion as r, visitorSearchRedirect as s, VISITOR_ALERT_PARAM as t };
