import { r as __exportAll } from "../_runtime.mjs";
import { i as supabase, n as getSafeSessionStorage, t as getSafeLocalStorage } from "./client-Bv9QVBNY.mjs";
import { i as __exportAll$1 } from "./heroBank-Cw4tEII8.mjs";
import { n as getStoredConsent } from "./cookieConsent-B_6Kwywx.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/analytics-B-PSPMub.js
var analytics_B_PSPMub_exports = /* @__PURE__ */ __exportAll({
	a: () => trackEvent,
	c: () => trackFirstAction,
	d: () => getDeviceContext,
	i: () => trackCtaClick,
	l: () => isAutomatedBrowser,
	n: () => describeHomeClick,
	o: () => trackEventBeacon,
	r: () => mapSignupError,
	s: () => trackEventWithUserId,
	t: () => analytics_exports,
	u: () => isPerfLabSession
});
function majorFrom(match) {
	if (!match || !match[1]) return null;
	const n = parseInt(match[1].replace("_", "."), 10);
	return Number.isFinite(n) ? n : null;
}
/** Analyse pure, exposée pour les tests. */
function parseDeviceContext(ua, opts = {}) {
	const s = String(ua || "");
	const lower = s.toLowerCase();
	const width = typeof opts.width === "number" ? Math.round(opts.width) : null;
	const height = typeof opts.height === "number" ? Math.round(opts.height) : null;
	const isIpadDesktopMode = /macintosh/.test(lower) && (opts.maxTouchPoints ?? 0) > 1;
	let os = "other";
	let os_version_major = null;
	if (/android/.test(lower)) {
		os = "android";
		os_version_major = majorFrom(s.match(/Android\s+(\d+)/i));
	} else if (/iphone|ipad|ipod/.test(lower) || isIpadDesktopMode) {
		os = "ios";
		os_version_major = majorFrom(s.match(/OS\s+(\d+)[_.]/i)) ?? majorFrom(s.match(/Version\/(\d+)/i));
	} else if (/cros/.test(lower)) os = "chromeos";
	else if (/windows nt/.test(lower)) {
		os = "windows";
		os_version_major = majorFrom(s.match(/Windows NT\s+(\d+)/i));
	} else if (/mac os x|macintosh/.test(lower)) {
		os = "macos";
		os_version_major = majorFrom(s.match(/Mac OS X\s+(\d+)/i));
	} else if (/linux/.test(lower)) os = "linux";
	let device_type = "desktop";
	if (/ipad/.test(lower) || isIpadDesktopMode) device_type = "tablet";
	else if (/mobile|iphone|ipod/.test(lower)) device_type = "mobile";
	else if (/android/.test(lower)) device_type = "tablet";
	else if (/tablet|silk|kindle|playbook/.test(lower)) device_type = "tablet";
	else if (width !== null && width > 0 && width < 768) device_type = "mobile";
	return {
		device_type,
		os,
		os_version_major,
		viewport_w: width,
		viewport_h: height
	};
}
/** Contexte de l'appareil courant, ou null hors navigateur. */
function getDeviceContext() {
	if (typeof navigator === "undefined" || typeof window === "undefined") return null;
	try {
		return parseDeviceContext(navigator.userAgent, {
			width: window.innerWidth,
			height: window.innerHeight,
			maxTouchPoints: navigator.maxTouchPoints
		});
	} catch {
		return null;
	}
}
var PERF_LAB_KEY = "guardiens_perf_lab";
function isPerfLabSession(search = typeof window !== "undefined" ? window.location.search : "") {
	try {
		if (new URLSearchParams(search).get("perf_lab") === "1") {
			try {
				sessionStorage.setItem(PERF_LAB_KEY, "1");
			} catch {}
			return true;
		}
		return typeof sessionStorage !== "undefined" && sessionStorage.getItem(PERF_LAB_KEY) === "1";
	} catch {
		return false;
	}
}
var BOT_UA = /googlebot|bingbot|yandex(bot)?|baiduspider|duckduckbot|applebot|slurp|ahrefs|semrush|mj12bot|petalbot|bytespider|gptbot|claudebot|perplexitybot|ccbot|dotbot|facebookexternalhit|embedly|prerender|lighthouse|headlesschrome|crawler|spider|(^|[^a-z])bot([^a-z]|$)/i;
function isBotAgent(ua = typeof navigator !== "undefined" ? navigator.userAgent : "") {
	return BOT_UA.test(ua || "");
}
function isAutomatedBrowser() {
	try {
		return typeof navigator !== "undefined" && navigator.webdriver === true;
	} catch {
		return false;
	}
}
/** Vrai pour un robot, un navigateur piloté ou une mesure de laboratoire. */
function isLabOrBotTraffic() {
	if (typeof window === "undefined") return false;
	return isBotAgent() || isAutomatedBrowser() || isPerfLabSession();
}
/**
* Lightweight analytics, fire-and-forget.
* Tous les événements sont insérés dans `analytics_events` sans bloquer l'UI.
* Échec silencieux (RLS, réseau, etc.), jamais d'exception remontée.
*/
var analytics_exports = /* @__PURE__ */ __exportAll$1({
	describeHomeClick: () => describeHomeClick,
	getVisitId: () => getVisitId,
	mapSignupError: () => mapSignupError,
	trackCtaClick: () => trackCtaClick,
	trackEvent: () => trackEvent,
	trackEventBeacon: () => trackEventBeacon,
	trackEventWithUserId: () => trackEventWithUserId,
	trackFirstAction: () => trackFirstAction
});
/**
* Enrichit les métadonnées avec le contexte d'appareil dérivé.
* La chaîne de user agent brute n'est jamais stockée, seulement les champs
* catégoriels qui en sont déduits.
*/
var memoryVisitId = null;
/**
* Lot HOME3 (13/11/2026) : identifiant de visite. Aléatoire, sans lien avec la
* personne ni l'appareil. Chaque événement le porte : on peut ainsi relier un
* clic de la home à l'inscription ou à la publication de la même visite.
* Même règle que la source d'inscription (lot SRC1) : il s'écrit dans le
* stockage de session de l'onglet seulement après l'accord cookies ; sans
* accord, il vit en mémoire et s'éteint au rechargement de la page.
*/
function getVisitId() {
	if (typeof window === "undefined") return null;
	try {
		const store = getStoredConsent() === "granted" ? getSafeSessionStorage() : null;
		if (!memoryVisitId) {
			const known = store?.getItem(VISIT_KEY);
			if (known && /^[a-z0-9]{12,32}$/.test(known)) memoryVisitId = known;
		}
		if (!memoryVisitId) {
			const bytes = /* @__PURE__ */ new Uint8Array(12);
			crypto.getRandomValues(bytes);
			memoryVisitId = Array.from(bytes, (b) => (b % 36).toString(36)).join("") + Date.now().toString(36).slice(-4);
		}
		if (store && store.getItem(VISIT_KEY) !== memoryVisitId) store.setItem(VISIT_KEY, memoryVisitId);
		return memoryVisitId;
	} catch {
		return memoryVisitId;
	}
}
var VISIT_KEY = "g_visit";
function withDeviceContext(metadata) {
	const device = getDeviceContext();
	const visit = getVisitId();
	if (!device && !visit) return metadata ?? null;
	return {
		...metadata ?? {},
		...device ?? {},
		...visit ? { visit_id: visit } : {}
	};
}
/**
* Lot HOME3 : description d'un clic sur la home, pour les liens et boutons
* restés sans événement. Section (ancre de la section parente), destination
* et libellé court. Renvoie null hors lien et hors bouton.
*/
function describeHomeClick(target) {
	const el = target?.closest?.("a, button");
	if (!el) return null;
	const section = el.closest("section[id]")?.id ?? "hors-section";
	const href = el.getAttribute("href");
	const label = (el.getAttribute("aria-label") || el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 60);
	return {
		section,
		href: href ? href.split("?")[0].slice(0, 120) : null,
		label
	};
}
/**
* Lit la session Supabase de façon purement synchrone, sans réseau ni
* promesse : la clé de stockage du client est recalculée depuis l'URL
* (`sb-<ref>-auth-token`) et le jeton en est extrait. Renvoie null hors
* navigateur, sans session, ou sur donnée corrompue.
*/
function readSyncSession() {
	try {
		if (typeof window === "undefined") return null;
		const ref = new URL("https://erhccyqevdyevpyctsjj.supabase.co").hostname.split(".")[0];
		if (!ref) return null;
		const raw = getSafeLocalStorage()?.getItem(`sb-${ref}-auth-token`);
		if (!raw) return null;
		const parsed = JSON.parse(raw);
		const accessToken = typeof parsed?.access_token === "string" ? parsed.access_token : null;
		const userId = typeof parsed?.user?.id === "string" ? parsed.user.id : null;
		if (!accessToken || !userId) return null;
		return {
			accessToken,
			userId
		};
	} catch {
		return null;
	}
}
/**
* Envoi synchrone survivant à la fermeture de page.
* `navigator.sendBeacon` a été abandonné : mesuré en production, le service
* REST répond 503 à ses POST (apikey en paramètre d'URL, Content-Type de
* Blob), et toutes les balises étaient perdues. `fetch` avec
* `keepalive: true` offre la même survie à la fermeture et renvoie 201.
* Si une session est lisible de façon synchrone, l'événement est rattaché
* au membre (Authorization + user_id) ; sinon il reste anonyme, avec
* Authorization portant la clé publique. La fonction reste synchrone.
*/
function trackEventBeacon(eventType, opts = {}) {
	try {
		if (typeof window === "undefined") return false;
		if (isLabOrBotTraffic()) return false;
		const url = "https://erhccyqevdyevpyctsjj.supabase.co";
		const key = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVyaGNjeXFldmR5ZXZweWN0c2pqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ0MjMzMzQsImV4cCI6MjA4OTk5OTMzNH0.ltBQtcouoqd5tuv_wQXb92x5Q5YYa9mkEQvZUx0wLTY";
		const session = readSyncSession();
		const endpoint = `${url}/rest/v1/analytics_events`;
		const body = JSON.stringify({
			user_id: opts.anonymous ? null : session?.userId ?? null,
			event_type: eventType,
			source: opts.source ?? null,
			metadata: withDeviceContext(opts.metadata)
		});
		fetch(endpoint, {
			method: "POST",
			keepalive: true,
			headers: {
				"Content-Type": "application/json",
				apikey: key,
				Prefer: "return=minimal",
				Authorization: `Bearer ${session?.accessToken ?? key}`
			},
			body
		}).catch(() => void 0);
		return true;
	} catch {
		return false;
	}
}
/**
* Track un événement de manière non-bloquante.
* Fonctionne aussi bien pour les visiteurs anonymes que connectés.
*/
async function trackEvent(eventType, opts = {}) {
	if (opts.transport === "beacon") {
		trackEventBeacon(eventType, opts);
		return;
	}
	if (isLabOrBotTraffic()) return;
	try {
		const { data: { session } } = await supabase.auth.getSession();
		const user = session?.user ?? null;
		await supabase.from("analytics_events").insert({
			user_id: opts.anonymous ? null : user?.id ?? null,
			event_type: eventType,
			source: opts.source ?? null,
			metadata: withDeviceContext(opts.metadata)
		});
	} catch {}
}
/**
* Helper dédié aux clics sur les CTAs primaires.
* Centralise le nom + l'emplacement pour faciliter l'analyse de funnel.
*/
function trackCtaClick(name, location, extra) {
	trackEvent("cta_click", {
		source: location,
		metadata: {
			name,
			location,
			...extra ?? {}
		}
	});
}
/**
* Variante qui accepte un user_id explicite (utile juste après signup
* quand la session n'est pas encore propagée).
*/
async function trackEventWithUserId(userId, eventType, opts = {}) {
	try {
		if (!userId) return;
		if (isLabOrBotTraffic()) return;
		await supabase.from("analytics_events").insert({
			user_id: userId,
			event_type: eventType,
			source: opts.source ?? null,
			metadata: withDeviceContext(opts.metadata)
		});
	} catch {}
}
/**
* Émet `first_action` une seule fois par utilisateur (déduplication via localStorage).
* À appeler après une vraie 1ère action métier : création d'annonce, candidature,
* 1er message, création mission d'entraide, etc.
*/
async function trackFirstAction(kind, extraMetadata = {}) {
	try {
		const user = (await supabase.auth.getSession()).data.session?.user ?? null;
		if (!user?.id) return;
		const flagKey = `first_action_tracked_${user.id}`;
		if (typeof window !== "undefined" && localStorage.getItem(flagKey)) return;
		if (typeof window !== "undefined") localStorage.setItem(flagKey, "1");
		await trackEventWithUserId(user.id, "first_action", {
			source: typeof window !== "undefined" ? window.location.pathname : null,
			metadata: {
				kind,
				...extraMetadata
			}
		});
	} catch {}
}
/**
* Normalise une erreur de signup Supabase vers un code stable pour le funnel.
*/
function mapSignupError(message) {
	const m = (message || "").toLowerCase();
	if (m.includes("already registered") || m.includes("already been registered") || m.includes("user already")) return "already_registered";
	if (m.includes("password should be at least") || m.includes("weak_password") || m.includes("weak password") || m.includes("password is too weak") || m.includes("password is known to be weak") || m.includes("pwned")) return "weak_password";
	if (m.includes("invalid email") || m.includes("email address") && m.includes("invalid")) return "invalid_email";
	if (m === "timeout") return "timeout";
	if (m.includes("for security purposes") || m.includes("rate limit") || m.includes("too many requests")) return "rate_limited";
	return "unknown";
}
//#endregion
export { isPerfLabSession as a, trackEvent as c, trackFirstAction as d, isAutomatedBrowser as i, trackEventBeacon as l, describeHomeClick as n, mapSignupError as o, getDeviceContext as r, trackCtaClick as s, analytics_B_PSPMub_exports as t, trackEventWithUserId as u };
