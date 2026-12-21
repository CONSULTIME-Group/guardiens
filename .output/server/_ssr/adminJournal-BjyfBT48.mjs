import { i as supabase } from "./client-Bv9QVBNY.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/adminJournal-BjyfBT48.js
/**
* Lot ADM18 (lot 6 de l'arène, lot E H1) : une ligne au journal d'audit pour
* chaque écriture admin confirmée. Renvoie ok, jamais d'exception : l'écran
* dit « journal à compléter » quand la ligne manque, l'écriture reste faite.
*/
async function logAdminAction(entry) {
	try {
		const { data: userRes } = await supabase.auth.getUser();
		const adminId = userRes?.user?.id;
		if (!adminId) return { ok: false };
		const { error } = await supabase.from("admin_action_logs").insert({
			admin_id: adminId,
			action: entry.action,
			target_type: entry.targetType,
			target_id: entry.targetId,
			metadata: entry.metadata ?? {}
		});
		return { ok: !error };
	} catch {
		return { ok: false };
	}
}
//#endregion
export { logAdminAction as t };
