import { r as __exportAll } from "../_runtime.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { i as __exportAll$1 } from "./heroBank-Cw4tEII8.mjs";
import { t as PUSH_OWNER_KEY } from "./pushSession-CDWD3U3Q.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/web-push-Bn_dKZg9.js
var web_push_Bn_dKZg9_exports = /* @__PURE__ */ __exportAll({
	a: () => enablePush,
	c: () => hasLocalPushSubscription,
	d: () => postponePushOffer,
	f: () => pushSupport,
	g: () => web_push_exports,
	h: () => updatePushPreferences,
	i: () => disablePush,
	l: () => markPushOptOut,
	m: () => testPushOnDevice,
	n: () => canOfferPush,
	o: () => getPushConfig,
	p: () => repairPushDevice,
	r: () => clearPushOptOut,
	s: () => getPushState,
	t: () => PUSH_REPAIR_SESSION_KEY,
	u: () => nearbySettingToDiscover
});
var EXACT_HOSTS = /* @__PURE__ */ new Set(["fcm.googleapis.com", "updates.push.services.mozilla.com"]);
var APPLE_SUFFIX = ".push.apple.com";
function isAllowedPushHost(host) {
	const h = host.toLowerCase();
	if (EXACT_HOSTS.has(h)) return true;
	return h === "push.apple.com" || h.endsWith(APPLE_SUFFIX);
}
function validatePushEndpoint(raw) {
	if (typeof raw !== "string" || raw.length === 0) return {
		ok: false,
		reason: "endpoint_missing"
	};
	if (raw.length > 512) return {
		ok: false,
		reason: "endpoint_too_long"
	};
	let url;
	try {
		url = new URL(raw);
	} catch {
		return {
			ok: false,
			reason: "endpoint_not_a_url"
		};
	}
	if (url.protocol !== "https:") return {
		ok: false,
		reason: "endpoint_not_https"
	};
	if (url.username || url.password) return {
		ok: false,
		reason: "endpoint_has_credentials"
	};
	if (url.port) return {
		ok: false,
		reason: "endpoint_has_port"
	};
	if (url.search) return {
		ok: false,
		reason: "endpoint_has_query"
	};
	if (url.hash) return {
		ok: false,
		reason: "endpoint_has_fragment"
	};
	if (!isAllowedPushHost(url.hostname)) return {
		ok: false,
		reason: "endpoint_host_not_allowed"
	};
	return {
		ok: true,
		host: url.hostname.toLowerCase()
	};
}
var web_push_exports = /* @__PURE__ */ __exportAll$1({
	PUSH_ENDPOINT_KEY: () => PUSH_ENDPOINT_KEY,
	PUSH_ID_KEY: () => PUSH_ID_KEY,
	PUSH_OFFER_LATER_MS: () => PUSH_OFFER_LATER_MS,
	PUSH_OWNER_KEY: () => PUSH_OWNER_KEY,
	PUSH_REPAIR_SESSION_KEY: () => PUSH_REPAIR_SESSION_KEY,
	PUSH_SW_VERSION: () => PUSH_SW_VERSION,
	canOfferPush: () => canOfferPush,
	cleanupPushOnLogout: () => cleanupPushOnLogout,
	clearPushOptOut: () => clearPushOptOut,
	decodePublicKey: () => decodePublicKey,
	disablePush: () => disablePush,
	enablePush: () => enablePush,
	ensurePushWorkerCurrent: () => ensurePushWorkerCurrent,
	getPushConfig: () => getPushConfig,
	getPushState: () => getPushState,
	hasLocalPushSubscription: () => hasLocalPushSubscription,
	markPushOptOut: () => markPushOptOut,
	nearbySettingToDiscover: () => nearbySettingToDiscover,
	postponePushOffer: () => postponePushOffer,
	pushSupport: () => pushSupport,
	repairPushDevice: () => repairPushDevice,
	subscriptionMatchesKey: () => subscriptionMatchesKey,
	testPushOnDevice: () => testPushOnDevice,
	updatePushPreferences: () => updatePushPreferences
});
var PUSH_ID_KEY = "guardiens_push_subscription_id";
/** Adresse enregistrée pour cet appareil : un écart signale une adresse renouvelée par le navigateur. */
var PUSH_ENDPOINT_KEY = "guardiens_push_endpoint";
var TIMEOUT_MS = 1e4;
function pushSupport() {
	if (typeof window === "undefined" || !window.isSecureContext) return "unsupported";
	const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
	const standalone = window.matchMedia("(display-mode: standalone)").matches || Boolean(navigator.standalone);
	if (ios && !standalone) return "ios-install";
	return "serviceWorker" in navigator && "PushManager" in window && "Notification" in window ? "supported" : "unsupported";
}
async function bounded(promise) {
	let timer;
	try {
		return await Promise.race([promise, new Promise((_, reject) => {
			timer = setTimeout(() => reject(/* @__PURE__ */ new Error("push_timeout")), TIMEOUT_MS);
		})]);
	} finally {
		clearTimeout(timer);
	}
}
async function api(userId, body) {
	const { data: { session } } = await bounded(supabase.auth.getSession());
	if (!session || session.user.id !== userId) throw new Error("push_session_changed");
	const { data, error } = await bounded(supabase.functions.invoke("push-subscription", {
		body,
		headers: { Authorization: `Bearer ${session.access_token}` }
	}));
	if (error || !data || data.error) throw Object.assign(/* @__PURE__ */ new Error("push_request_failed"), { code: await refusalCode(error, data) });
	if ((await bounded(supabase.auth.getSession())).data.session?.user.id !== userId) throw new Error("push_session_changed");
	return data;
}
/** Code de refus renvoyé par push-subscription (ex. endpoint_unavailable, max_active_endpoints). */
async function refusalCode(error, data) {
	const fromData = data?.code;
	if (typeof fromData === "string") return fromData;
	try {
		const context = error?.context;
		const body = context && typeof context.clone === "function" ? await context.clone().json() : null;
		return typeof body?.code === "string" ? body.code : void 0;
	} catch {
		return;
	}
}
var codeOf = (error) => error?.code;
var getPushConfig = (userId) => api(userId, { action: "config" });
function decodePublicKey(key) {
	if (!/^[A-Za-z0-9_-]{87}$/.test(key)) throw new Error("push_invalid_key");
	const raw = atob(key.replace(/-/g, "+").replace(/_/g, "/") + "=");
	const bytes = Uint8Array.from(raw, (char) => char.charCodeAt(0));
	if (bytes.length !== 65 || bytes[0] !== 4) throw new Error("push_invalid_key");
	return bytes;
}
/** Doit correspondre à PUSH_SW_VERSION dans public/push-sw.js. */
var PUSH_SW_VERSION = "push-6";
var WORKER_WAIT_MS = 1e4;
function askVersion(worker, ms = 2e3) {
	if (!worker || typeof MessageChannel === "undefined") return Promise.resolve(null);
	return new Promise((resolve) => {
		const channel = new MessageChannel();
		const timer = setTimeout(() => {
			channel.port1.close();
			resolve(null);
		}, ms);
		channel.port1.onmessage = (event) => {
			clearTimeout(timer);
			channel.port1.close();
			resolve(typeof event.data?.version === "string" ? event.data.version : null);
		};
		try {
			worker.postMessage({ type: "GUARDIENS_PUSH_SW_VERSION" }, [channel.port2]);
		} catch {
			clearTimeout(timer);
			resolve(null);
		}
	});
}
function reachState(worker, states, ms = WORKER_WAIT_MS) {
	if (states.includes(worker.state)) return Promise.resolve();
	return new Promise((resolve, reject) => {
		const timer = setTimeout(() => {
			worker.removeEventListener("statechange", check);
			reject(/* @__PURE__ */ new Error("push_worker_timeout"));
		}, ms);
		function check() {
			if (worker.state === "redundant") {
				clearTimeout(timer);
				worker.removeEventListener("statechange", check);
				reject(/* @__PURE__ */ new Error("push_worker_redundant"));
			} else if (states.includes(worker.state)) {
				clearTimeout(timer);
				worker.removeEventListener("statechange", check);
				resolve();
			}
		}
		worker.addEventListener("statechange", check);
	});
}
/**
* Garantit que le worker push actif sait afficher les annonces proches et le
* test (sinon un ancien worker les montrerait comme « nouveau message »).
* Met à jour puis active le nouveau worker sur demande explicite ; échoue si
* la version n'a pas pu être confirmée. Aucun cache, aucune session touchée.
*/
async function ensurePushWorkerCurrent(reg) {
	if (await askVersion(reg.active) === "push-6") return;
	await bounded(reg.update());
	const next = reg.installing ?? reg.waiting;
	if (next) {
		await reachState(next, [
			"installed",
			"activating",
			"activated"
		]);
		if (next.state === "installed") next.postMessage({ type: "GUARDIENS_SKIP_WAITING" });
		await reachState(next, ["activated"]);
	}
	if (await askVersion(reg.active) !== "push-6") throw new Error("push_worker_outdated");
}
async function registration() {
	if (!("serviceWorker" in navigator)) return void 0;
	const reg = await bounded(navigator.serviceWorker.getRegistration("/"));
	const script = reg?.active?.scriptURL ?? reg?.waiting?.scriptURL ?? reg?.installing?.scriptURL;
	return script && new URL(script).pathname === "/push-sw.js" ? reg : void 0;
}
async function getPushState(userId) {
	const off = {
		subscribed: false,
		messages: true,
		applications: true,
		nearbySits: false
	};
	const reg = await registration();
	const sub = reg ? await bounded(reg.pushManager.getSubscription()) : null;
	if (!sub) return off;
	const owner = localStorage.getItem(PUSH_OWNER_KEY);
	if (!owner) return off;
	if (owner !== userId) {
		await bounded(sub.unsubscribe());
		for (const item of await bounded(reg.getNotifications())) item.close();
		localStorage.removeItem(PUSH_OWNER_KEY);
		return off;
	}
	let result;
	try {
		result = await api(userId, { action: "status" });
	} catch {
		return {
			...off,
			uncertain: true
		};
	}
	const row = result.subscriptions.find((item) => item.id === localStorage.getItem(PUSH_ID_KEY));
	rememberNearby(userId, result.nearby_available === true, row?.opt_in_nearby_sits === true);
	return {
		subscribed: Boolean(row?.enabled),
		messages: row?.opt_in_messages ?? true,
		applications: row?.opt_in_applications ?? true,
		nearbySits: row?.opt_in_nearby_sits === true,
		nearbyAvailable: result.nearby_available === true
	};
}
var NEARBY_KEY = "guardiens_push_nearby";
/** Mémorise, sans donnée personnelle, si le réglage annonces proches existe et s'il est actif. */
function rememberNearby(userId, available, enabled) {
	try {
		localStorage.setItem(NEARBY_KEY, JSON.stringify({
			user: userId,
			available,
			enabled
		}));
	} catch {}
}
/** Pour la carte du tableau de bord : réglage disponible mais pas encore activé sur cet appareil. */
function nearbySettingToDiscover(userId) {
	try {
		const v = JSON.parse(localStorage.getItem(NEARBY_KEY) ?? "{}");
		return v.user === userId && v.available === true && v.enabled !== true;
	} catch {
		return false;
	}
}
/** Abonnement local de ce membre, sans appel réseau (pour les cartes du tableau de bord). */
function hasLocalPushSubscription(userId) {
	try {
		return localStorage.getItem("guardiens_push_device_owner") === userId && !!localStorage.getItem("guardiens_push_subscription_id");
	} catch {
		return false;
	}
}
async function sameUser(userId) {
	try {
		return (await bounded(supabase.auth.getSession())).data.session?.user.id === userId;
	} catch {
		return false;
	}
}
/** Test sur l'appareil courant. Le serveur dérive le membre du jeton ; seul l'identifiant d'abonnement local est transmis. */
async function testPushOnDevice(userId, requestId = crypto.randomUUID()) {
	const subscriptionId = localStorage.getItem(PUSH_ID_KEY);
	if (!subscriptionId || localStorage.getItem("guardiens_push_device_owner") !== userId) return "error";
	const reg = await registration().catch(() => void 0);
	if (!reg) return "error";
	try {
		await ensurePushWorkerCurrent(reg);
	} catch {
		return "worker_outdated";
	}
	const { data: { session } } = await bounded(supabase.auth.getSession());
	if (!session || session.user.id !== userId) return "error";
	let response;
	try {
		response = await bounded(supabase.functions.invoke("push-self-test", {
			body: {
				request_id: requestId,
				subscription_id: subscriptionId
			},
			headers: { Authorization: `Bearer ${session.access_token}` }
		}));
	} catch {
		return await sameUser(userId) ? "uncertain" : "stale";
	}
	if (!await sameUser(userId)) return "stale";
	const { data, error } = response;
	if (error) {
		const status = error?.context?.status;
		if (typeof status !== "number") return "uncertain";
		if (status === 429) return "rate_limited";
		if (status === 409) {
			let reason;
			try {
				reason = (await error.context.clone().json())?.error;
			} catch {
				reason = void 0;
			}
			return reason === "subscription_unavailable" ? "unavailable" : "rate_limited";
		}
		if (status > 500 && status !== 503) return "uncertain";
		return "error";
	}
	if (data?.accepted === true) return "accepted";
	if (data?.uncertain === true) return "uncertain";
	return data?.sent_attempts === 0 ? "unavailable" : "rejected";
}
async function enablePush(userId, config, prefs) {
	if (!config.enabled || !config.publicKey || pushSupport() !== "supported") throw new Error("push_unavailable");
	const applicationServerKey = decodePublicKey(config.publicKey);
	if (await Notification.requestPermission() !== "granted") throw new Error("push_permission_denied");
	const reg = await bounded(navigator.serviceWorker.register("/push-sw.js", { scope: "/" }));
	await bounded(navigator.serviceWorker.ready);
	await ensurePushWorkerCurrent(reg);
	const previousId = localStorage.getItem("guardiens_push_device_owner") === userId ? localStorage.getItem(PUSH_ID_KEY) : null;
	const existing = await reg.pushManager.getSubscription();
	if (existing) await existing.unsubscribe().catch(() => false);
	const sub = await bounded(reg.pushManager.subscribe({
		userVisibleOnly: true,
		applicationServerKey
	}));
	if (!validatePushEndpoint(sub.endpoint).ok) {
		await sub.unsubscribe().catch(() => false);
		throw new Error("push_unavailable");
	}
	try {
		if (previousId) await api(userId, {
			action: "unsubscribe",
			subscription_id: previousId
		}).catch(() => void 0);
		const result = await api(userId, {
			action: "subscribe",
			...sub.toJSON(),
			opt_in_messages: prefs.messages,
			opt_in_applications: prefs.applications,
			opt_in_nearby_sits: prefs.nearbySits === true
		});
		localStorage.setItem(PUSH_OWNER_KEY, userId);
		localStorage.setItem(PUSH_ID_KEY, result.subscription_id);
		localStorage.setItem(PUSH_ENDPOINT_KEY, sub.endpoint);
		const nearbyRequested = prefs.nearbySits === true;
		return {
			nearbyRequested,
			nearbySaved: nearbyRequested && result.nearby_saved === true
		};
	} catch (error) {
		await sub.unsubscribe().catch(() => false);
		throw error;
	}
}
async function updatePushPreferences(userId, prefs) {
	if (!await (await registration())?.pushManager.getSubscription() || localStorage.getItem("guardiens_push_device_owner") !== userId) throw new Error("push_not_subscribed");
	if (prefs.nearbySits === true) {
		const reg = await registration();
		if (!reg) throw new Error("push_not_subscribed");
		await ensurePushWorkerCurrent(reg);
	}
	if (!(await api(userId, {
		action: "preferences",
		subscription_id: localStorage.getItem("guardiens_push_subscription_id"),
		opt_in_messages: prefs.messages,
		opt_in_applications: prefs.applications,
		...typeof prefs.nearbySits === "boolean" ? { opt_in_nearby_sits: prefs.nearbySits } : {}
	})).updated) throw new Error("push_not_updated");
	if (typeof prefs.nearbySits === "boolean") rememberNearby(userId, true, prefs.nearbySits);
}
async function disablePush(userId) {
	const owner = localStorage.getItem(PUSH_OWNER_KEY);
	const subscriptionId = localStorage.getItem(PUSH_ID_KEY);
	const reg = await registration();
	const sub = await reg?.pushManager.getSubscription();
	if (reg) for (const item of await reg.getNotifications()) item.close();
	if (sub) {
		if ((await Promise.allSettled([userId && owner === userId ? api(userId, {
			action: "unsubscribe",
			subscription_id: subscriptionId
		}).then((result) => {
			if (!result.deleted) throw new Error("push_not_deleted");
		}) : Promise.reject(), bounded(sub.unsubscribe()).then((ok) => {
			if (!ok) throw new Error("push_unsubscribe_failed");
		})])).every((result) => result.status === "rejected")) throw new Error("push_disable_failed");
	}
	if (localStorage.getItem("guardiens_push_device_owner") === owner && localStorage.getItem("guardiens_push_subscription_id") === subscriptionId) {
		localStorage.removeItem(PUSH_OWNER_KEY);
		localStorage.removeItem(PUSH_ID_KEY);
		localStorage.removeItem(PUSH_ENDPOINT_KEY);
	}
}
async function cleanupPushOnLogout(userId) {
	try {
		await bounded(disablePush(userId));
	} catch {}
}
function permissionState() {
	try {
		return typeof Notification === "undefined" ? "unsupported" : Notification.permission;
	} catch {
		return "unsupported";
	}
}
var DEFAULT_PREFS = {
	messages: true,
	applications: true,
	nearbySits: false
};
var prefsOf = (row) => ({
	messages: row.opt_in_messages ?? true,
	applications: row.opt_in_applications ?? true,
	nearbySits: row.opt_in_nearby_sits === true
});
function readLocal(key) {
	try {
		return localStorage.getItem(key);
	} catch {
		return null;
	}
}
function rememberDevice(userId, subscriptionId, endpoint) {
	try {
		localStorage.setItem(PUSH_OWNER_KEY, userId);
		localStorage.setItem(PUSH_ID_KEY, subscriptionId);
		localStorage.setItem(PUSH_ENDPOINT_KEY, endpoint);
	} catch {}
}
function safeKey(publicKey) {
	if (!publicKey) return null;
	try {
		return decodePublicKey(publicKey);
	} catch {
		return null;
	}
}
/** Faux seulement quand la clé de l'abonnement est connue et diffère de celle du serveur. */
function subscriptionMatchesKey(sub, key) {
	const raw = sub.options?.applicationServerKey;
	if (!raw) return true;
	const bytes = new Uint8Array(raw);
	return bytes.length === key.length && bytes.every((value, index) => value === key[index]);
}
var PUSH_REPAIR_SESSION_KEY = "guardiens_push_repair";
/**
* Lot N1 : remet en état l'abonnement de cet appareil, sans rien demander
* quand l'autorisation est accordée. Couvre les quatre pannes constatées le
* 11/10/2026 :
* - stockage local effacé : l'abonnement du navigateur est rattaché au
*   membre connecté (jamais après une désactivation volontaire) ;
* - adresse morte (désactivée en 404, 410 ou 403) ou disparue du navigateur :
*   nouvelle adresse créée, ancienne ligne supprimée ;
* - nouvelle adresse donnée par le navigateur (pushsubscriptionchange) :
*   transmise au serveur ;
* - clé du serveur différente de celle de l'abonnement : nouvel abonnement.
* needs_gesture : autorisation retirée ou jamais donnée, seul un geste du
* membre peut la rétablir.
*/
function repairPushDevice(userId) {
	const pending = repairInFlight.get(userId);
	if (pending) return pending;
	const run = (async () => {
		const locks = typeof navigator !== "undefined" ? navigator.locks : void 0;
		return locks?.request ? locks.request("guardiens-push-repair", () => repairOnce(userId)) : repairOnce(userId);
	})().catch(() => ({ kind: "failed" })).finally(() => repairInFlight.delete(userId));
	repairInFlight.set(userId, run);
	return run;
}
var repairInFlight = /* @__PURE__ */ new Map();
async function repairOnce(userId) {
	const owner = readLocal(PUSH_OWNER_KEY);
	if (owner && owner !== userId) return { kind: "none" };
	if (!owner && pushSupport() !== "supported") return { kind: "none" };
	let reg = await registration().catch(() => void 0);
	const sub = reg ? await bounded(reg.pushManager.getSubscription()).catch(() => null) : null;
	const granted = permissionState() === "granted";
	if (!owner) {
		if (!reg || !sub || !granted || readMap(OPT_OUT_KEY)[userId]) return { kind: "none" };
		return attachDevice(userId, sub, DEFAULT_PREFS, null);
	}
	const localId = readLocal(PUSH_ID_KEY);
	const storedEndpoint = readLocal(PUSH_ENDPOINT_KEY);
	let rows;
	try {
		rows = (await api(userId, { action: "status" })).subscriptions ?? [];
	} catch {
		return { kind: "none" };
	}
	const row = rows.find((item) => item.id === localId);
	const prefs = row ? prefsOf(row) : DEFAULT_PREFS;
	let key = null;
	try {
		const config = await getPushConfig(userId);
		key = config.enabled ? safeKey(config.publicKey) : null;
	} catch {
		key = null;
	}
	const keyOk = Boolean(sub && (!key || subscriptionMatchesKey(sub, key)));
	if (row?.enabled && sub && keyOk) {
		if (storedEndpoint === sub.endpoint) return { kind: "ok" };
		return attachDevice(userId, sub, prefs, row.id);
	}
	if (!granted) return row ? {
		kind: "needs_gesture",
		prefs
	} : { kind: "none" };
	if (!key || pushSupport() !== "supported") return { kind: "failed" };
	try {
		if (!reg) {
			reg = await bounded(navigator.serviceWorker.register("/push-sw.js", { scope: "/" }));
			await bounded(navigator.serviceWorker.ready);
		}
		await ensurePushWorkerCurrent(reg);
		if (sub) await bounded(sub.unsubscribe()).catch(() => false);
		return attachDevice(userId, await bounded(reg.pushManager.subscribe({
			userVisibleOnly: true,
			applicationServerKey: key
		})), prefs, row?.id ?? localId);
	} catch {
		return { kind: "failed" };
	}
}
/**
* Enregistre l'adresse pour le membre. L'ancienne ligne de cet appareil est
* retirée d'abord quand l'adresse change : elle compte dans le plafond de
* 5 appareils actifs.
*/
async function attachDevice(userId, sub, prefs, previousId) {
	const stored = readLocal(PUSH_ENDPOINT_KEY);
	if (!validatePushEndpoint(sub.endpoint).ok) {
		await bounded(sub.unsubscribe()).catch(() => false);
		return { kind: "failed" };
	}
	const changed = Boolean(previousId && stored && stored !== sub.endpoint);
	if (changed && previousId) await api(userId, {
		action: "unsubscribe",
		subscription_id: previousId
	}).catch(() => void 0);
	try {
		const result = await api(userId, {
			action: "subscribe",
			...sub.toJSON(),
			opt_in_messages: prefs.messages,
			opt_in_applications: prefs.applications,
			opt_in_nearby_sits: prefs.nearbySits === true
		});
		if (!result.subscription_id) return { kind: "failed" };
		const wasKnown = readLocal("guardiens_push_subscription_id") === result.subscription_id && readLocal("guardiens_push_endpoint") === sub.endpoint;
		rememberDevice(userId, result.subscription_id, sub.endpoint);
		if (previousId && previousId !== result.subscription_id && !changed) await api(userId, {
			action: "unsubscribe",
			subscription_id: previousId
		}).catch(() => void 0);
		return { kind: wasKnown ? "ok" : "repaired" };
	} catch (error) {
		if (codeOf(error) === "endpoint_unavailable") await bounded(sub.unsubscribe()).catch(() => false);
		return { kind: "failed" };
	}
}
/**
* Proposition d'activation du tableau de bord. Une désactivation explicite
* (réglages) ou un « Plus tard » sont gardés par membre sur cet appareil :
* la proposition ne revient jamais après une désactivation, et pas avant
* 30 jours après un report.
*/
var OPT_OUT_KEY = "guardiens_push_opted_out";
var OFFER_LATER_KEY = "guardiens_push_offer_later";
var PUSH_OFFER_LATER_MS = 2592e6;
function readMap(key) {
	try {
		const v = JSON.parse(localStorage.getItem(key) ?? "{}");
		return v && typeof v === "object" ? v : {};
	} catch {
		return {};
	}
}
function writeMap(key, userId, value) {
	try {
		const map = readMap(key);
		if (value === null) delete map[userId];
		else map[userId] = value;
		localStorage.setItem(key, JSON.stringify(map));
	} catch {}
}
var markPushOptOut = (userId) => writeMap(OPT_OUT_KEY, userId, Date.now());
var clearPushOptOut = (userId) => {
	writeMap(OPT_OUT_KEY, userId, null);
	writeMap(OFFER_LATER_KEY, userId, null);
};
var postponePushOffer = (userId, now = Date.now()) => writeMap(OFFER_LATER_KEY, userId, now);
/** Proposition seulement si rien n'a jamais été décidé sur cet appareil. */
function canOfferPush(userId, now = Date.now()) {
	if (pushSupport() !== "supported" || permissionState() !== "default") return false;
	if (hasLocalPushSubscription(userId)) return false;
	if (readMap(OPT_OUT_KEY)[userId]) return false;
	const later = readMap(OFFER_LATER_KEY)[userId];
	return !(typeof later === "number" && now - later < 2592e6);
}
//#endregion
export { getPushConfig as a, markPushOptOut as c, pushSupport as d, repairPushDevice as f, web_push_Bn_dKZg9_exports as h, enablePush as i, nearbySettingToDiscover as l, updatePushPreferences as m, clearPushOptOut as n, getPushState as o, testPushOnDevice as p, disablePush as r, hasLocalPushSubscription as s, canOfferPush as t, postponePushOffer as u };
