import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { t as BadgeCheck } from "../_libs/lucide-react10.mjs";
import { t as ShieldCheck } from "../_libs/lucide-react139.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ProAvatarBadge-DMehCnBN.js
var import_jsx_runtime = require_jsx_runtime();
/**
* Pastille de statut professionnel posée en coin bas droit d'un avatar.
* Verte si la pièce est validée, ambre si l'activité est seulement déclarée,
* rien dans les autres cas (aucun, en cours, refusé).
* Le conteneur de l'avatar doit être en position relative.
*/
var ProAvatarBadge = ({ status, size = "md", className }) => {
	if (status !== "verified" && status !== "declared") return null;
	const isVerified = status === "verified";
	const Icon = isVerified ? ShieldCheck : BadgeCheck;
	const label = isVerified ? "Professionnel animalier vérifié par Guardiens" : "Ce membre exerce à titre professionnel. Son activité n'a pas encore été vérifiée par Guardiens.";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		role: "img",
		"aria-label": label,
		title: label,
		className: cn("absolute bottom-0 right-0 inline-flex items-center justify-center rounded-full border-2 border-background shadow-sm", isVerified ? "bg-success text-success-foreground" : "bg-warning text-warning-foreground", size === "sm" ? "h-4 w-4" : "h-5 w-5", className),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
			className: size === "sm" ? "h-2.5 w-2.5" : "h-3 w-3",
			"aria-hidden": true
		})
	});
};
//#endregion
export { ProAvatarBadge as t };
