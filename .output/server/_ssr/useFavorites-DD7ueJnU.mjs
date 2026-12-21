import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { r as useQueryClient } from "../_libs/tanstack__react-query2.mjs";
import { t as useMutation } from "../_libs/tanstack__react-query3.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useFavorites-DD7ueJnU.js
function useFavorites(targetType) {
	const { user } = useAuth();
	return useQuery({
		queryKey: [
			"favorites",
			user?.id,
			targetType
		],
		queryFn: async () => {
			let query = supabase.from("favorites").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
			if (targetType) query = query.eq("target_type", targetType);
			const { data, error } = await query;
			if (error) throw error;
			return data || [];
		},
		enabled: !!user
	});
}
function useIsFavorite(targetType, targetId) {
	const { user } = useAuth();
	const { data: favorites } = useQuery({
		queryKey: ["favorites", user?.id],
		queryFn: async () => {
			const { data, error } = await supabase.from("favorites").select("target_id, target_type").eq("user_id", user.id);
			if (error) throw error;
			return data || [];
		},
		enabled: !!user,
		staleTime: 3e4
	});
	return favorites?.some((f) => f.target_type === targetType && f.target_id === targetId) ?? false;
}
function useToggleFavorite() {
	const { user } = useAuth();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async ({ targetType, targetId, isFavorite }) => {
			if (!user) throw new Error("Not authenticated");
			if (isFavorite) await supabase.from("favorites").delete().eq("user_id", user.id).eq("target_type", targetType).eq("target_id", targetId);
			else await supabase.from("favorites").insert({
				user_id: user.id,
				target_type: targetType,
				target_id: targetId
			});
		},
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["favorites", user?.id] });
		}
	});
}
//#endregion
export { useIsFavorite as n, useToggleFavorite as r, useFavorites as t };
