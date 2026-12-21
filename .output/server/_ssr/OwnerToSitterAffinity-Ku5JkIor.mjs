import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as AffinityMissingCTA } from "./AffinityMissingCTA-DN3ZJjp5.mjs";
import { n as useViewerOwnerForAffinity } from "./useViewerOwnerForAffinity-DQiTOAk4.mjs";
import { t as AffinityBadge } from "./AffinityBadge-Uvha1dsU.mjs";
import { t as useAffinityWithShadow } from "./useAffinityWithShadow-BPf54xfY.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/OwnerToSitterAffinity-Ku5JkIor.js
var import_jsx_runtime = require_jsx_runtime();
/**
* Affinité côté PROPRIÉTAIRE consultant un GARDIEN.
*
* Symétrique d'AffinitySection (sitter → owner). Utilisé sur :
*  - PublicSitterProfile (page profil gardien)
*  - SearchOwner (cartes gardiens dans la liste)
*
* Charge le profil owner du visiteur via cache module-level, calcule le score
* avec shadow tracking, rend AffinityBadge ou AffinityMissingCTA(side="owner").
*/
var OwnerToSitterAffinity = ({ sitterProfile, context, targetId, size = "md", showCta = true, scope = "single", caption, variant = "numeric", fallbackLabel, displayKey = "sortScore", className }) => {
	const { owner, loading } = useViewerOwnerForAffinity();
	const { full, displayed } = useAffinityWithShadow(owner, sitterProfile, {
		context,
		targetId,
		enabled: !loading && !!owner && !!sitterProfile
	});
	if (loading) return null;
	if (!full) {
		if (showCta && owner) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AffinityMissingCTA, {
				side: "owner",
				profile: owner,
				context,
				scope
			})
		});
		if (fallbackLabel) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: `inline-flex items-center rounded-full border border-border bg-muted/60 px-2 py-0.5 text-[11px] font-medium text-muted-foreground ${className ?? ""}`,
			title: "Complétez votre profil pour révéler le score d'affinité.",
			children: fallbackLabel
		});
		return null;
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `flex items-center gap-2 ${className ?? ""}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AffinityBadge, {
			result: full,
			size,
			variant,
			trackingContext: context,
			trackingId: targetId,
			displayScore: displayKey === "score" ? full.score : full.sortScore
		}), caption && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-xs text-muted-foreground",
			children: caption
		})]
	});
};
//#endregion
export { OwnerToSitterAffinity as t };
