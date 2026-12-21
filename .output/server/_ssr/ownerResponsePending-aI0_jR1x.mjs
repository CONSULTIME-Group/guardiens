import { i as supabase } from "./client-Bv9QVBNY.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ownerResponsePending-aI0_jR1x.js
var OWNER_RESPONSE_PENDING_LABEL = "Réponse du propriétaire en attente";
/** Statuts d'une candidature encore sans réponse. */
function showsOwnerResponsePending(status, marked) {
	return marked && (status === "pending" || status === "viewed");
}
async function read(sitId) {
	try {
		let query = supabase.from("owner_response_pending").select("application_id, sit_id");
		if (sitId) query = query.eq("sit_id", sitId);
		const { data, error } = await query.limit(200);
		if (error) return [];
		return data ?? [];
	} catch {
		return [];
	}
}
/** Candidatures du membre connecté qui portent la mention. */
async function fetchOwnerResponsePendingIds() {
	return new Set((await read()).map((r) => r.application_id));
}
/** Vrai si la candidature du membre connecté sur cette annonce porte la mention. */
async function hasOwnerResponsePending(sitId) {
	return (await read(sitId)).length > 0;
}
//#endregion
export { showsOwnerResponsePending as i, fetchOwnerResponsePendingIds as n, hasOwnerResponsePending as r, OWNER_RESPONSE_PENDING_LABEL as t };
