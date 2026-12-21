import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { c as buildUsageNudgeWhisper, u as useAlma } from "./AlmaContext-3ziw3f-P.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useAlmaUsageNudge-DPXtEGBK.js
var import_react = /* @__PURE__ */ __toESM(require_react());
/**
* useAlmaUsageNudge, hook client Alma étape 1.
*
* Interroge la RPC `get_alma_usage_nudge` avec le role + state du user
* courant, puis queue un whisper de type "usage_nudge" (P2). Le scheduler
* décide s'il passe en tête (P2 > P3 cultural_fact) ou pas.
*
* Ciblage : n'invoque la RPC que si `enabled` est vrai, si le user est loggé
* et si la fréquence Alma n'est pas "silent". Les CTA sont résolus par
* `resolveAlmaCtaHref` côté AlmaWhisperOutlet, ne rien passer ici.
*/
var SESSION_KEY_PREFIX = "alma_usage_nudge_queued";
function useAlmaUsageNudge({ surface, role, state, enabled = true }) {
	const { user, activeRole } = useAuth();
	const { queueWhisper, frequency, verboseMode } = useAlma();
	const firedRef = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		if (!enabled) return;
		if (!user?.id) return;
		if (frequency === "silent" && !verboseMode) return;
		if (firedRef.current) return;
		try {
			const key = `${SESSION_KEY_PREFIX}:${surface}:${role}:${state}`;
			if (!verboseMode && sessionStorage.getItem(key) === "1") return;
			sessionStorage.setItem(key, "1");
		} catch {}
		let cancelled = false;
		firedRef.current = true;
		(async () => {
			try {
				const { data, error } = await supabase.rpc("get_alma_usage_nudge", {
					p_user_id: user.id,
					p_surface: surface,
					p_role: role,
					p_state: state,
					p_bypass_cooldown: verboseMode
				});
				if (cancelled || error || !data) return;
				const payload = data;
				if (!payload?.id || !payload?.content) return;
				const whisper = buildUsageNudgeWhisper({
					payload,
					audience: activeRole === "owner" ? "owner" : "sitter",
					surface
				});
				queueWhisper(whisper);
				try {
					trackEvent("alma_usage_nudge_seen", { metadata: {
						fact_id: payload.id,
						surface,
						cta_action: payload.cta_action ?? null
					} });
				} catch {}
			} catch {}
		})();
		return () => {
			cancelled = true;
		};
	}, [
		enabled,
		user?.id,
		surface,
		role,
		state,
		frequency,
		verboseMode
	]);
}
//#endregion
export { useAlmaUsageNudge as t };
