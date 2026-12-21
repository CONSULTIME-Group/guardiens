import { i as __toESM } from "../_runtime.mjs";
import { t as dehydrate } from "../_libs/tanstack__query-core3.mjs";
import { t as require_lib } from "../_libs/xss.mjs";
import { AsyncLocalStorage } from "node:async_hooks";
//#region node_modules/.nitro/vite/services/ssr/index.js
var import_lib = /* @__PURE__ */ __toESM(require_lib());
var lastCapturedError;
var TTL_MS = 5e3;
function record(error) {
	lastCapturedError = {
		error,
		at: Date.now()
	};
}
var CAUSE_DEPTH_LIMIT = 5;
var DESCRIPTION_LENGTH_LIMIT = 8e3;
function describeError(error) {
	const parts = [];
	let current = error;
	for (let depth = 0; depth < CAUSE_DEPTH_LIMIT && current != null; depth++) {
		if (!(current instanceof Error)) {
			parts.push(typeof current === "string" ? current : safeStringify(current));
			break;
		}
		const label = depth === 0 ? "" : "caused by: ";
		const status = describeStatus(current);
		parts.push(`${label}${current.stack ?? `${current.name}: ${current.message}`}${status}`);
		current = current.cause;
	}
	return parts.join("\n").slice(0, DESCRIPTION_LENGTH_LIMIT);
}
function describeStatus(error) {
	const { status, statusCode } = error;
	const value = status ?? statusCode;
	return typeof value === "number" ? ` (status ${value})` : "";
}
function safeStringify(value) {
	try {
		return JSON.stringify(value) ?? String(value);
	} catch {
		return String(value);
	}
}
function isErrorLike(value) {
	return value instanceof Error;
}
var originalConsoleError = console.error.bind(console);
console.error = (...args) => {
	originalConsoleError(...args.map((arg) => {
		if (!isErrorLike(arg)) return arg;
		record(arg);
		return describeError(arg);
	}));
};
if (typeof globalThis.addEventListener === "function") {
	globalThis.addEventListener("error", (event) => record(event.error ?? event));
	globalThis.addEventListener("unhandledrejection", (event) => record(event.reason));
}
function consumeLastCapturedError() {
	if (!lastCapturedError) return void 0;
	if (Date.now() - lastCapturedError.at > TTL_MS) {
		lastCapturedError = void 0;
		return;
	}
	const { error } = lastCapturedError;
	lastCapturedError = void 0;
	return error;
}
/**
* Assainisseur HTML du rendu serveur (lot SSR-B).
*
* DOMPurify a besoin d'un DOM et ne tourne que dans le navigateur. Sur le serveur, le meme
* HTML (articles, pages ville) passe par une liste blanche de balises et d'attributs : tout
* script, gestionnaire d'evenement ou adresse javascript: est retire. Ce fichier n'est importe
* que par src/server.ts, il ne part donc jamais dans le code envoye au navigateur.
*/
var { FilterXSS, getDefaultWhiteList } = import_lib.default;
var GLOBAL_ATTRS = /* @__PURE__ */ new Set([
	"class",
	"id",
	"title",
	"lang",
	"role",
	"tabindex",
	"target",
	"rel",
	"loading",
	"decoding",
	"width",
	"height",
	"colspan",
	"rowspan",
	"scope",
	"open"
]);
var whiteList = getDefaultWhiteList();
whiteList.picture = [];
whiteList.source = [
	"src",
	"srcset",
	"type",
	"media",
	"sizes"
];
whiteList.img = [
	...whiteList.img ?? [],
	"srcset",
	"sizes"
];
whiteList.button = ["type"];
whiteList.figure = whiteList.figure ?? [];
whiteList.figcaption = whiteList.figcaption ?? [];
var filter = new FilterXSS({
	whiteList,
	stripIgnoreTag: true,
	stripIgnoreTagBody: [
		"script",
		"style",
		"iframe",
		"object",
		"embed"
	],
	onIgnoreTagAttr(_tag, name, value) {
		const attr = name.toLowerCase();
		if (attr.startsWith("on")) return "";
		if (GLOBAL_ATTRS.has(attr) || attr.startsWith("data-") || attr.startsWith("aria-")) return `${attr}="${value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;")}"`;
		return "";
	}
});
function sanitizeHtmlOnServer(html) {
	return filter.process(html);
}
function renderErrorPage() {
	return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>This page didn't load</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      body { font: 15px/1.5 system-ui, -apple-system, sans-serif; background: #fafafa; color: #111; display: grid; place-items: center; min-height: 100vh; margin: 0; padding: 1.5rem; }
      .card { max-width: 28rem; width: 100%; text-align: center; padding: 2rem; }
      h1 { font-size: 1.25rem; margin: 0 0 0.5rem; }
      p { color: #4b5563; margin: 0 0 1.5rem; }
      .actions { display: flex; gap: 0.5rem; justify-content: center; flex-wrap: wrap; }
      a, button { padding: 0.5rem 1rem; border-radius: 0.375rem; font: inherit; cursor: pointer; text-decoration: none; border: 1px solid transparent; }
      .primary { background: #111; color: #fff; }
      .secondary { background: #fff; color: #111; border-color: #d1d5db; }
    </style>
  </head>
  <body>
    <div class="card">
      <h1>This page didn't load</h1>
      <p>Something went wrong on our end. You can try refreshing or head back home.</p>
      <div class="actions">
        <button class="primary" onclick="location.reload()">Try again</button>
        <a class="secondary" href="/">Go home</a>
      </div>
    </div>
  </body>
</html>`;
}
var HTML_CACHE_STALE_SECONDS = 86400;
var PUBLIC_FAMILIES = /^\/(?:$|(?:tarifs|faq|contact|a-propos|manifeste|gardien-urgence|grades|associations|actualites|guides|house-sitting|departement|races|auteurs|gardiens|annonces|petites-missions|sorties|projets|pros)(?:\/|$))/;
var PRIVATE_LEAF = /\/(?:creer|proposer|publier|alertes|modifier|edit|demo)(?:\/|$)/;
var TRACKING_PARAM = /^(?:utm_[a-z]+|fbclid|gclid|msclkid|ref)$/i;
var memory = /* @__PURE__ */ new Map();
var memoryBytes = 0;
var edgeBroken = false;
/** Garde en memoire, la plus ancienne entree sort la premiere (ordre d'insertion de Map). */
var memoryCache = {
	async match(key) {
		const entry = memory.get(key.url);
		if (!entry) return void 0;
		return new Response(entry.body, {
			status: 200,
			headers: entry.headers
		});
	},
	async put(key, response) {
		const body = await response.text();
		const bytes = body.length * 2;
		if (bytes > 25165824 / 4) return;
		const previous = memory.get(key.url);
		if (previous) {
			memoryBytes -= previous.bytes;
			memory.delete(key.url);
		}
		memory.set(key.url, {
			body,
			headers: [...response.headers.entries()],
			bytes
		});
		memoryBytes += bytes;
		for (const [oldKey, old] of memory) {
			if (memory.size <= 120 && memoryBytes <= 25165824) break;
			memory.delete(oldKey);
			memoryBytes -= old.bytes;
		}
	}
};
function edgeCache() {
	if (edgeBroken) return null;
	try {
		return globalThis.caches?.default ?? null;
	} catch {
		return null;
	}
}
/** Adresse de cache d'une requete, ou null si la page ne se garde pas. */
function htmlCacheKey(request, mobile) {
	if (request.method !== "GET") return null;
	const url = new URL(request.url);
	if (!PUBLIC_FAMILIES.test(url.pathname) || PRIVATE_LEAF.test(url.pathname)) return null;
	for (const name of url.searchParams.keys()) if (!TRACKING_PARAM.test(name)) return null;
	return `https://${request.headers.get("x-forwarded-host") ?? url.host}${url.pathname.length > 1 ? url.pathname.replace(/\/+$/, "") : "/"}?__ssr=${mobile ? "m" : "d"}`;
}
function forcedReload(request) {
	return /no-cache|no-store/i.test(request.headers.get("cache-control") ?? "") || /no-cache/i.test(request.headers.get("pragma") ?? "");
}
function stamped(response, state, ageSeconds, why, cacheable) {
	const headers = new Headers(response.headers);
	headers.set("x-ssr-cache", state);
	if (why) headers.set("x-ssr-cache-why", why);
	if (ageSeconds !== void 0) headers.set("x-ssr-cache-age", String(ageSeconds));
	if (cacheable && response.status === 200 && !headers.has("x-ssr-failed")) {
		headers.set("x-ssr-cacheable", String(300));
		headers.set("x-ssr-variant", cacheable);
	}
	headers.set("cache-control", "private, no-cache");
	headers.delete("x-ssr-rendered-at");
	return new Response(response.body, {
		status: response.status,
		headers
	});
}
async function store(cache, key, response) {
	if (response.status !== 200) return;
	if (response.headers.has("x-ssr-failed")) return;
	if (!(response.headers.get("content-type") ?? "").includes("text/html")) return;
	const headers = new Headers(response.headers);
	headers.set("cache-control", `public, max-age=${HTML_CACHE_STALE_SECONDS}`);
	headers.set("x-ssr-rendered-at", String(Date.now()));
	headers.delete("set-cookie");
	await cache.put(new Request(key), new Response(response.body, {
		status: 200,
		headers
	}));
}
/** Sert la page depuis le cache quand c'est permis, sinon la rend et la garde. */
async function withHtmlCache(request, mobile, ctx, render) {
	const key = htmlCacheKey(request, mobile);
	if (!key) return stamped(await render(), "bypass");
	const variant = mobile ? "m" : "d";
	let cache = edgeCache() ?? memoryCache;
	const place = () => cache === memoryCache ? "memory" : "edge";
	const fallBack = (error) => {
		if (cache === memoryCache) return false;
		edgeBroken = true;
		cache = memoryCache;
		console.error("[ssr-cache] API de cache indisponible, garde en memoire", error);
		return true;
	};
	const read = async () => {
		try {
			return await cache.match(new Request(key));
		} catch (error) {
			return fallBack(error) ? await cache.match(new Request(key)) : void 0;
		}
	};
	const renderAndStore = async () => {
		const fresh = await render();
		try {
			await store(cache, key, fresh.clone());
		} catch (error) {
			if (fallBack(error)) await store(cache, key, fresh.clone()).catch(() => void 0);
		}
		return fresh;
	};
	const done = (response, state, age, why) => {
		const out = stamped(response, state, age, why, variant);
		out.headers.set("x-ssr-cache-store", place());
		return out;
	};
	let why = "forced";
	if (!forcedReload(request)) {
		why = "empty";
		const cached = await read();
		if (cached) {
			const renderedAt = Number(cached.headers.get("x-ssr-rendered-at") ?? 0);
			const age = Math.max(0, Math.round((Date.now() - renderedAt) / 1e3));
			if (renderedAt && age <= 300) return done(cached, "hit", age);
			const waiter = ctx;
			if (renderedAt && age <= 86400 && typeof waiter?.waitUntil === "function") {
				waiter.waitUntil(renderAndStore().catch((error) => console.error("[ssr-cache] rafraichissement", error)));
				return done(cached, "stale", age);
			}
			why = "expired";
		}
	}
	const fresh = await renderAndStore();
	if (request.headers.has("x-ssr-debug")) why += await read() ? ",kept" : ",lost";
	return done(fresh, "miss", void 0, why);
}
var serverEntry;
async function getServerEntry() {
	if (serverEntry) return serverEntry;
	const m = await import("./server-CubwBCh8.mjs");
	serverEntry = m.default ?? m;
	return serverEntry;
}
async function normalizeCatastrophicSsrResponse(response) {
	if (response.status < 500) return response;
	if (!(response.headers.get("content-type") ?? "").includes("application/json")) return response;
	const body = await response.clone().text();
	if (!isH3SwallowedErrorBody(body)) return response;
	console.error(consumeLastCapturedError() ?? /* @__PURE__ */ new Error(`h3 swallowed SSR error: ${body}`));
	return new Response(renderErrorPage(), {
		status: 500,
		headers: { "content-type": "text/html; charset=utf-8" }
	});
}
function isH3SwallowedErrorBody(body) {
	try {
		const payload = JSON.parse(body);
		return payload.unhandled === true && payload.message === "HTTPError";
	} catch {
		return false;
	}
}
var ssrContext = new AsyncLocalStorage();
globalThis.__guardiensSsr = ssrContext;
globalThis.__guardiensSanitize = sanitizeHtmlOnServer;
var SSR_MAX_PASSES = 6;
var SSR_QUERY_TIMEOUT_MS = 6e3;
function isDocumentRequest(request) {
	if (request.method !== "GET") return false;
	const { pathname } = new URL(request.url);
	if (pathname.startsWith("/_") || pathname.startsWith("/api/") || pathname.startsWith("/assets/")) return false;
	if (/\.[a-z0-9]{2,5}$/i.test(pathname)) return false;
	const accept = request.headers.get("accept") ?? "";
	return accept === "" || accept.includes("text/html") || accept.includes("*/*");
}
function queryIsEnabled(query) {
	const enabled = query.options.enabled;
	if (enabled === void 0 || enabled === true) return true;
	if (typeof enabled === "function") try {
		return enabled(query) !== false;
	} catch {
		return false;
	}
	return false;
}
function withTimeout(promise, ms) {
	return new Promise((resolve, reject) => {
		const timer = setTimeout(() => reject(/* @__PURE__ */ new Error("ssr query timeout")), ms);
		promise.then((value) => {
			clearTimeout(timer);
			resolve(value);
		}, (error) => {
			clearTimeout(timer);
			reject(error);
		});
	});
}
function safeJson(value) {
	return JSON.stringify(value).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}
var CRAWLER_RE = /bot\b|bot\/|crawl|spider|slurp|facebookexternalhit|whatsapp\/|telegrambot|prerender|bingpreview|linkedinbot|embedly|quora link|pinterestbot|pinterest\/0|vkshare|yandex|baidu|duckduck|applebot|gptbot|claude|perplexity|anthropic|ccbot|bytespider|amazonbot|mistral|google-inspectiontool|googleother/i;
function guessMobile(request) {
	const ua = request.headers.get("user-agent") ?? "";
	if (!ua || CRAWLER_RE.test(ua)) return false;
	if (request.headers.get("sec-ch-ua-mobile") === "?1") return true;
	if (/iPad|Tablet/i.test(ua)) return false;
	return /Mobi|iPhone|iPod|Android.+Mobile/i.test(ua);
}
/**
* Domaine d'aperçu (pages en noindex). Constat du 20/12/2026 en production : l'hébergement
* Lovable remplace x-forwarded-host par guardiens.lovable.app, l'ancienne règle « tout
* .lovable.app » mettait donc tout guardiens.fr en noindex dans le HTML du serveur. Seuls les
* domaines d'aperçu de l'éditeur comptent : preview--…, id-preview--…, *.lovableproject.com.
*/
function isPreviewHost(host) {
	const h = host.toLowerCase().split(":")[0];
	return /^(?:id-)?preview--[^.]+\.lovable\.app$/.test(h) || /\.lovableproject\.com$/.test(h);
}
/** Chemin de redirection du meme site (jamais une autre origine), ou null. */
function sameSiteTarget(to, base) {
	try {
		const target = new URL(to, base);
		if (target.origin !== base.origin) return null;
		const path = `${target.pathname}${target.search}${target.hash}`;
		return path === `${base.pathname}${base.search}` ? null : path;
	} catch {
		return null;
	}
}
async function renderDocument(handler, request, env, ctx) {
	const url = new URL(request.url);
	const store = {
		previewHost: isPreviewHost(request.headers.get("x-forwarded-host") ?? url.host),
		mobile: guessMobile(request)
	};
	const attempted = /* @__PURE__ */ new Set();
	let response;
	let html = "";
	let passes = 0;
	let fetched = 0;
	let failed = 0;
	while (passes < SSR_MAX_PASSES) {
		passes += 1;
		store.client = void 0;
		store.meta = void 0;
		store.extras = void 0;
		store.redirect = void 0;
		const pass = await ssrContext.run(store, async () => {
			const res = await handler.fetch(request.clone(), env, ctx);
			const type = res.headers.get("content-type") ?? "";
			if (!((res.status === 200 || res.status === 404) && type.includes("text/html"))) return {
				res,
				text: null
			};
			return {
				res,
				text: await res.text()
			};
		});
		response = pass.res;
		if (pass.text === null) return normalizeCatastrophicSsrResponse(response);
		html = pass.text;
		const client = store.client;
		const pending = client ? client.getQueryCache().getAll().filter((q) => q.state.status === "pending" && typeof q.options.queryFn === "function" && !attempted.has(q.queryHash) && queryIsEnabled(q)) : [];
		if (client && pending.length > 0) {
			const settled = await Promise.allSettled(pending.map((q) => {
				attempted.add(q.queryHash);
				return withTimeout(q.fetch(), SSR_QUERY_TIMEOUT_MS);
			}));
			fetched += pending.length;
			failed += settled.filter((r) => r.status === "rejected").length;
			store.dehydrated = dehydrate(client, { shouldDehydrateQuery: (q) => q.state.status === "success" });
		}
		const head = {
			meta: store.meta,
			extras: store.extras ?? []
		};
		const metaChanged = JSON.stringify(head) !== JSON.stringify(store.head ?? { extras: [] });
		store.head = head;
		if (pending.length === 0 && !metaChanged) break;
	}
	const meta = store.head?.meta;
	const headers = new Headers(response.headers);
	headers.delete("content-length");
	headers.set("x-ssr-passes", String(passes));
	headers.set("x-ssr-queries", String(fetched));
	if (failed > 0) headers.set("x-ssr-failed", String(failed));
	const location = meta?.header?.match(/^location:\s*(\S+)/i)?.[1];
	if (meta?.statusCode && meta.statusCode >= 300 && meta.statusCode < 400 && location) {
		headers.set("location", location);
		headers.delete("content-type");
		return new Response(null, {
			status: meta.statusCode,
			headers
		});
	}
	const target = store.redirect ? sameSiteTarget(store.redirect, url) : null;
	if (target && (response.status === 200 || response.status === 404)) {
		headers.set("location", target);
		headers.delete("content-type");
		return new Response(null, {
			status: 302,
			headers
		});
	}
	if (!meta) headers.set("x-robots-tag", "noindex");
	const payload = `<script>window.__GUARDIENS_SSR__=${safeJson({
		rq: store.dehydrated,
		head: store.head,
		path: url.pathname,
		mobile: store.mobile
	})}<\/script>`;
	const at = html.indexOf("</head>");
	const body = at === -1 ? html : html.slice(0, at) + payload + html.slice(at);
	const status = meta?.statusCode && meta.statusCode >= 400 ? meta.statusCode : response.status;
	return new Response(body, {
		status,
		headers
	});
}
var server_default = { async fetch(request, env, ctx) {
	try {
		const handler = await getServerEntry();
		if (isDocumentRequest(request)) return await withHtmlCache(request, guessMobile(request), ctx, () => renderDocument(handler, request, env, ctx));
		return await normalizeCatastrophicSsrResponse(await handler.fetch(request, env, ctx));
	} catch (error) {
		console.error(error);
		return new Response(renderErrorPage(), {
			status: 500,
			headers: { "content-type": "text/html; charset=utf-8" }
		});
	}
} };
//#endregion
export { server_default as default, isPreviewHost, sameSiteTarget, renderErrorPage as t };
