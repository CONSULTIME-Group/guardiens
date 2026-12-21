import { r as __exportAll } from "../_runtime.mjs";
import { i as __exportAll$1 } from "./heroBank-Cw4tEII8.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/appQueryClient-4f2i5rmK.js
var appQueryClient_4f2i5rmK_exports = /* @__PURE__ */ __exportAll({
	a: () => registerAppQueryClient,
	i: () => onAppQueryCacheClear,
	n: () => clearAppQueryCache,
	r: () => getAppQueryClient,
	t: () => appQueryClient_exports
});
var appQueryClient_exports = /* @__PURE__ */ __exportAll$1({
	clearAppQueryCache: () => clearAppQueryCache,
	getAppQueryClient: () => getAppQueryClient,
	onAppQueryCacheClear: () => onAppQueryCacheClear,
	registerAppQueryClient: () => registerAppQueryClient
});
/**
* Référence au QueryClient de l'application, pour les modules hors arbre
* React Query (AuthContext). La déconnexion vide tout le cache : aucune
* donnée d'un compte (pastilles admin comprises) ne survit au suivant.
*/
var appQueryClient = null;
function registerAppQueryClient(client) {
	appQueryClient = client;
}
var clearHooks = [];
/** Caches hors React Query à vider avec lui (lot P1b). */
function onAppQueryCacheClear(fn) {
	clearHooks.push(fn);
}
function clearAppQueryCache() {
	appQueryClient?.clear();
	clearHooks.forEach((fn) => {
		try {
			fn();
		} catch {}
	});
}
function getAppQueryClient() {
	return appQueryClient;
}
//#endregion
export { registerAppQueryClient as a, onAppQueryCacheClear as i, clearAppQueryCache as n, getAppQueryClient as r, appQueryClient_4f2i5rmK_exports as t };
