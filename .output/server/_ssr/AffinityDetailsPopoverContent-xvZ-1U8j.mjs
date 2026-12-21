import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as Sparkles } from "../_libs/lucide-react143.mjs";
import { n as AlertDescription, t as Alert } from "./alert-CYuC96MZ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AffinityDetailsPopoverContent-xvZ-1U8j.js
var import_jsx_runtime = require_jsx_runtime();
/**
* Contenu partagé du popover d'explication d'affinité.
* Utilisé par AffinityBadge (chip) ET AffinityRing (SitterMatchSection).
* Source unique de vérité pour l'explicabilité IA du score.
*
* DOCTRINE : le popover dit la vérité, toujours en voix produit.
*  - raisons positives : result.matched ;
*  - freins déclarés : result.explanation (« Préfère éviter les chats »,
*    « Ne déclare pas d'expérience avec vos animaux »…) ;
*  - sujets à discuter : result.notes.
* Jamais d'identifiant technique à l'écran.
*/
var AffinityDetailsPopoverContent = ({ result, displayScore }) => {
	const { activeRole } = useAuth();
	const shown = typeof displayScore === "number" && Number.isFinite(displayScore) ? Math.round(displayScore) : result.score;
	const reliability = !result.scoreReliable || result.total <= 3 ? "partial" : result.total >= 6 ? "complete" : "neutral";
	const profilePath = activeRole === "owner" ? "/owner-profile" : "/profile";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs font-semibold mb-1.5 text-foreground",
			children: result.scoreReliable ? `${shown}% de compatibilité${reliability === "partial" ? " (score partiel)" : ""}` : "Compatibilité en cours d'estimation"
		}),
		result.matched.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "space-y-0.5 mb-2",
			children: result.matched.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "text-xs text-muted-foreground leading-snug",
				children: ["· ", m]
			}, m))
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-muted-foreground mb-2",
			children: "Profils comparés"
		}),
		result.explanation.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "space-y-0.5 mb-2",
			children: result.explanation.map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "text-xs text-warning-foreground leading-snug",
				children: ["· ", e]
			}, e))
		}),
		result.notes.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "space-y-0.5 mb-2",
			children: result.notes.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "text-xs text-muted-foreground italic leading-snug",
				children: ["· ", n]
			}, n))
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "text-[11px] text-muted-foreground/80",
			children: [
				result.total,
				" critère",
				result.total > 1 ? "s" : "",
				" comparé",
				result.total > 1 ? "s" : "",
				" pour ce couple."
			]
		}),
		reliability === "partial" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Alert, {
			className: "mt-2 border-warning/40 bg-warning/5",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, {
				className: "text-[11px] leading-snug text-foreground",
				children: "Score partiel : certains critères ne sont pas encore mesurables (rythme de vie, langues, intérêts, ambiance foyer, besoins des animaux). Le score gagne en précision avec chaque champ complété, du vôtre comme de l'autre profil."
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: profilePath,
			onClick: (e) => e.stopPropagation(),
			className: "mt-2 inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-[11px] font-medium text-primary-foreground hover:bg-primary/90 transition-colors",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {
				className: "h-3 w-3",
				"aria-hidden": true
			}), "Compléter mon profil"]
		})] }),
		reliability === "complete" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 pt-2 border-t border-border text-[11px] font-medium text-success",
			children: "Score complet, très fiable."
		})
	] });
};
//#endregion
export { AffinityDetailsPopoverContent as t };
