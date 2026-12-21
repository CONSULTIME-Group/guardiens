import { r as toast } from "../_libs/sonner.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/readError-XAr8jo_E.js
/**
* Lot A10, règle transverse de l'admin : une lecture en échec s'affiche
* comme une erreur visible, jamais comme 0 ni comme une liste vide.
*/
var UNAVAILABLE_LABEL = "Chiffre indisponible";
var shown = /* @__PURE__ */ new Set();
/** Toast unique par contexte tant que la page reste ouverte. */
function reportAdminReadError(context, error) {
	if (typeof console !== "undefined") console.warn(`[admin] ${context}`, error);
	if (shown.has(context)) return;
	shown.add(context);
	toast.error(UNAVAILABLE_LABEL, { description: context });
}
//#endregion
export { reportAdminReadError as n, UNAVAILABLE_LABEL as t };
