import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { r as getAppQueryClient } from "./appQueryClient-4f2i5rmK.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { r as useQueryClient } from "../_libs/tanstack__react-query2.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useViewerOwnerForAffinity-DQiTOAk4.js
/**
* Charge une fois (par session) le profil propriétaire du visiteur connecté
* + ses animaux, pour permettre le calcul d'affinité côté propriétaire qui
* consulte un gardien (PublicSitterProfile, SearchOwner card, etc.).
*
* Cache module-level pour éviter une refetch par carte dans une liste.
*/
async function fetchOwnerWithPets(userId) {
	const readOwner = async () => {
		const { data, error } = await supabase.from("owner_profiles").select("*").eq("user_id", userId).maybeSingle();
		if (error) throw error;
		return {
			data: data ?? null,
			error: null
		};
	};
	const client = getAppQueryClient();
	const ownerPromise = (client ? client.fetchQuery({
		queryKey: ["my-owner-profile", userId],
		queryFn: readOwner,
		staleTime: 3e5
	}) : readOwner()).catch(() => ({
		data: null,
		error: null
	}));
	const [ownerRes, propsRes] = await Promise.all([ownerPromise, supabase.from("properties").select("car_required, pets(species, special_needs, breed)").eq("user_id", userId)]);
	if (!ownerRes.data) return null;
	const pets = (propsRes.data ?? []).flatMap((p) => p.pets ?? []);
	const car_required = (propsRes.data ?? []).some((p) => p.car_required === true);
	return {
		...ownerRes.data,
		pets,
		car_required,
		accepts_sitter_pets: null,
		accepts_sitter_children: null,
		distance_km: null
	};
}
var activeClient = null;
function useViewerOwnerForAffinity() {
	const { user } = useAuth();
	const userId = user?.id;
	activeClient = useQueryClient();
	const { data, isPending } = useQuery({
		queryKey: ["viewer-owner-affinity", userId],
		enabled: !!userId,
		staleTime: 3e5,
		gcTime: 18e5,
		refetchOnWindowFocus: false,
		queryFn: async () => {
			try {
				return await fetchOwnerWithPets(userId);
			} catch {
				return null;
			}
		}
	});
	return {
		owner: data ?? null,
		loading: !!userId && isPending
	};
}
/** Permet d'invalider le cache après une édition de profil/animaux. */
function clearViewerOwnerCache(userId) {
	if (!activeClient) return;
	if (userId) activeClient.removeQueries({ queryKey: ["viewer-owner-affinity", userId] });
	else activeClient.removeQueries({ queryKey: ["viewer-owner-affinity"] });
}
//#endregion
export { useViewerOwnerForAffinity as n, clearViewerOwnerCache as t };
