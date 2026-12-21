import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/TrustHaloAvatar-omrtnQEd.js
var import_jsx_runtime = require_jsx_runtime();
function computeTrustTier({ verified, avgRating, sitsCount }) {
	const v = !!verified;
	const r = typeof avgRating === "number" ? avgRating : 0;
	const c = typeof sitsCount === "number" ? sitsCount : 0;
	if (v && r >= 4.5 && c >= 5) return "elite";
	if (v || c >= 3) return "trusted";
	return "none";
}
function trustTierLabel(tier) {
	switch (tier) {
		case "elite": return "Confiance élevée";
		case "trusted": return "Vérifié";
		default: return "";
	}
}
var TrustHaloAvatar = ({ children, verified, avgRating, sitsCount, size = "h-11 w-11", shape = "round", className }) => {
	const tier = computeTrustTier({
		verified,
		avgRating,
		sitsCount
	});
	const radius = shape === "round" ? "rounded-full" : "rounded-xl";
	const ringClasses = (() => {
		if (tier === "elite") return "ring-2 ring-founder ring-offset-2 ring-offset-card";
		if (tier === "trusted") return "ring-2 ring-primary/40 ring-offset-1 ring-offset-card";
		return "ring-1 ring-border";
	})();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("relative shrink-0", size, className),
		"aria-label": tier !== "none" ? trustTierLabel(tier) : void 0,
		title: tier !== "none" ? trustTierLabel(tier) : void 0,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: cn("overflow-hidden", radius, size, ringClasses),
			children
		})
	});
};
//#endregion
export { TrustHaloAvatar as t };
