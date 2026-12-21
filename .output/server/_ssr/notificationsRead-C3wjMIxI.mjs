import { i as supabase } from "./client-Bv9QVBNY.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/notificationsRead-C3wjMIxI.js
/**
* Lot Z : lecture des notifications du membre connecté.
*
* « Tout marquer comme lu » vise toutes les notifications non lues du membre
* en base, au-delà des 20 (cloche) ou 50 (page) chargées à l'écran. La
* politique « Users can update their own notifications » (auth.uid() =
* user_id) l'autorise.
*/
async function markAllNotificationsRead(userId) {
	const readAt = (/* @__PURE__ */ new Date()).toISOString();
	const { error } = await supabase.from("notifications").update({ read_at: readAt }).eq("user_id", userId).is("read_at", null);
	return {
		ok: !error,
		readAt
	};
}
async function markNotificationRead(id) {
	const readAt = (/* @__PURE__ */ new Date()).toISOString();
	const { error } = await supabase.from("notifications").update({ read_at: readAt }).eq("id", id).is("read_at", null);
	return {
		ok: !error,
		readAt
	};
}
//#endregion
export { markNotificationRead as n, markAllNotificationsRead as t };
