import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { n as waitDictionary } from "./dictionaryGate-NQjFPG5-.mjs";
import { n as reloadOnceForStaleChunk } from "./staleChunk-BYtTq_5m.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/lazyWithRetry-B5uZHtWX.js
var import_react = /* @__PURE__ */ __toESM(require_react());
/**
* Wrapper autour de React.lazy qui :
* 1. Retente une fois en cas d'échec réseau transitoire
* 2. Si toujours en échec après un déploiement (chunk hash périmé),
*    recharge la page une seule fois. Lot F1 : l'ancienne fenêtre de 30 s
*    par route laissait un second chunk (AppLayout puis MessageBell)
*    échouer après rechargement, et les cloches utilisaient le lazy nu.
*    Un seul marqueur global de 60 s, partagé avec l'ErrorBoundary et
*    vite:preloadError (src/lib/staleChunk.ts).
*
* Le second paramètre (nom de chunk) est conservé pour la lisibilité des
* appels existants.
*/
function lazyWithRetry(load, _chunkName) {
	const factory = () => Promise.all([load(), waitDictionary()]).then(([m]) => {
		if (!m || !m.default) throw new Error("lazy module without default export");
		return m;
	});
	return (0, import_react.lazy)(async () => {
		try {
			return await factory();
		} catch {
			try {
				await new Promise((resolve) => setTimeout(resolve, 400));
				return await factory();
			} catch (error) {
				if (reloadOnceForStaleChunk()) return new Promise(() => {});
				throw error;
			}
		}
	});
}
//#endregion
export { lazyWithRetry as t };
