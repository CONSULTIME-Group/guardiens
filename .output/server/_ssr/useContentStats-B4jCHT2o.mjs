import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useContentStats-B4jCHT2o.js
/**
* Charge les variables dynamiques du contenu éditorial (placeholders).
* Mise en cache 5 minutes, les compteurs n'ont pas besoin d'être temps réel.
*/
var useContentStats = (scope = {}) => {
	const citySlug = scope.citySlug ?? null;
	const departmentSlug = scope.departmentSlug ?? null;
	const query = useQuery({
		queryKey: [
			"content-stats",
			citySlug,
			departmentSlug
		],
		staleTime: 3e5,
		queryFn: async () => {
			const { data, error } = await supabase.rpc("get_content_stats", {
				p_city_slug: citySlug ?? void 0,
				p_department_slug: departmentSlug ?? void 0
			});
			if (error) throw error;
			return data ?? {};
		}
	});
	return {
		values: query.data,
		isLoading: query.isLoading,
		isSuccess: query.isSuccess
	};
};
//#endregion
export { useContentStats as t };
