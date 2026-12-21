import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { t as AffinityMissingCTA } from "./AffinityMissingCTA-DN3ZJjp5.mjs";
import { t as AffinityBadge } from "./AffinityBadge-Uvha1dsU.mjs";
import { t as useAffinityWithShadow } from "./useAffinityWithShadow-BPf54xfY.mjs";
import { t as AlmaBubble } from "./AlmaBubble-CoBQSNt3.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AffinitySection-DqvXm-gC.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Alma Pass 1, Chantier 5
* CTA "Comprendre mon score" affiché à côté du badge d'affinité.
* Sur clic, appelle `explain-affinity-score` et affiche l'explication
* narrative (matched + missing avec suggestions actionnables) dans un AlmaBubble.
*/
function AlmaAffinityExplain({ audience, mode, result, context, targetId }) {
	const [open, setOpen] = (0, import_react.useState)(false);
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const [data, setData] = (0, import_react.useState)(null);
	const handleClick = async () => {
		trackEvent("alma_affinity_explain_clicked", {
			source: context,
			metadata: {
				sit_id: targetId,
				score: result.score
			}
		});
		setOpen(true);
		if (data) return;
		setLoading(true);
		setError(null);
		try {
			const { data: resp, error: fnError } = await supabase.functions.invoke("explain-affinity-score", { body: {
				mode,
				score: result.score,
				total: result.total,
				matched: (result.matched || []).map((label) => ({ label })),
				missing: []
			} });
			if (fnError) throw fnError;
			setData(resp);
			trackEvent("alma_affinity_explanation_seen", { metadata: {
				mode,
				sit_id: targetId
			} });
		} catch (e) {
			setError(e instanceof Error ? e.message : "Alma n'a pas pu formuler l'explication pour le moment.");
		} finally {
			setLoading(false);
		}
	};
	if (!open) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		onClick: handleClick,
		className: "text-xs font-medium text-primary hover:underline",
		children: "Comprendre mon score"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlmaBubble, {
		audience,
		variant: "inline",
		loading,
		onDismiss: () => setOpen(false),
		title: `Votre affinité, ${result.score}%`,
		children: error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-destructive",
			children: error
		}) : data ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-3",
			children: [data.matched_narratives.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1",
				children: "Ce qui matche"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "space-y-1",
				children: data.matched_narratives.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "text-sm",
					children: ["· ", n.text]
				}, n.label))
			})] }), data.missing_narratives.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1",
				children: "À compléter"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "space-y-2",
				children: data.missing_narratives.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: n.text }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-1 flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-muted-foreground",
							children: n.suggestion
						}), n.field_to_update && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							size: "sm",
							variant: "outline",
							onClick: () => trackEvent("alma_affinity_profile_action_clicked", { metadata: { target_field: n.field_to_update ?? null } }),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: "/profile",
								children: "Compléter"
							})
						})]
					})]
				}, n.label))
			})] })]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted-foreground",
			children: "Alma prépare votre explication…"
		})
	});
}
/**
* Section d'affinité affichée côté gardien sur une annonce.
*
* Encapsule :
*  - le calcul du score (via `useAffinityWithShadow`, qui gère aussi le
*    tracking « shadow » des impressions masquées),
*  - le rendu du badge (auto-tracking « displayed » via IntersectionObserver),
*  - le CTA contextuel quand le score n'est pas calculable et que le profil
*    du visiteur peut être complété,
*  - le CTA Alma « Comprendre mon score » (Chantier 5) qui déplie une bulle
*    narrative reformulant chaque critère.
*/
var AffinitySection = ({ sitterProfile, ownerProfile, pets, context, targetId, showCtaForSitter = true }) => {
	const { full, displayed } = useAffinityWithShadow(ownerProfile ? {
		...ownerProfile,
		pets: pets || []
	} : null, sitterProfile, {
		context,
		targetId,
		enabled: !!sitterProfile && !!ownerProfile
	});
	if (!full) {
		if (showCtaForSitter && sitterProfile) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-3",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AffinityMissingCTA, {
				side: "sitter",
				profile: sitterProfile,
				context
			})
		});
		return null;
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mt-3 space-y-2",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-2 flex-wrap",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AffinityBadge, {
					result: full,
					size: "md",
					trackingContext: context,
					trackingId: targetId
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-xs text-muted-foreground",
					children: "Votre affinité avec ce propriétaire"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlmaAffinityExplain, {
					audience: "sitter",
					mode: "sitter_view",
					result: full,
					context,
					targetId
				})
			]
		})
	});
};
//#endregion
export { AffinitySection as t };
