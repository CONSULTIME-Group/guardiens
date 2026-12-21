import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { n as getStoredConsent } from "./cookieConsent-B_6Kwywx.mjs";
import { n as inAppHost } from "./inAppBrowser-Cw2NEM2K.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/signupSource-BOTczUEI.js
/**
* Lot SRC1 (12/11/2026) : source d'arrivée enregistrée à l'inscription.
*
* À la première page vue d'une visite, on retient d'où vient la personne :
* paramètres utm, TYPE d'identifiant de clic publicitaire (jamais sa valeur),
* domaine du site précédent, chemin d'entrée. La source vit en mémoire de
* page. Elle n'est copiée en sessionStorage (durée de l'onglet) qu'avec
* l'accord « Mesure d'audience ». Aucun localStorage, aucune conservation
* entre deux visites.
*
* Elle part ensuite avec l'inscription : métadonnées de signUp pour un
* compte par email (écrite par handle_new_user), paramètre signup_src de
* l'URL de retour pour Google (écrite par record_signup_source).
*/
var CLICK_ID_TYPES = [
	"gclid",
	"gbraid",
	"wbraid",
	"fbclid",
	"msclkid"
];
var IN_APP_HOSTS = [
	"instagram",
	"tiktok",
	"facebook"
];
var SIGNUP_SRC_PARAM = "signup_src";
var SIGNUP_SOURCE_SESSION_KEY = "guardiens_signup_source";
var OWN_HOSTS = /(^|\.)guardiens\.fr$|(^|\.)lovable\.app$|(^|\.)lovable\.dev$|^localhost$/;
var NEW_ACCOUNT_MAX_AGE_MS = 18e5;
var cleanValue = (v, max) => {
	return (v ?? "").toLowerCase().replace(/[^a-z0-9 _.+~-]/g, "").trim().slice(0, max) || void 0;
};
var referrerDomain = (referrer) => {
	if (!referrer) return void 0;
	try {
		const host = new URL(referrer).hostname.toLowerCase().replace(/^www\./, "");
		if (!host || OWN_HOSTS.test(host) || !/^[a-z0-9.-]{1,120}$/.test(host)) return void 0;
		return host;
	} catch {
		return;
	}
};
/** Construit la source d'une arrivée. Fonction pure. */
function buildSignupSource(input) {
	const params = new URLSearchParams(input.search || "");
	const src = {};
	const us = cleanValue(params.get("utm_source"), 80);
	const um = cleanValue(params.get("utm_medium"), 80);
	const uc = cleanValue(params.get("utm_campaign"), 120);
	if (us) src.us = us;
	if (um) src.um = um;
	if (uc) src.uc = uc;
	const ck = CLICK_ID_TYPES.find((k) => params.has(k));
	if (ck) src.ck = ck;
	const rd = referrerDomain(input.referrer);
	if (rd) src.rd = rd;
	const lp = (input.pathname || "/").split(/[?#]/)[0].slice(0, 200);
	src.lp = lp.startsWith("/") ? lp : "/";
	if (params.has("ref")) src.rf = 1;
	if (input.ap && IN_APP_HOSTS.includes(input.ap)) src.ap = input.ap;
	src.ts = (input.now ?? /* @__PURE__ */ new Date()).toISOString();
	return src;
}
var ADS_HOST = /(^|\.)(google|bing|qwant|duckduckgo|ecosia)\./;
var FACEBOOK_HOST = /(^|\.)(facebook|instagram|fb)\./;
var AI_HOST = /(^|\.)(chatgpt|openai|perplexity|gemini|claude|copilot)\./;
var PAID_MEDIUMS = [
	"cpc",
	"ppc",
	"paid",
	"paid_social",
	"paidsocial",
	"paid-social",
	"ads",
	"cpm"
];
var FACEBOOK_SOURCES = ["facebook", "fb"];
var INSTAGRAM_HOST = /(^|\.)instagram\./;
var INSTAGRAM_SOURCES = ["instagram", "ig"];
var YOUTUBE_HOST = /(^|\.)(youtube|youtu)\./;
var YOUTUBE_SOURCES = ["youtube", "yt"];
var TIKTOK_HOST = /(^|\.)tiktok\./;
/**
* Canal d'une source, par ordre de priorité. Même règle que la fonction
* derive_signup_channel de la base, qui fait foi (parité verrouillée par
* src/__tests__/src1/ et scripts/test-src1-source-inscription.mjs).
*/
function deriveSignupChannel(src) {
	const s = src ?? {};
	const rd = `${s.rd ?? ""}.`;
	const us = s.us ?? "";
	if (s.ck === "gclid" || s.ck === "gbraid" || s.ck === "wbraid") return "google_ads";
	if (s.ck === "fbclid" && PAID_MEDIUMS.includes(s.um ?? "")) return "facebook_ads";
	if (us === "email") return "email";
	if (s.rf === 1) return "parrainage";
	if (us === "tiktok" || s.rd && TIKTOK_HOST.test(rd)) return "tiktok";
	if (YOUTUBE_SOURCES.includes(us) || s.rd && YOUTUBE_HOST.test(rd)) return "youtube";
	if (INSTAGRAM_SOURCES.includes(us) || s.rd && INSTAGRAM_HOST.test(rd)) return "instagram";
	if (s.ap === "instagram" && !us) return "instagram";
	if (s.ap === "tiktok" && !us) return "tiktok";
	if (s.ap === "facebook" && !us) return "facebook";
	if (s.ck === "fbclid" || s.rd && FACEBOOK_HOST.test(rd) || FACEBOOK_SOURCES.includes(us)) return "facebook";
	if (!s.ck && s.rd && ADS_HOST.test(rd)) return "recherche_naturelle";
	if (s.rd && AI_HOST.test(rd) || /^(chatgpt|openai|perplexity|gemini|claude|copilot)/.test(us)) return "ia";
	if (s.rd || us) return "autre_site";
	return "direct";
}
/**
* JSON compact, 300 caractères au plus. Le chemin d'entrée tombe d'abord ;
* la campagne (publication d'origine) et la source tombent en dernier
* (lot TRF1, P2 : la campagne tombait en premier).
*/
function encodeSignupSource(src) {
	const copy = { ...src };
	for (const drop of [
		"lp",
		"um",
		"rd",
		"uc",
		"us"
	]) {
		if (JSON.stringify(copy).length <= 300) break;
		delete copy[drop];
	}
	return JSON.stringify(copy);
}
function decodeSignupSource(raw) {
	if (!raw || raw.length > 300) return null;
	try {
		const p = JSON.parse(raw);
		if (!p || typeof p !== "object" || Array.isArray(p)) return null;
		const out = {};
		const us = cleanValue(typeof p.us === "string" ? p.us : "", 80);
		const um = cleanValue(typeof p.um === "string" ? p.um : "", 80);
		const uc = cleanValue(typeof p.uc === "string" ? p.uc : "", 120);
		if (us) out.us = us;
		if (um) out.um = um;
		if (uc) out.uc = uc;
		if (typeof p.ck === "string" && CLICK_ID_TYPES.includes(p.ck)) out.ck = p.ck;
		if (typeof p.rd === "string" && /^[a-z0-9.-]{1,120}$/.test(p.rd)) out.rd = p.rd;
		if (typeof p.lp === "string" && p.lp.startsWith("/")) out.lp = p.lp.split(/[?#]/)[0].slice(0, 200);
		if (p.rf === 1) out.rf = 1;
		if (typeof p.ts === "string" && Number.isFinite(Date.parse(p.ts))) out.ts = p.ts;
		if (typeof p.ap === "string" && IN_APP_HOSTS.includes(p.ap)) out.ap = p.ap;
		return out;
	} catch {
		return null;
	}
}
/** Remplace la valeur des identifiants de clic par 1 dans une chaîne de recherche. */
function maskClickIds(search) {
	if (!search) return void 0;
	const params = new URLSearchParams(search);
	let touched = false;
	for (const key of CLICK_ID_TYPES) if (params.has(key)) {
		params.set(key, "1");
		touched = true;
	}
	if (!touched) return search;
	const out = params.toString();
	return out ? `?${out}` : void 0;
}
var memorySource = null;
var consentListening = false;
var persistIfAllowed = () => {
	if (!memorySource || typeof window === "undefined") return;
	try {
		if (getStoredConsent() === "granted") sessionStorage.setItem(SIGNUP_SOURCE_SESSION_KEY, JSON.stringify(memorySource));
		else sessionStorage.removeItem(SIGNUP_SOURCE_SESSION_KEY);
	} catch {}
};
var readSessionSource = () => {
	try {
		if (getStoredConsent() !== "granted") return null;
		return decodeSignupSource(sessionStorage.getItem(SIGNUP_SOURCE_SESSION_KEY));
	} catch {
		return null;
	}
};
var readUrlSource = () => {
	try {
		return decodeSignupSource(new URLSearchParams(window.location.search).get(SIGNUP_SRC_PARAM));
	} catch {
		return null;
	}
};
/**
* À appeler à chaque page vue : seule la première de la visite compte, la
* première source n'est jamais écrasée. Au retour de Google, la source
* portée par l'URL (signup_src) prime sur ce retour lui-même.
*/
function captureSignupSource(input) {
	if (typeof window === "undefined" || memorySource) return;
	memorySource = readUrlSource() ?? readSessionSource() ?? buildSignupSource({
		...input,
		ap: inAppHost()
	});
	persistIfAllowed();
	if (!consentListening) {
		consentListening = true;
		window.addEventListener("consent-changed", persistIfAllowed);
	}
}
function getSignupSource() {
	if (memorySource) return memorySource;
	if (typeof window === "undefined") return null;
	return readUrlSource() ?? readSessionSource();
}
/** Ajoute ?signup_src= à l'URL de retour de Google. Sans source, URL inchangée. */
function withSignupSrcParam(target) {
	const src = getSignupSource();
	if (!src) return target;
	return `${target}${target.includes("?") ? "&" : "?"}${SIGNUP_SRC_PARAM}=${encodeURIComponent(encodeSignupSource(src))}`;
}
function clearSignupSrcParam() {
	try {
		const url = new URL(window.location.href);
		if (url.searchParams.has("signup_src")) {
			url.searchParams.delete(SIGNUP_SRC_PARAM);
			window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
		}
	} catch {}
}
/** Un membre existant ne déclenche aucun appel : compte de moins de 30 minutes, créé par un fournisseur externe. */
function shouldRecordSignupSource(user, now = Date.now()) {
	const created = Date.parse(user.created_at ?? "");
	if (!Number.isFinite(created) || now - created > NEW_ACCOUNT_MAX_AGE_MS || now < created - 6e4) return false;
	return (user.app_metadata?.provider ?? "email") !== "email";
}
var recorded = false;
/**
* À appeler dans fetchProfile. Une fois par page, seulement pour un compte
* tout juste créé par Google. Le serveur recalcule le canal et n'écrase
* jamais une source déjà enregistrée.
*/
async function recordPendingSignupSource(user) {
	if (recorded || !shouldRecordSignupSource(user)) {
		clearSignupSrcParam();
		return;
	}
	const src = getSignupSource();
	recorded = true;
	if (src) try {
		await supabase.rpc("record_signup_source", { p: src });
	} catch {}
	clearSignupSrcParam();
}
//#endregion
export { recordPendingSignupSource as a, maskClickIds as i, deriveSignupChannel as n, withSignupSrcParam as o, getSignupSource as r, captureSignupSource as t };
