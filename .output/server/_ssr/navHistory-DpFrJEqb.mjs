import { i as supabase } from "./client-Bv9QVBNY.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/navHistory-DpFrJEqb.js
/**
* Attribution mail → conversion.
*
* Flow :
*  1) `captureUtmFromUrl()` est appelé sur chaque changement de route.
*     Si l'URL contient `?utm_source=email&utm_campaign=…`, on enregistre
*     un événement `click` en base et on stocke la campagne en sessionStorage
*     (TTL 7 jours).
*  2) Quand une `small_mission` est créée avec succès, on appelle
*     `recordMissionCreatedAttribution(missionId)`. Si une campagne active est
*     présente en sessionStorage, on enregistre un événement `mission_created`
*     attribué à cette campagne.
*
* Aucune donnée perso n'est stockée côté client : juste les UTM + un timestamp.
*/
var STORAGE_KEY = "guardiens.email_campaign";
var TTL_MS = 6048e5;
function readStored() {
	if (typeof window === "undefined") return null;
	try {
		const raw = window.localStorage.getItem(STORAGE_KEY);
		if (!raw) return null;
		const parsed = JSON.parse(raw);
		if (!parsed?.utm_campaign || typeof parsed.capturedAt !== "number") return null;
		if (Date.now() - parsed.capturedAt > TTL_MS) {
			window.localStorage.removeItem(STORAGE_KEY);
			return null;
		}
		return parsed;
	} catch {
		return null;
	}
}
function writeStored(c) {
	if (typeof window === "undefined") return;
	try {
		window.localStorage.setItem(STORAGE_KEY, JSON.stringify(c));
	} catch {}
}
/**
* À appeler à chaque changement de route. Si l'URL porte des UTM email,
* on persiste la campagne et on enregistre un clic (best-effort, jamais bloquant).
*/
async function captureUtmFromUrl(search, path) {
	if (!search) return;
	const params = new URLSearchParams(search);
	const utm_source = params.get("utm_source") ?? void 0;
	const utm_campaign = params.get("utm_campaign") ?? void 0;
	if (utm_source !== "email" || !utm_campaign) return;
	const utm_content = params.get("utm_content") ?? void 0;
	const utm_medium = params.get("utm_medium") ?? void 0;
	const existing = readStored();
	const sameClick = existing && existing.utm_campaign === utm_campaign && existing.utm_content === utm_content && Date.now() - existing.capturedAt < 5e3;
	writeStored({
		utm_campaign,
		utm_content,
		utm_source,
		utm_medium,
		capturedAt: Date.now()
	});
	if (sameClick) return;
	const user = (await supabase.auth.getSession()).data.session?.user ?? null;
	await supabase.from("email_campaign_events").insert({
		event_type: "click",
		utm_campaign,
		utm_content,
		utm_source,
		utm_medium,
		user_id: user?.id ?? null,
		path
	}).then(() => void 0, () => void 0);
}
/**
* À appeler après une création réussie de small_mission.
* Si une campagne est active, attribue la conversion.
*/
async function recordMissionCreatedAttribution(missionId) {
	const c = readStored();
	if (!c) return;
	const user = (await supabase.auth.getSession()).data.session?.user ?? null;
	await supabase.from("email_campaign_events").insert({
		event_type: "mission_created",
		utm_campaign: c.utm_campaign,
		utm_content: c.utm_content,
		utm_source: c.utm_source,
		utm_medium: c.utm_medium,
		user_id: user?.id ?? null,
		mission_id: missionId
	}).then(() => void 0, () => void 0);
}
/**
* Lot M2 (12/10/2026) : page précédente dans l'application, pour savoir d'où
* l'on arrive sur un formulaire. Tenue par PageViewTracker, en mémoire de
* session, jamais envoyée ailleurs que dans les événements de mesure.
*/
var KEY = "guardiens_nav_history";
function recordPath(path) {
	try {
		const raw = sessionStorage.getItem(KEY);
		const list = raw ? JSON.parse(raw) : [];
		if (list[list.length - 1] === path) return;
		sessionStorage.setItem(KEY, JSON.stringify([...list.slice(-1), path]));
	} catch {}
}
/** Page vue juste avant `current` (ou la dernière vue si `current` est absent). */
function previousPath(current) {
	try {
		const raw = sessionStorage.getItem(KEY);
		const list = raw ? JSON.parse(raw) : [];
		const last = list[list.length - 1];
		if (last === current) return list.length > 1 ? list[list.length - 2] : null;
		return last ?? null;
	} catch {
		return null;
	}
}
//#endregion
export { recordPath as i, previousPath as n, recordMissionCreatedAttribution as r, captureUtmFromUrl as t };
