import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useAdmin-Ce4K94I0.js
/**
* Vérifie le rôle admin via la RPC has_role.
* Passé sous React Query pour dédupliquer les appels : plusieurs montages
* simultanés (en-têtes, menus) partagent la même queryKey et le même cache.
*/
var useAdmin = () => {
	const { user } = useAuth();
	const userId = user?.id;
	const { data, isFetching } = useQuery({
		queryKey: ["is-admin", userId],
		enabled: !!userId,
		staleTime: 6e5,
		gcTime: 18e5,
		refetchOnWindowFocus: false,
		queryFn: async () => {
			const { data, error } = await supabase.rpc("has_role", {
				_user_id: userId,
				_role: "admin"
			});
			if (error) return false;
			return data === true;
		}
	});
	if (!userId) return {
		isAdmin: false,
		loading: false
	};
	return {
		isAdmin: data === true,
		loading: data === void 0 && isFetching
	};
};
//#endregion
export { useAdmin as t };
