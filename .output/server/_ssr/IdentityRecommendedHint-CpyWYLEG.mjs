import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { t as ShieldCheck } from "../_libs/lucide-react139.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/IdentityRecommendedHint-CpyWYLEG.js
var import_jsx_runtime = require_jsx_runtime();
/**
* Encart discret « vérification d'identité recommandée » affiché sur
* les formulaires de publication et de réponse aux petites missions.
*
* Non bloquant, purement incitatif : la garde serveur ne l'exige pas.
*/
var IdentityRecommendedHint = ({ compact = false }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: `rounded-xl border border-info-border/60 bg-info-soft/60 px-3 py-2 flex items-start gap-2 ${compact ? "text-[11px]" : "text-xs"} text-info leading-relaxed`,
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
		className: "h-4 w-4 shrink-0 mt-0.5",
		"aria-hidden": "true"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "min-w-0",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "font-semibold",
				children: "Vérification d'identité recommandée."
			}),
			" ",
			"Non obligatoire, mais elle rassure les autres membres et fait grandir votre écusson de confiance.",
			" ",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/settings?section=security&src=mission_hint",
				className: "underline underline-offset-2 font-medium",
				children: "Vérifier mon identité"
			}),
			"."
		]
	})]
});
//#endregion
export { IdentityRecommendedHint as t };
