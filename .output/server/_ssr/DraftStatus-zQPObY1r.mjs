import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Check } from "../_libs/lucide-react31.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/DraftStatus-zQPObY1r.js
var import_jsx_runtime = require_jsx_runtime();
/**
* Indicateur discret de sauvegarde automatique locale.
*
* Trois états : au repos (rien), enregistrement en cours, brouillon enregistré.
*/
var formatTime = (ts) => new Date(ts).toLocaleTimeString("fr-FR", {
	hour: "2-digit",
	minute: "2-digit"
});
var DraftStatus = ({ state, savedAt, className = "" }) => {
	if (state === "idle") return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		role: "status",
		"aria-live": "polite",
		className: `flex items-center gap-1.5 text-xs text-muted-foreground ${className}`,
		children: state === "saving" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
			className: "h-3.5 w-3.5 animate-spin",
			"aria-hidden": "true"
		}), "Enregistrement du brouillon"] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
				className: "h-3.5 w-3.5 text-success",
				"aria-hidden": "true"
			}),
			"Brouillon enregistré",
			savedAt ? ` à ${formatTime(savedAt)}` : ""
		] })
	});
};
//#endregion
export { DraftStatus as t };
