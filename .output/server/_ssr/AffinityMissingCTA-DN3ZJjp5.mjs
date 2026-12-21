import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { t as Sparkles } from "../_libs/lucide-react143.mjs";
import { t as useImpressionOnce } from "./useImpressionOnce-Dm6_IMPQ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AffinityMissingCTA-DN3ZJjp5.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var SITTER_LABELS = {
	animal_types: "les animaux que vous acceptez",
	work_during_sit: "votre situation pendant la garde",
	sitter_type: "votre profil de gardien"
};
var OWNER_LABELS = {
	presence_expected: "votre présence attendue",
	preferred_sitter_types: "votre gardien idéal"
};
var AffinityMissingCTA = (props) => {
	const { side, profile, context, editHref, className, scope = "single" } = props;
	const missing = (0, import_react.useMemo)(() => {
		if (!profile) return [];
		const out = [];
		if (side === "sitter") {
			const p = profile;
			if (!p.animal_types?.length) out.push("animal_types");
			if (!p.work_during_sit) out.push("work_during_sit");
			if (!p.sitter_type) out.push("sitter_type");
		} else {
			const p = profile;
			if (!p.presence_expected) out.push("presence_expected");
			if (!p.preferred_sitter_types?.length) out.push("preferred_sitter_types");
		}
		return out;
	}, [profile, side]);
	const wrapRef = (0, import_react.useRef)(null);
	const dedupeKey = missing.length > 0 ? `affinity:${context}_missing:${side}:${missing.join(",")}` : null;
	const onSeen = (0, import_react.useCallback)(() => {
		trackEvent("affinity_badge_seen", { metadata: {
			context: `${context}_missing`,
			score: null,
			total: 0,
			missing,
			side
		} });
	}, [
		missing,
		context,
		side
	]);
	useImpressionOnce(wrapRef, dedupeKey, onSeen);
	if (missing.length === 0) return null;
	const labels = side === "sitter" ? SITTER_LABELS : OWNER_LABELS;
	const href = editHref ?? (side === "sitter" ? "/profile" : "/owner-profile?section=rules");
	const shown = missing.slice(0, 3).map((m) => labels[m]).filter(Boolean);
	const list = shown.length === 1 ? shown[0] : `${shown.slice(0, -1).join(", ")} et ${shown[shown.length - 1]}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
		ref: wrapRef,
		className: `rounded-xl border border-dashed border-primary/40 bg-primary/5 px-4 py-3 flex items-start gap-3 ${className ?? ""}`,
		"aria-label": "Compléter votre profil pour voir l'affinité",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {
				className: "h-5 w-5 text-primary shrink-0 mt-0.5",
				"aria-hidden": "true"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-medium text-foreground",
					children: "Activez votre score d'affinité"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs text-muted-foreground mt-0.5",
					children: [
						"Renseignez ",
						list,
						" pour voir votre compatibilité ",
						scope === "list" ? "sur chaque annonce" : "avec ce profil",
						"."
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				size: "sm",
				variant: "outline",
				className: "shrink-0",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: href,
					children: "Compléter"
				})
			})
		]
	});
};
//#endregion
export { AffinityMissingCTA as t };
