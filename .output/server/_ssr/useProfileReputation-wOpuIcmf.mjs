import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useProfileReputation-wOpuIcmf.js
function useProfileReputation(userId) {
	return useQuery({
		queryKey: ["profile_reputation", userId],
		queryFn: async () => {
			const { data, error } = await supabase.from("profile_reputation").select("*").eq("user_id", userId).maybeSingle();
			if (error) throw error;
			return data;
		},
		enabled: !!userId,
		staleTime: 3e5
	});
}
function useUserBadges(userId) {
	return useQuery({
		queryKey: ["user_badges", userId],
		queryFn: async () => {
			const { data, error } = await supabase.from("public_badge_attributions").select("badge_id, created_at").eq("user_id", userId).order("created_at", { ascending: false });
			if (error) throw error;
			const grouped = (data || []).reduce((acc, b) => {
				if (!acc[b.badge_id]) acc[b.badge_id] = {
					badge_id: b.badge_id,
					created_at: b.created_at,
					count: 0
				};
				acc[b.badge_id].count++;
				return acc;
			}, {});
			return Object.values(grouped);
		},
		enabled: !!userId
	});
}
//#endregion
export { useUserBadges as n, useProfileReputation as t };
