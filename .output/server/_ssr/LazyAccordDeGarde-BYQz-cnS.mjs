import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as lazyWithRetry } from "./lazyWithRetry-B5uZHtWX.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/LazyAccordDeGarde-BYQz-cnS.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot perf 6 : l'accord de garde ne s'affiche qu'à l'acceptation ou sur
* demande ; il ne part plus avec la messagerie ni avec la fiche d'annonce.
*/
var AccordDeGarde = lazyWithRetry(() => import("./AccordDeGarde-CBCL3IMc.mjs"), "AccordDeGarde");
function LazyAccordDeGarde(props) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
		fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "h-64 m-6 rounded-xl bg-muted/40 animate-pulse",
			"aria-hidden": "true"
		}),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccordDeGarde, { ...props })
	});
}
//#endregion
export { LazyAccordDeGarde as t };
