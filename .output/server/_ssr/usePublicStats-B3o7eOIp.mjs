import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/usePublicStats-B3o7eOIp.js
var EMPTY = {
	total_inscrits: 0,
	maisons_gardees: 0,
	animaux_accompagnes: 0,
	missions_entraide: 0,
	generated_at: (/* @__PURE__ */ new Date()).toISOString()
};
function usePublicStats() {
	return useQuery({
		queryKey: ["public-stats"],
		staleTime: 3e5,
		queryFn: async () => {
			const { data: rows, error } = await supabase.rpc("get_public_stats");
			if (error) {
				console.error("get_public_stats error", error);
				return EMPTY;
			}
			const data = Array.isArray(rows) ? rows[0] : rows;
			return {
				...EMPTY,
				...data
			};
		}
	});
}
//#endregion
export { usePublicStats as t };
