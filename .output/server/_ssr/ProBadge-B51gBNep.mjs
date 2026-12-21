import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { t as BadgeCheck } from "../_libs/lucide-react10.mjs";
import { t as ShieldCheck } from "../_libs/lucide-react139.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ProBadge-B51gBNep.js
var import_jsx_runtime = require_jsx_runtime();
/**
* Pastille de statut professionnel affichée publiquement.
* Deux états visibles :
*  - verified : pièce validée par l'équipe (vert).
*  - declared : activité renseignée, pièce non fournie (ambre).
* Les statuts pending et rejected n'affichent rien publiquement.
*/
var ProBadge = ({ status, className, size = "md" }) => {
	if (status !== "verified" && status !== "declared") return null;
	const isVerified = status === "verified";
	const Icon = isVerified ? ShieldCheck : BadgeCheck;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: cn("inline-flex items-center gap-1 rounded-full font-body font-semibold tracking-wide border", isVerified ? "bg-success/15 text-success border-success/30" : "bg-warning/15 text-warning border-warning/40", size === "sm" ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-xs", className),
		title: isVerified ? "Professionnel animalier vérifié par Guardiens" : "Ce membre exerce à titre professionnel. Son activité n'a pas encore été vérifiée par Guardiens.",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
			className: size === "sm" ? "h-3 w-3" : "h-3.5 w-3.5",
			"aria-hidden": true
		}), isVerified ? "Pro vérifié" : "Pro déclaré"]
	});
};
//#endregion
export { ProBadge as t };
