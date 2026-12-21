import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { i as fetchMyProfile, m as useAuth, u as patchMyProfileCache } from "./AuthContext-DiC29hUm.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useAlmaFrequency-B7Avl2h-.js
var import_react = /* @__PURE__ */ __toESM(require_react());
/**
* useAlmaFrequency, lit la préférence `profiles.alma_frequency` de l'utilisateur.
*
* Valeurs : "silent" (Alma ne parle jamais spontanément), "balanced" (défaut),
* "talkative" (Alma parle davantage, cross-page whispers, activé en Pass 4).
*
* Retourne "balanced" tant que la valeur n'est pas chargée, pour ne pas masquer
* l'UI par défaut. `silent` = kill switch dur pour toutes les bulles proactives.
*/
function useAlmaFrequency() {
	const { user } = useAuth();
	const [frequency, setFrequencyState] = (0, import_react.useState)("balanced");
	const [loading, setLoading] = (0, import_react.useState)(true);
	(0, import_react.useEffect)(() => {
		if (!user?.id) {
			setLoading(false);
			return;
		}
		let cancelled = false;
		(async () => {
			const { data } = await fetchMyProfile(user.id);
			if (cancelled) return;
			const raw = data?.alma_frequency;
			if (raw === "silent" || raw === "low" || raw === "balanced" || raw === "talkative") setFrequencyState(raw);
			setLoading(false);
		})();
		return () => {
			cancelled = true;
		};
	}, [user?.id]);
	const setFrequency = async (f) => {
		if (!user?.id) return;
		setFrequencyState(f);
		await supabase.from("profiles").update({ alma_frequency: f }).eq("id", user.id);
		patchMyProfileCache(user.id, { alma_frequency: f });
	};
	return {
		frequency,
		loading,
		setFrequency
	};
}
//#endregion
export { useAlmaFrequency as t };
