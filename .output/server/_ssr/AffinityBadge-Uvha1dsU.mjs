import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { n as PopoverContent, r as PopoverTrigger, t as Popover } from "./popover-Bj1dH3EN.mjs";
import { t as useImpressionOnce } from "./useImpressionOnce-Dm6_IMPQ.mjs";
import { t as AffinityDetailsPopoverContent } from "./AffinityDetailsPopoverContent-xvZ-1U8j.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AffinityBadge-Uvha1dsU.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Badge d'affinité propriétaire ↔ gardien.
*
* DOCTRINE (lot affinité août 2026) : ON TRIE, ON N'ÉLIMINE JAMAIS.
* Le chip est TOUJOURS rendu dès qu'un résultat existe :
*  - le chiffre s'affiche si `result.scoreReliable` (assez de critères,
*    dont au moins un critère dur), sinon le chip invite à compléter ;
*  - une incompatibilité déclarée (allergie, refus) n'efface pas le score :
*    le ton devient neutre et le popover liste les freins en clair.
*
* Les seuils 60/80 sont des seuils de MISE EN AVANT (highlight), jamais
* d'affichage : ils choisissent un ton visuel fort ou la variante
* « semantic », sans masquer quoi que ce soit en dessous.
*
* Interaction : Popover (clic), pour fonctionner aussi bien tactile que
* desktop. Un Tooltip Radix classique ne s'ouvre pas au tap mobile, ce qui
* rendait le badge purement décoratif sur petit écran.
*
* Tracking : si `trackingContext` est fourni, le badge déclenche un event
* `affinity_badge_seen` UNE seule fois par session (dédup via
* `useImpressionOnce`) quand il devient visible à l'écran.
*/
function shownScore(result, displayScore) {
	return typeof displayScore === "number" && Number.isFinite(displayScore) ? Math.round(displayScore) : result.score;
}
function tone(result, shown) {
	if (result.hasDeclaredIncompatibility) return "bg-muted text-muted-foreground border-border";
	if (shown >= 80) return "bg-success/15 text-success border-success/30";
	if (shown >= 60) return "bg-primary/10 text-primary border-primary/25";
	return "bg-muted text-muted-foreground border-border";
}
function semanticLabel(result, shown) {
	if (!result.scoreReliable || result.hasDeclaredIncompatibility) return null;
	if (shown >= 80) return "Très compatible";
	if (shown >= 60) return "Compatible";
	return null;
}
var AffinityBadge = ({ result, size = "md", className, trackingContext, trackingId, variant = "numeric", displayScore }) => {
	const wrapRef = (0, import_react.useRef)(null);
	const dedupeKey = trackingContext && result ? `affinity:${trackingContext}:${trackingId ?? "anon"}:${result.score}` : null;
	const onSeen = (0, import_react.useCallback)(() => {
		if (!trackingContext || !result) return;
		trackEvent("affinity_badge_seen", { metadata: {
			context: trackingContext,
			score: result.score,
			total: result.total,
			target_id: trackingId ?? null,
			displayed: true
		} });
	}, [
		trackingContext,
		trackingId,
		result
	]);
	useImpressionOnce(wrapRef, dedupeKey, onSeen);
	if (!result) return null;
	const shown = shownScore(result, displayScore);
	const label = variant === "semantic" ? semanticLabel(result, shown) : null;
	if (variant === "semantic" && !label) return null;
	const sizing = size === "sm" ? "text-[11px] px-2 py-0.5" : "text-xs px-2.5 py-1";
	const blockLink = (e) => {
		e.preventDefault();
		e.stopPropagation();
	};
	const numericText = result.scoreReliable ? `${shown}% d'affinité` : "Affinité en cours";
	const displayText = variant === "semantic" ? label : numericText;
	const ariaLabel = variant === "semantic" ? `${label} (${shown}% d'affinité), voir le détail` : result.scoreReliable ? `Affinité ${shown}% (${result.total} critère${result.total > 1 ? "s" : ""} comparé${result.total > 1 ? "s" : ""}), voir le détail` : `Affinité en cours d'estimation (${result.total} critères comparés), voir le détail`;
	const reliability = !result.scoreReliable || result.total <= 3 ? "partial" : result.total >= 6 ? "complete" : "neutral";
	const chipClass = "text-[10px] font-medium px-2 py-0.5 rounded-full leading-none";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Popover, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		onClick: blockLink,
		className: "inline-flex items-center gap-1.5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PopoverTrigger, {
				asChild: true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					ref: wrapRef,
					type: "button",
					className: cn("inline-flex items-center gap-1 rounded-full border font-semibold leading-none cursor-pointer", "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1", sizing, tone(result, shown), className),
					"aria-label": ariaLabel,
					children: [variant === "semantic" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": true,
						className: "mr-0.5 opacity-70",
						children: "✦"
					}), displayText]
				})
			}),
			variant === "numeric" && reliability === "partial" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: cn(chipClass, "bg-warning/10 text-warning-foreground border border-warning/30"),
				children: "Score partiel"
			}),
			variant === "numeric" && reliability === "complete" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: cn(chipClass, "bg-success/10 text-success border border-success/30"),
				children: "Score complet"
			})
		]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PopoverContent, {
		side: "bottom",
		align: "center",
		sideOffset: 6,
		avoidCollisions: true,
		collisionPadding: 12,
		className: "w-[300px] p-3 z-50",
		onOpenAutoFocus: (e) => e.preventDefault(),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AffinityDetailsPopoverContent, {
			result,
			displayScore: shown
		})
	})] });
};
//#endregion
export { AffinityBadge as t };
