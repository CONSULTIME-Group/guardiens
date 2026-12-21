import { r as __exportAll } from "../_runtime.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { i as __exportAll$1 } from "./heroBank-Cw4tEII8.mjs";
import { r as isInAppBrowser } from "./inAppBrowser-Cw2NEM2K.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/errorLogger-Da5MGSie.js
var errorLogger_Da5MGSie_exports = /* @__PURE__ */ __exportAll({
	i: () => sanitizeUrlSecrets,
	n: () => installGlobalErrorLogger,
	r: () => reportError,
	t: () => errorLogger_exports
});
/**
* Logger d'erreurs front, capture window.error + unhandledrejection.
* Envoie via RPC log_client_error qui groupe par fingerprint.
* Fire-and-forget, throttle local pour éviter les boucles.
*/
var errorLogger_exports = /* @__PURE__ */ __exportAll$1({
	detectThirdPartySource: () => detectThirdPartySource,
	extractLogicalSource: () => extractLogicalSource,
	installGlobalErrorLogger: () => installGlobalErrorLogger,
	isBrowserInjectedRecursion: () => isBrowserInjectedRecursion,
	reportError: () => reportError,
	sanitizeUrlSecrets: () => sanitizeUrlSecrets
});
var SENT_FINGERPRINTS = /* @__PURE__ */ new Map();
var THROTTLE_MS = 3e4;
var MAX_PER_SESSION = 50;
var sessionCount = 0;
/**
* Patterns d'erreurs non actionnables, ignorés silencieusement.
* - "Script error." : cross-origin sans stack (pixel FB, GA…)
* - chunks périmés : rechargement unique (src/lib/staleChunk.ts, lot F1),
*   messages Chrome, Firefox et Safari
* - ResizeObserver : warning bénin
* - réseau utilisateur / navigation annulée : non actionnable
*/
var IGNORED_PATTERNS = [
	/^Script error\.?$/i,
	/dynamically imported module/i,
	/Importing a module script failed/i,
	/Unable to preload CSS/i,
	/ChunkLoadError/i,
	/Loading chunk \d+ failed/i,
	/ResizeObserver loop/i,
	/Non-Error promise rejection captured/i,
	/NetworkError when attempting to fetch resource/i,
	/The (user|operation) (aborted|was aborted)/i,
	/AbortError/i,
	/Load failed/i,
	/Lock ".*" was (released|not granted) because/i,
	/lock:sb-.*-auth-token/i,
	/\.at is not a function/i,
	/'at' is not a function/i,
	/\.findLast(Index)? is not a function/i,
	/Object\.hasOwn is not a function/i,
	/Object Not Found Matching Id:\d+, MethodName:/i,
	/window\.ethereum/i,
	/^The provider is disconnected from (all chains|the specified chain)/i,
	/__firefox__/i
];
function shouldIgnore(message) {
	if (!message) return true;
	const normalized = message.trim();
	if (!normalized) return true;
	return IGNORED_PATTERNS.some((re) => re.test(normalized));
}
/**
* Signatures dans la stack trace qui révèlent du JS injecté par un WebView
* in-app, même si "source" est vide ou semble valide.
*/
var THIRD_PARTY_STACK_PATTERNS = [
	/setContactAutofillValuesFromBridge/i,
	/fbAutofill/i,
	/FB_IAB/i,
	/InstagramBridge/i,
	/__fbAppBridge/i,
	/TikTokBridge/i,
	/WebViewJavascriptBridge/i,
	/universal_link/i
];
/**
* Lot ERRFIX du 09/11 : récursion d'un script que Chrome sur iPhone injecte
* lui-même dans la page (traduction, remplissage, fonctions Closure renommées
* à chaque version : Ik/Gk en août, Qk/Ok en septembre, Bk/zk en novembre).
* Signature : navigateur CriOS, « Maximum call stack size exceeded », et
* aucune frame dans un fichier .js du site (toutes pointent la page elle-même,
* à des numéros de ligne absents du HTML servi : 231 pour 194 lignes).
* 6 dossiers depuis le 29/08/2026, tous CriOS, aucun autre navigateur.
*/
function isBrowserInjectedRecursion(message, stack, userAgent) {
	if (!/CriOS\//.test(userAgent ?? "")) return false;
	if (!/Maximum call stack size exceeded/i.test(message ?? "")) return false;
	const frames = (stack ?? "").split("\n").map((l) => l.trim()).filter(Boolean);
	if (frames.length === 0) return false;
	return !frames.some((f) => /\.(m?js|tsx?)(\?[^:]*)?:\d+:\d+/.test(f));
}
/**
* Détecte si une erreur provient de JS hors de notre bundle Vite.
* Retourne le motif (pour traçabilité dans l'admin) ou null si l'erreur
* vient bien de notre code.
*/
function detectThirdPartySource(source, stack) {
	if (stack && THIRD_PARTY_STACK_PATTERNS.some((re) => re.test(stack))) return "webview_bridge";
	if (stack) for (const line of stack.split("\n")) {
		const trimmed = line.trim();
		if (!/^at\s|^[^\s]*@/.test(trimmed)) continue;
		const urlMatch = trimmed.match(/((?:(?:chrome|moz|safari(?:-web)?|edge)-extension|https?):\/\/[^\s)]+)/i);
		if (!urlMatch) continue;
		if (/^(?:chrome|moz|safari(?:-web)?|edge)-extension:\/\//i.test(urlMatch[1])) return "extension";
		break;
	}
	if (source) {
		const trimmed = source.trim();
		if (!trimmed) return "empty_source";
		if (/^(chrome|moz|safari(-web)?|web)?-?extension:\/\//i.test(trimmed)) return "extension";
		if (/\/(gtag|gtm|fbevents|fbq|hotjar|intercom|snap_pixel|pixel|tiktok|clarity|hs-scripts)/i.test(trimmed) || /googletagmanager\.com|google-analytics\.com|connect\.facebook\.net|static\.hotjar\.com|widget\.intercom\.io/i.test(trimmed)) return "tracking_pixel";
		if (/^<anonymous>|^anonymous$|^about:blank/i.test(trimmed)) return "anonymous_inline";
		if (typeof window !== "undefined" && /^https?:\/\//i.test(trimmed)) try {
			if (new URL(trimmed).origin !== window.location.origin) return "cross_origin_script";
		} catch {
			return "cross_origin_script";
		}
	}
	if (!source && stack) {
		const lines = stack.split("\n").filter((l) => l.trim());
		if (lines.length > 0) {
			if (lines.filter((l) => /<anonymous>|\sat\s.*:\d+:\d+\)?$/i.test(l) && !/\/assets\/|\.tsx?:|\.jsx?:/i.test(l)).length / lines.length > .7) return "anonymous_inline";
		}
	}
	return null;
}
/**
* Sanitisation des chaînes URL-like avant stockage dans error_logs.
* Remplace la VALEUR des paramètres sensibles (jetons magic-link Supabase,
* code OAuth…) par "[redacted]", dans la query string comme dans le hash
* ou les fragments multiples (ex: "#/candidatures#access_token=...").
* Idempotente : une chaîne déjà sanitisée reste inchangée.
*/
var SENSITIVE_URL_PARAMS = /([?&#])((?:access_token|refresh_token|id_token|token_type|expires_at|expires_in|token|code))=[^&#]*/gi;
function sanitizeUrlSecrets(input) {
	if (typeof input !== "string") return input ?? null;
	return input.replace(SENSITIVE_URL_PARAMS, "$1$2=[redacted]");
}
var URL_LIKE_CONTEXT_KEYS = /* @__PURE__ */ new Set([
	"url",
	"referrer",
	"hash",
	"search"
]);
/**
* Sanitise les clés URL-like connues d'un contexte explicite.
* Non récursif : seules les valeurs string des clés listées sont traitées.
*/
function sanitizeExplicitContext(context) {
	if (!context) return null;
	let changed = false;
	const out = { ...context };
	for (const key of Object.keys(out)) {
		if (!URL_LIKE_CONTEXT_KEYS.has(key)) continue;
		const value = out[key];
		if (typeof value !== "string") continue;
		const sanitized = sanitizeUrlSecrets(value);
		if (sanitized !== value) {
			out[key] = sanitized;
			changed = true;
		}
	}
	return changed ? out : context;
}
function fingerprint(message, source, line) {
	const base = `${message}|${source ?? ""}|${line ?? ""}`.slice(0, 500);
	let hash = 0;
	for (let i = 0; i < base.length; i++) hash = (hash << 5) - hash + base.charCodeAt(i) | 0;
	return Math.abs(hash).toString(36);
}
/**
* Collecte un instantané de contexte enrichi pour aider à reproduire l'erreur :
* route React (pathname + search + hash), state du history, referrer, viewport,
* langue, fuseau horaire, état réseau/visibilité, plateforme, etc.
*
* Tout est best-effort : chaque champ est protégé par try/catch pour ne JAMAIS
* faire planter le logger lui-même.
*/
function collectRuntimeContext() {
	const ctx = {};
	if (typeof window === "undefined") return ctx;
	try {
		ctx.pathname = window.location.pathname;
		ctx.search = sanitizeUrlSecrets(window.location.search) || null;
		ctx.hash = sanitizeUrlSecrets(window.location.hash) || null;
		ctx.referrer = sanitizeUrlSecrets(document.referrer) || null;
	} catch {}
	try {
		const hs = window.history?.state;
		if (hs && typeof hs === "object") {
			const safe = {};
			for (const [k, v] of Object.entries(hs)) if (typeof v === "string") safe[k] = sanitizeUrlSecrets(v);
			else if (typeof v === "number" || typeof v === "boolean" || v === null) safe[k] = v;
			else if (v && typeof v === "object") safe[k] = "[object]";
			ctx.history_state = safe;
		}
	} catch {}
	try {
		ctx.viewport = `${window.innerWidth}x${window.innerHeight}`;
		ctx.dpr = window.devicePixelRatio ?? 1;
	} catch {}
	try {
		if (typeof screen !== "undefined") ctx.screen = `${screen.width}x${screen.height}`;
	} catch {}
	try {
		if (typeof navigator !== "undefined") {
			ctx.language = navigator.language ?? null;
			ctx.online = navigator.onLine;
			const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
			if (conn?.effectiveType) ctx.network = conn.effectiveType;
			if (typeof navigator.deviceMemory === "number") ctx.device_memory = navigator.deviceMemory;
			ctx.platform = navigator.platform ?? null;
		}
	} catch {}
	try {
		ctx.timezone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? null;
	} catch {}
	try {
		if (typeof document !== "undefined") {
			ctx.visibility = document.visibilityState;
			if (document.title) ctx.page_title = document.title.slice(0, 200);
		}
	} catch {}
	try {
		if (CURRENT_COMPONENT) ctx.component = CURRENT_COMPONENT;
	} catch {}
	return ctx;
}
/**
* Nom du composant logique courant (renseigné par les ErrorBoundary ou
* manuellement via setCurrentComponent). Permet de savoir d'où vient l'erreur
* sans dépendre uniquement du stack minifié.
*/
var CURRENT_COMPONENT = null;
async function send(payload) {
	if (sessionCount >= MAX_PER_SESSION) return;
	if (shouldIgnore(payload.message)) return;
	const inApp = isInAppBrowser();
	const sourceReason = detectThirdPartySource(payload.source, payload.stack);
	if (sourceReason === "extension") return;
	const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
	const thirdPartyReason = inApp ? "in_app_webview" : isBrowserInjectedRecursion(payload.message, payload.stack, ua) ? "browser_injected" : sourceReason;
	let severity = payload.severity ?? "error";
	let context = sanitizeExplicitContext(payload.context);
	if (thirdPartyReason) {
		severity = "ignored_third_party";
		context = {
			...context ?? {},
			filtered: true,
			filter_reason: thirdPartyReason,
			...inApp && typeof navigator !== "undefined" ? { detected_user_agent: navigator.userAgent.slice(0, 200) } : {}
		};
	} else context = {
		...collectRuntimeContext(),
		...context ?? {}
	};
	const now = Date.now();
	const last = SENT_FINGERPRINTS.get(payload.fingerprint);
	const throttle = thirdPartyReason ? 36e5 : THROTTLE_MS;
	if (last && now - last < throttle) return;
	SENT_FINGERPRINTS.set(payload.fingerprint, now);
	sessionCount++;
	try {
		const user = (await supabase.auth.getSession?.())?.data?.session?.user ?? null;
		await supabase.rpc("log_client_error", {
			_fingerprint: payload.fingerprint,
			_message: payload.message.slice(0, 2e3),
			_stack: sanitizeUrlSecrets(payload.stack?.slice(0, 5e3) ?? null),
			_source: sanitizeUrlSecrets(payload.source ?? null)?.slice(0, 500) ?? null,
			_line_no: payload.line_no ?? null,
			_col_no: payload.col_no ?? null,
			_url: typeof window !== "undefined" ? sanitizeUrlSecrets(window.location.href)?.slice(0, 500) ?? null : null,
			_user_agent: typeof navigator !== "undefined" ? navigator.userAgent.slice(0, 300) : null,
			_severity: severity,
			_context: context,
			_user_email: user?.email ?? null
		});
	} catch {}
}
/**
* Extrait une source logique éventuelle du contexte d'appel
* (ex: { source: "NetworkErrorMonitor" }) pour alimenter la colonne
* top-level error_logs.source, utilisée par NetworkErrorsSection.
*/
function extractLogicalSource(context) {
	const source = context?.source;
	return typeof source === "string" && source.trim() !== "" ? source : null;
}
function reportError(error, context, options) {
	const err = error instanceof Error ? error : new Error(String(error));
	send({
		fingerprint: options?.fingerprintKey ? fingerprint(options.fingerprintKey) : fingerprint(err.message, err.stack?.split("\n")[1]),
		message: err.message,
		stack: err.stack ?? null,
		source: extractLogicalSource(context),
		severity: "error",
		context
	});
}
var installed = false;
function installGlobalErrorLogger() {
	if (installed || typeof window === "undefined") return;
	installed = true;
	window.addEventListener("error", (event) => {
		const message = event.message || "Unknown error";
		const source = event.filename || null;
		send({
			fingerprint: fingerprint(message, source ?? void 0, event.lineno),
			message,
			stack: event.error?.stack ?? null,
			source,
			line_no: event.lineno ?? null,
			col_no: event.colno ?? null,
			severity: "error"
		});
	});
	window.addEventListener("unhandledrejection", (event) => {
		const reason = event.reason;
		let message;
		let stack = null;
		if (reason instanceof Error) {
			message = reason.message || reason.name || "Error";
			stack = reason.stack ?? null;
		} else if (typeof reason === "string") message = reason;
		else if (reason && typeof reason === "object") {
			const r = reason;
			const candidate = r.message || r.error_description || r.error || r.statusText || r.name || "";
			const keys = Object.keys(r).slice(0, 10).join(",");
			const serialized = (() => {
				try {
					return JSON.stringify(r)?.slice(0, 300);
				} catch {
					return "";
				}
			})();
			message = candidate || serialized || (keys ? `Empty rejection (keys: ${keys})` : "Empty rejection ({})");
		} else message = String(reason ?? "Unhandled rejection (no reason)");
		const isAbort = reason instanceof DOMException && reason.name === "AbortError" || /aborted|abort/i.test(message);
		const isEmptyNoise = !stack && reason && typeof reason === "object" && Object.keys(reason).length === 0;
		if (isAbort || isEmptyNoise) return;
		send({
			fingerprint: fingerprint(message),
			message: message.slice(0, 500),
			stack,
			severity: "unhandled_rejection"
		});
	});
}
//#endregion
export { sanitizeUrlSecrets as i, installGlobalErrorLogger as n, reportError as r, errorLogger_Da5MGSie_exports as t };
