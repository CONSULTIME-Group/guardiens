import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/UrlFilterNotice-JS6KBHEz.js
var import_jsx_runtime = require_jsx_runtime();
/**
* Bandeau des filtres passés dans l'URL (?user=, ?sit=, ?id=...).
* Un identifiant qui ne correspond à rien produit un message clair,
* jamais une liste vide silencieuse. « Retirer le filtre » nettoie l'URL.
*/
function UrlFilterNotice({ label, notFound, notFoundText, onClear }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		role: "status",
		className: "flex flex-wrap items-center justify-between gap-3 rounded-lg border px-4 py-3 text-sm " + (notFound ? "border-destructive/40 bg-destructive/5 text-destructive" : "border-border bg-muted/40 text-foreground"),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: notFound ? notFoundText : label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			variant: "outline",
			size: "sm",
			onClick: onClear,
			children: "Retirer le filtre"
		})]
	});
}
//#endregion
export { UrlFilterNotice as t };
