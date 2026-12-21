import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as CULTURAL_FACT_LIMITS } from "./whisper-types-DCr9BgeW.mjs";
import { c as buildUsageNudgeWhisper, i as buildCulturalFactWhisper, u as useAlma } from "./AlmaContext-3ziw3f-P.mjs";
import { n as humorShownThisVisit } from "./factSurfaces-D24jj2w1.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useAlmaCulturalFact-BC0ygLhc.js
var import_react = /* @__PURE__ */ __toESM(require_react());
/**
* useAlmaCulturalFact, Alma Pass 5, compagnon culturel.
*
* Appelle la RPC `get_alma_cultural_fact` et queue un whisper P3
* ("cultural_fact") si un fait est éligible. La RPC gère elle-même le
* cooldown 24h côté serveur (`alma_whisper_history`) : côté client on se
* contente d'un debounce par session/surface pour éviter les doublons.
*
* Aucune action si :
*  - pas d'utilisateur connecté
*  - fréquence Alma "silent"
*  - RPC renvoie null (cooldown ou aucun fait matching)
*/
var SESSION_QUEUED_KEY = "alma_cultural_fact_queued";
var SESSION_COUNT_KEY = "alma_cultural_fact_count";
var SESSION_LAST_AT_KEY = "alma_cultural_fact_last_at";
function useAlmaCulturalFact({ surface, context, enabled = true }) {
	const { user, activeRole } = useAuth();
	const { queueWhisper, frequency } = useAlma();
	const firedRef = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		if (!enabled) return;
		if (!user?.id) return;
		if (frequency === "silent") return;
		if (firedRef.current) return;
		const cfg = CULTURAL_FACT_LIMITS[frequency];
		if (cfg.maxPerSession === 0) return;
		try {
			const surfaceKey = `${SESSION_QUEUED_KEY}:${surface}`;
			if (sessionStorage.getItem(surfaceKey) === "1") return;
			if (Number(sessionStorage.getItem(SESSION_COUNT_KEY) || "0") >= cfg.maxPerSession) return;
			const lastAt = Number(sessionStorage.getItem(SESSION_LAST_AT_KEY) || "0");
			if (cfg.cooldownMs > 0 && lastAt > 0 && Date.now() - lastAt < cfg.cooldownMs) return;
		} catch {}
		let cancelled = false;
		firedRef.current = true;
		(async () => {
			try {
				const { data, error } = await supabase.rpc("get_alma_cultural_fact", {
					p_user_id: user.id,
					p_surface: surface,
					p_context: {
						...context ?? {},
						active_role: activeRole === "owner" ? "owner" : "sitter",
						humor_seen_this_visit: humorShownThisVisit()
					},
					p_frequency: frequency
				});
				if (cancelled || error || !data) return;
				const fact = data;
				if (!fact?.id || !fact?.content) return;
				const audience = activeRole === "owner" ? "owner" : "sitter";
				const whisper = fact.type === "usage_nudge" ? buildUsageNudgeWhisper({
					payload: {
						id: fact.id,
						type: "usage_nudge",
						content: fact.content,
						cta_label: fact.cta_label ?? null,
						cta_action: fact.cta_action ?? null
					},
					audience,
					surface
				}) : buildCulturalFactWhisper({
					fact,
					audience,
					surface,
					onSource: (url) => {
						try {
							trackEvent("alma_cultural_fact_action_clicked", { metadata: {
								fact_id: fact.id,
								source_url: url
							} });
						} catch {}
						try {
							window.open(url, "_blank", "noopener,noreferrer");
						} catch {}
					}
				});
				queueWhisper(whisper);
				try {
					sessionStorage.setItem(`${SESSION_QUEUED_KEY}:${surface}`, "1");
					const prev = Number(sessionStorage.getItem(SESSION_COUNT_KEY) || "0");
					sessionStorage.setItem(SESSION_COUNT_KEY, String(prev + 1));
					sessionStorage.setItem(SESSION_LAST_AT_KEY, String(Date.now()));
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
		frequency
	]);
}
//#endregion
export { useAlmaCulturalFact as t };
