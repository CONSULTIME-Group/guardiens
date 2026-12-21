import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { n as computeAffinityResultFull } from "./affinityScore-BKfYB9ND.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useAffinityWithShadow-BPf54xfY.js
var import_react = /* @__PURE__ */ __toESM(require_react());
/**
* Hook unifié pour calculer le score d'affinité ET tracker les impressions
* masquées (« shadow tracking ») sur TOUTES les surfaces.
*
* Centralise ce que faisait AffinitySection pour le détail d'annonce, afin
* que Search, Favoris et PublicProfile remontent aussi des données fiables
* dans AffinityPilotCard.
*
* Retourne :
*  - `full` : résultat complet (toujours, même masqué).
*  - `displayed` : commodité, `full?.displayed === true`.
*
* Le tracking « shadow » (displayed:false) est émis 1×/session/cible via
* sessionStorage, sans IntersectionObserver puisqu'il n'y a rien à observer.
* Le tracking « displayed:true » reste à la charge d'AffinityBadge quand on
* lui passe trackingContext + trackingId.
*/
function useAffinityWithShadow(owner, sitter, { context, targetId, enabled = true }) {
	const full = (0, import_react.useMemo)(() => {
		if (!enabled || !owner || !sitter) return null;
		return computeAffinityResultFull(owner, sitter);
	}, [
		enabled,
		owner,
		sitter
	]);
	const sentRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (!full || full.displayed) return;
		const key = `affinity:${context}:${targetId ?? "anon"}:hidden:${full.hiddenReason}:${full.score}`;
		if (sentRef.current === key) return;
		sentRef.current = key;
		try {
			if (sessionStorage.getItem(`impr:${key}`)) return;
			sessionStorage.setItem(`impr:${key}`, "1");
		} catch {}
		trackEvent("affinity_badge_seen", { metadata: {
			context,
			score: full.score,
			total: full.total,
			target_id: targetId ?? null,
			displayed: false,
			hidden_reason: full.hiddenReason
		} });
	}, [
		full,
		context,
		targetId
	]);
	return {
		full,
		displayed: !!full?.displayed
	};
}
//#endregion
export { useAffinityWithShadow as t };
