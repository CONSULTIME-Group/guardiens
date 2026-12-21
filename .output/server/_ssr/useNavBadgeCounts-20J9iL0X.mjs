import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { a as fetchMyConversationsIndex, n as fetchApplicationsOnMySits, r as fetchMyApplicationsIndex, u as fetchMySitsIndex } from "./dashboardShared-Bv48JA4P.mjs";
import { i as messagesUnreadExclusive } from "./navModel-nOXgjbDG.mjs";
import { c as summarizeAwaiting, i as sitStatusMap } from "./applicationsAwaiting-C35glh59.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useNavBadgeCounts-20J9iL0X.js
var import_react = /* @__PURE__ */ __toESM(require_react());
function syncAppBadge(count) {
	if (typeof navigator === "undefined") return;
	const nav = navigator;
	const next = Number.isFinite(count) && count > 0 ? Math.min(Math.floor(count), 99) : 0;
	try {
		(next > 0 ? nav.setAppBadge?.(next) : nav.clearAppBadge?.())?.catch?.(() => void 0);
	} catch {}
}
var EMPTY = {
	unreadCount: 0,
	ownerInboxCount: 0,
	sitterActionCount: 0,
	missionBadgeCount: 0,
	ownerInboxSitId: null
};
/**
* Compteurs de pastilles de navigation.
*
* La barre latérale et la barre basse affichent les mêmes chiffres : sans
* cache partagé, chaque instance montée relançait la même série de requêtes,
* ce qui multipliait les appels réseau identiques sur un même écran. Une
* seule clé de cache, un seul intervalle de rafraîchissement.
*/
function useNavBadgeCounts(userId) {
	const { data } = useQuery({
		queryKey: ["nav-badge-counts", userId],
		enabled: !!userId,
		staleTime: 3e4,
		refetchInterval: 6e4,
		refetchIntervalInBackground: false,
		refetchOnWindowFocus: true,
		queryFn: async () => {
			if (!userId) return EMPTY;
			const result = { ...EMPTY };
			const [convsRes, userSitsRes, myAppsRes] = await Promise.all([
				fetchMyConversationsIndex(userId).then((data) => ({ data })).catch(() => ({ data: [] })),
				fetchMySitsIndex(userId).then((data) => ({ data })).catch(() => ({ data: [] })),
				fetchMyApplicationsIndex(userId).then((rows) => ({ count: rows.filter((r) => r.status === "pending").length })).catch(() => ({ count: 0 }))
			]);
			const convs = convsRes.data ?? [];
			const convIds = convs.map((c) => c.id);
			const missionConvIds = convs.filter((c) => c.small_mission_id).map((c) => c.id);
			const userSits = userSitsRes.data ?? [];
			result.sitterActionCount = myAppsRes.count || 0;
			const [unreadRes, missionUnreadRes, ownerInboxRes] = await Promise.all([
				convIds.length > 0 ? supabase.from("messages").select("id", {
					count: "exact",
					head: true
				}).in("conversation_id", convIds).neq("sender_id", userId).is("read_at", null) : Promise.resolve({ count: 0 }),
				missionConvIds.length > 0 ? supabase.from("messages").select("id", {
					count: "exact",
					head: true
				}).in("conversation_id", missionConvIds).neq("sender_id", userId).is("read_at", null) : Promise.resolve({ count: 0 }),
				userSits.length > 0 ? fetchApplicationsOnMySits(userId).then((rows) => {
					const summary = summarizeAwaiting(rows, sitStatusMap(userSits));
					return {
						count: summary.count,
						sitId: summary.oldest?.sitId ?? null
					};
				}).catch(() => ({
					count: 0,
					sitId: null
				})) : Promise.resolve({
					count: 0,
					sitId: null
				})
			]);
			if (convIds.length > 0) {
				const totalUnread = unreadRes.count || 0;
				const missionUnread = missionUnreadRes.count || 0;
				result.missionBadgeCount = missionUnread;
				result.unreadCount = messagesUnreadExclusive(totalUnread, missionUnread);
			}
			result.ownerInboxCount = ownerInboxRes.count || 0;
			result.ownerInboxSitId = ownerInboxRes.sitId ?? null;
			return result;
		}
	});
	(0, import_react.useEffect)(() => {
		if (userId && data) syncAppBadge(data.unreadCount + data.missionBadgeCount);
	}, [userId, data]);
	return data ?? EMPTY;
}
//#endregion
export { useNavBadgeCounts as t };
