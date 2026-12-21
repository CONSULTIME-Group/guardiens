import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Check } from "../_libs/lucide-react31.mjs";
import { t as avatarImageUrl } from "./storageImage-nyidlxFN.mjs";
import { t as PERIOD_BUTTONS } from "./owner-departure-logic-ZV-uBsJ1.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/DepartureParts-DwJ_wTvQ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Question « Vous partez quand ? » (lot N4), ré-exportation de la logique
* partagée avec les fonctions serveur, plus l'appel à la fonction ma-periode.
*/
async function callMaPeriode(body) {
	const { data, error } = await supabase.functions.invoke("ma-periode", { body });
	if (error) {
		const ctx = error.context;
		try {
			return ctx ? await ctx.json() : {
				ok: false,
				reason: "error"
			};
		} catch {
			return {
				ok: false,
				reason: "error"
			};
		}
	}
	return data;
}
/** Briques partagées page « C'est noté » et carte Alma (lot N4). */
var PeriodChoices = ({ onPick, busy, variant = "stack" }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: cn(variant === "stack" ? "flex flex-col gap-[10px]" : "flex flex-wrap gap-[8px]"),
	"data-testid": "period-choices",
	children: PERIOD_BUTTONS.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		disabled: busy,
		onClick: () => onPick(b.period),
		className: cn("min-h-[46px] rounded-full px-5 text-[15px] font-semibold transition-opacity disabled:opacity-60", variant === "stack" && "w-full", b.period === "noel" && "bg-primary text-primary-foreground", b.period !== "noel" && b.period !== "plus_tard" && "border-[1.5px] border-border bg-card text-foreground", b.period === "plus_tard" && "border-[1.5px] border-dashed border-border bg-card font-medium text-muted-foreground"),
		children: b.label
	}, b.period))
});
var ProgressBar = ({ percent }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: "h-[8px] w-full overflow-hidden rounded-full bg-muted",
	role: "progressbar",
	"aria-valuenow": percent,
	"aria-valuemin": 0,
	"aria-valuemax": 100,
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "h-full rounded-full bg-primary",
		style: { width: `${percent}%` }
	})
});
var ReadinessList = ({ readiness }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
	className: "mt-4 space-y-[10px]",
	"data-testid": "readiness-list",
	children: readiness.items.map((it) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
		className: "flex items-center gap-3 text-[15px]",
		"data-done": it.done,
		children: [it.done ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "flex h-[24px] w-[24px] shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
				className: "h-[14px] w-[14px]",
				"aria-hidden": "true"
			})
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "h-[24px] w-[24px] shrink-0 rounded-full border-[1.5px] border-secondary",
			"aria-hidden": "true"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: cn(it.done ? "text-muted-foreground" : "font-semibold text-foreground"),
			children: it.label
		})]
	}, it.key))
});
/** Photo du gardien, ou initiale sur fond vert pâle si la photo manque ou ne charge pas. */
var SitterAvatar = ({ s, size = 32, className }) => {
	const [broken, setBroken] = (0, import_react.useState)(false);
	const style = {
		width: size,
		height: size
	};
	if (s.avatarUrl && !broken) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src: avatarImageUrl(s.avatarUrl, size * 2),
		alt: "",
		style,
		onError: () => setBroken(true),
		className: cn("shrink-0 rounded-full object-cover", className),
		loading: "lazy"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		style,
		"data-testid": "sitter-initial",
		className: cn("flex shrink-0 items-center justify-center rounded-full bg-primary/15 font-heading text-[13px] text-primary", className),
		children: (s.firstName.charAt(0) || "G").toUpperCase()
	});
};
var Faces = ({ sitters }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: "flex -space-x-2",
	children: sitters.slice(0, 3).map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SitterAvatar, {
		s,
		className: "border-2 border-card"
	}, s.id))
});
/** Les trois gardiens les plus proches : avatar, prénom, distance. Rien si la liste est vide. */
var NearbyList = ({ sitters }) => {
	const shown = sitters.filter((s) => s.firstName).slice(0, 3);
	if (shown.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "mt-3 flex flex-wrap gap-4",
		"data-testid": "noted-nearby-list",
		children: shown.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
			className: "flex items-center gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SitterAvatar, {
				s,
				size: 40
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "text-[14px] leading-tight",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block font-semibold text-foreground",
					children: s.firstName
				}), typeof s.distanceKm === "number" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "block text-muted-foreground",
					children: [
						"à ",
						s.distanceKm,
						" km"
					]
				})]
			})]
		}, s.id))
	});
};
//#endregion
export { ReadinessList as a, ProgressBar as i, NearbyList as n, callMaPeriode as o, PeriodChoices as r, Faces as t };
