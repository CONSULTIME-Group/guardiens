import { i as supabase } from "./client-Bv9QVBNY.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/outingsData-BDuefYUl.js
/**
* Lot SORT1 : lectures et écritures des sorties. Les tables du lot sont
* absentes des types générés tant que la migration 0145 n'est pas en base,
* d'où le client non typé de ce seul fichier.
*/
var db = supabase;
var LIST_LIMIT = 60;
function normalize(row) {
	return {
		...row,
		capacity: Number(row.capacity),
		reserved: Number(row.reserved),
		taken: Number(row.taken),
		participation_eur: row.participation_eur === null || row.participation_eur === void 0 ? null : Number(row.participation_eur),
		organizer_identity_verified: row.organizer_identity_verified === true
	};
}
/** Sorties ouvertes à venir, la plus proche dans le temps d'abord. */
async function fetchUpcomingOutings() {
	const { data, error } = await db.from("public_outings").select("*").eq("status", "open").gt("starts_at", (/* @__PURE__ */ new Date()).toISOString()).order("starts_at", { ascending: true }).limit(LIST_LIMIT);
	if (error) return {
		data: [],
		error: error.message
	};
	return {
		data: (data ?? []).map(normalize),
		error: null
	};
}
async function fetchOutingBySlug(slug) {
	const { data, error } = await db.from("public_outings").select("*").eq("slug", slug).maybeSingle();
	if (error) return {
		data: null,
		error: error.message
	};
	return {
		data: data ? normalize(data) : null,
		error: null
	};
}
async function fetchMyOutingStatus(outingId) {
	const { data, error } = await db.rpc("outing_my_status", { p_outing: outingId });
	if (error) return null;
	return data === "going" || data === "left" || data === "removed" ? data : null;
}
async function fetchOutingAttendees(outingId) {
	const { data, error } = await db.rpc("outing_attendee_list", { p_outing: outingId });
	if (error) return {
		data: [],
		error: error.message
	};
	return {
		data: data ?? [],
		error: null
	};
}
async function action(name, args) {
	const { data, error } = await db.rpc(name, args);
	if (error) return {
		ok: false,
		reason: "error"
	};
	return data ?? {
		ok: false,
		reason: "error"
	};
}
var joinOuting = (outingId, source) => action("outing_join", {
	p_outing: outingId,
	p_source: source
});
var leaveOuting = (outingId) => action("outing_leave", { p_outing: outingId });
var removeOutingAttendee = (outingId, userId) => action("outing_remove_attendee", {
	p_outing: outingId,
	p_user: userId
});
var cancelOuting = (outingId, note) => action("outing_cancel", {
	p_outing: outingId,
	p_note: note
});
async function updateOuting(outingId, row) {
	const { data, error } = await db.from("outings").update(row).eq("id", outingId).select("id");
	if (error) return {
		ok: false,
		error: error.message
	};
	return {
		ok: Array.isArray(data) && data.length === 1,
		error: null
	};
}
async function createOuting(row) {
	const { data, error } = await db.from("outings").insert(row).select("slug").single();
	if (error) return {
		slug: null,
		error: error.message,
		hint: error.hint ?? null
	};
	return {
		slug: data.slug,
		error: null,
		hint: null
	};
}
async function fetchMyOutingAlertPreference() {
	const { data, error } = await db.rpc("my_outing_alert_preference");
	if (error || !data) return null;
	const radius = data.radius === "quartier" || data.radius === "5" ? data.radius : "15";
	return {
		enabled: data.enabled !== false,
		radius
	};
}
async function saveMyOutingAlertPreference(pref) {
	const { data, error } = await db.rpc("set_my_outing_alert_preference", {
		p_enabled: pref.enabled,
		p_radius: pref.radius
	});
	return !error && data?.ok === true;
}
/** Arrêt ou reprise par le lien de l'email, sans connexion. */
async function setOutingAlertsByToken(token, enabled) {
	const { data, error } = await db.rpc("outing_alerts_set_by_token", {
		p_token: token,
		p_enabled: enabled
	});
	return !error && data?.ok === true;
}
//#endregion
export { fetchOutingAttendees as a, joinOuting as c, saveMyOutingAlertPreference as d, setOutingAlertsByToken as f, fetchMyOutingStatus as i, leaveOuting as l, createOuting as n, fetchOutingBySlug as o, updateOuting as p, fetchMyOutingAlertPreference as r, fetchUpcomingOutings as s, cancelOuting as t, removeOutingAttendee as u };
