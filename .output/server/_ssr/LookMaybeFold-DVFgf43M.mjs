import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as LookFold } from "./LookFold-CeoG7Uzf.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/LookMaybeFold-DVFgf43M.js
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot LIS12 (14/12/2026, revue de tous les écrans au téléphone, lot B) : replie un bloc au
* téléphone avec l'allure, le laisse tel quel ailleurs. Le contenu reste dans la page.
*/
function LookMaybeFold({ on, id, title, sub, last = false, children }) {
	if (!on) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookFold, {
		id,
		title,
		sub,
		last,
		children
	});
}
//#endregion
export { LookMaybeFold as t };
