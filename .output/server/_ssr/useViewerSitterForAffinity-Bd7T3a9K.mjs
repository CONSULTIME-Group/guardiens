import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useViewerSitterForAffinity-Bd7T3a9K.js
var import_react = /* @__PURE__ */ __toESM(require_react());
/**
* Charge une fois (par session) le profil gardien du visiteur connecté,
* pour permettre le calcul d'affinité côté gardien qui consulte une annonce
* ou la vue publique d'un sit (PublicSitView, etc.).
*
* Symétrique de useViewerOwnerForAffinity. Cache module-level pour éviter
* une refetch par carte dans une liste.
*/
var cache = /* @__PURE__ */ new Map();
async function fetchSitter(userId) {
	const { data } = await supabase.from("sitter_profiles").select("experience_years, life_pace, lifestyle, availability_during, has_vehicle, has_license, languages, interests, work_during_sit, sensitivities, animal_types, sitter_type, travels_with_children, travels_with_own_animals, special_animal_skills, farm_animals_ok").eq("user_id", userId).maybeSingle();
	if (!data) return null;
	return data;
}
function useViewerSitterForAffinity() {
	const { user } = useAuth();
	const [state, setState] = (0, import_react.useState)({
		sitter: null,
		loading: !!user
	});
	(0, import_react.useEffect)(() => {
		if (!user) {
			setState({
				sitter: null,
				loading: false
			});
			return;
		}
		let cancelled = false;
		let p = cache.get(user.id);
		if (!p) {
			p = fetchSitter(user.id);
			cache.set(user.id, p);
		}
		setState((s) => ({
			...s,
			loading: true
		}));
		p.then((sitter) => {
			if (!cancelled) setState({
				sitter,
				loading: false
			});
		}).catch(() => {
			if (!cancelled) setState({
				sitter: null,
				loading: false
			});
		});
		return () => {
			cancelled = true;
		};
	}, [user]);
	return state;
}
//#endregion
export { useViewerSitterForAffinity as t };
