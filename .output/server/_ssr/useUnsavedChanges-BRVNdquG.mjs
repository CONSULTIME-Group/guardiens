import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useUnsavedChanges-BRVNdquG.js
var import_react = /* @__PURE__ */ __toESM(require_react());
/**
* Avertit l'utilisateur (popup natif du navigateur) avant qu'il ne quitte
* la page si des modifications n'ont pas été sauvegardées.
*
* Le message exact est imposé par le navigateur, on ne peut pas le
* personnaliser depuis JS, mais le simple fait de définir
* `event.returnValue` déclenche le dialogue de confirmation.
*/
function useUnsavedChanges(isDirty) {
	(0, import_react.useEffect)(() => {
		if (!isDirty) return;
		const handler = (e) => {
			e.preventDefault();
			e.returnValue = "";
		};
		window.addEventListener("beforeunload", handler);
		return () => window.removeEventListener("beforeunload", handler);
	}, [isDirty]);
}
//#endregion
export { useUnsavedChanges as t };
