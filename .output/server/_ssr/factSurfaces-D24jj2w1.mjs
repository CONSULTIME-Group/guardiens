//#region node_modules/.nitro/vite/services/ssr/assets/factSurfaces-D24jj2w1.js
var HUMOR_FACT_TYPE = "animal_humor";
var HUMOR_SESSION_KEY = "alma_humor_shown_visit";
/** Une blague a-t-elle déjà été montrée pendant cette visite (onglet) ? */
function humorShownThisVisit() {
	try {
		return sessionStorage.getItem(HUMOR_SESSION_KEY) === "1";
	} catch {
		return false;
	}
}
/** Note qu'une blague vient d'être montrée à l'écran. */
function markHumorShown() {
	try {
		sessionStorage.setItem(HUMOR_SESSION_KEY, "1");
	} catch {}
}
//#endregion
export { humorShownThisVisit as n, markHumorShown as r, HUMOR_FACT_TYPE as t };
