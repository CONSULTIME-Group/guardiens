import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { i as fetchMyProfile, m as useAuth, u as patchMyProfileCache } from "./AuthContext-DiC29hUm.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useAlmaHidden-CU0AV1TH.js
var import_react = /* @__PURE__ */ __toESM(require_react());
/**
* useAlmaHidden, préférence utilisateur "Alma masquée".
*
* Lit et met à jour la colonne `profiles.alma_hidden`. Quand true, le dock
* Alma disparaît complètement de l'UI. Réversible depuis Réglages > Alma.
*/
function useAlmaHidden() {
	const { user } = useAuth();
	const [hidden, setHiddenState] = (0, import_react.useState)(false);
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
			const raw = data?.alma_hidden;
			setHiddenState(raw === true);
			setLoading(false);
		})();
		return () => {
			cancelled = true;
		};
	}, [user?.id]);
	const setHidden = async (v) => {
		if (!user?.id) return;
		setHiddenState(v);
		await supabase.from("profiles").update({ alma_hidden: v }).eq("id", user.id);
		patchMyProfileCache(user.id, { alma_hidden: v });
	};
	return {
		hidden,
		loading,
		setHidden
	};
}
//#endregion
export { useAlmaHidden as t };
