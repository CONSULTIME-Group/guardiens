import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useInventaireCounts-B2uxLsL6.js
var EMPTY = {
	cities_total: 0,
	places_total: 0,
	places_by_category: {},
	breeds_total: 0,
	breeds_by_species: {},
	generated_at: (/* @__PURE__ */ new Date()).toISOString()
};
function useInventaireCounts() {
	return useQuery({
		queryKey: ["inventaire-counts"],
		staleTime: 3e5,
		queryFn: async () => {
			const { data, error } = await supabase.rpc("get_inventaire_counts");
			if (error) {
				console.error("get_inventaire_counts error", error);
				return EMPTY;
			}
			return {
				...EMPTY,
				...data
			};
		}
	});
}
//#endregion
export { useInventaireCounts as t };
