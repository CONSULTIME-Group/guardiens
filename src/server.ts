import "./lib/error-capture";

import { AsyncLocalStorage } from "node:async_hooks";
import { dehydrate, type Query, type QueryClient } from "@tanstack/react-query";
import { consumeLastCapturedError } from "./lib/error-capture";
import type { SsrStore } from "./lib/ssr/sink";
import { sanitizeHtmlOnServer } from "./lib/ssr/sanitize.server";
import { renderErrorPage } from "./lib/error-page";
import { withHtmlCache } from "./lib/ssr/htmlCache.server";
import { relayAuthEmail } from "./lib/authEmailRelay.server";
import { emailClickPage } from "./lib/emailClickPage.server";
import { installServerPass, refusedReads, relayVisitorRead } from "./lib/visitorReads.server";

// Lot DATA1 : les lectures du rendu portent le laissez-passer des listes de membres.
installServerPass();

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntry: ServerEntry | undefined;

// Cache the loaded module, not the pending import: on Workers a promise shared across
// requests never settles if the request that created it is cancelled.
async function getServerEntry(): Promise<ServerEntry> {
  if (serverEntry) return serverEntry;
  const m = await import("@tanstack/react-start/server-entry");
  serverEntry = (m.default ?? m) as ServerEntry;
  return serverEntry;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

// ─── Lot SSR-B (20/12/2026) : rendu serveur des pages publiques, donnees comprises ───
//
// Les pages lisent leurs donnees avec useQuery et ecrivent leurs balises avec PageMeta, deux
// mecanismes qui ne tournent que dans le navigateur. Plutot que de reecrire chaque page, le
// serveur rend le document en plusieurs passes :
//   1. une passe releve les lectures demandees (requetes en attente dans le QueryClient) et
//      les balises voulues par PageMeta ;
//   2. le serveur execute ces lectures, puis rend a nouveau avec les donnees en cache ;
//   3. il recommence tant qu'une passe demande de nouvelles lectures (lectures en cascade) ou
//      que les balises changent, dans la limite de SSR_MAX_PASSES.
// Le cache final part dans la page (window.__GUARDIENS_SSR__) : le navigateur repart du meme
// etat. Le code HTTP declare par PageMeta (404, 301 avec Location) devient un vrai code HTTP.
const ssrContext = new AsyncLocalStorage<SsrStore>();
(globalThis as { __guardiensSsr?: AsyncLocalStorage<SsrStore> }).__guardiensSsr = ssrContext;
(globalThis as { __guardiensSanitize?: (html: string) => string }).__guardiensSanitize = sanitizeHtmlOnServer;

const SSR_MAX_PASSES = 6;
const SSR_QUERY_TIMEOUT_MS = 6000;

function isDocumentRequest(request: Request): boolean {
  if (request.method !== "GET") return false;
  const { pathname } = new URL(request.url);
  if (pathname.startsWith("/_") || pathname.startsWith("/api/") || pathname.startsWith("/assets/")) return false;
  if (/\.[a-z0-9]{2,5}$/i.test(pathname)) return false;
  const accept = request.headers.get("accept") ?? "";
  return accept === "" || accept.includes("text/html") || accept.includes("*/*");
}

function queryIsEnabled(query: Query): boolean {
  const enabled = (query.options as { enabled?: unknown }).enabled;
  if (enabled === undefined || enabled === true) return true;
  if (typeof enabled === "function") {
    try {
      return (enabled as (q: Query) => boolean)(query) !== false;
    } catch {
      return false;
    }
  }
  return false;
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("ssr query timeout")), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

function safeJson(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

// Robots d'indexation et d'apercu : variante ordinateur, comme la copie Prerender qu'ils
// recevaient (rendue en grande largeur). Les outils de mesure (Lighthouse) restent des visiteurs.
const CRAWLER_RE = /bot\b|bot\/|crawl|spider|slurp|facebookexternalhit|whatsapp\/|telegrambot|prerender|bingpreview|linkedinbot|embedly|quora link|pinterestbot|pinterest\/0|vkshare|yandex|baidu|duckduck|applebot|gptbot|claude|perplexity|anthropic|ccbot|bytespider|amazonbot|mistral|google-inspectiontool|googleother/i;

function guessMobile(request: Request): boolean {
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
export function isPreviewHost(host: string): boolean {
  const h = host.toLowerCase().split(":")[0];
  return /^(?:id-)?preview--[^.]+\.lovable\.app$/.test(h) || /\.lovableproject\.com$/.test(h);
}

/** Chemin de redirection du meme site (jamais une autre origine), ou null. */
export function sameSiteTarget(to: string, base: URL): string | null {
  try {
    const target = new URL(to, base);
    if (target.origin !== base.origin) return null;
    const path = `${target.pathname}${target.search}${target.hash}`;
    return path === `${base.pathname}${base.search}` ? null : path;
  } catch {
    return null;
  }
}

async function renderDocument(handler: ServerEntry, request: Request, env: unknown, ctx: unknown): Promise<Response> {
  const url = new URL(request.url);
  const host = request.headers.get("x-forwarded-host") ?? url.host;
  const store: SsrStore = { previewHost: isPreviewHost(host), mobile: guessMobile(request) };
  const attempted = new Set<string>();
  let response: Response | undefined;
  let html = "";
  let passes = 0;
  let fetched = 0;
  let failed = 0;
  const refusedBefore = refusedReads();

  while (passes < SSR_MAX_PASSES) {
    passes += 1;
    store.client = undefined;
    store.meta = undefined;
    store.extras = undefined;
    store.redirect = undefined;
    const pass = await ssrContext.run(store, async () => {
      const res = await handler.fetch(request.clone(), env, ctx);
      const type = res.headers.get("content-type") ?? "";
      // Redirection, erreur ou reponse non HTML : rendue telle quelle, sans autre passe.
      const renderable = (res.status === 200 || res.status === 404) && type.includes("text/html");
      if (!renderable) return { res, text: null as string | null };
      return { res, text: await res.text() };
    });
    response = pass.res;
    if (pass.text === null) return normalizeCatastrophicSsrResponse(response);
    html = pass.text;

    const client = store.client as QueryClient | undefined;
    const pending = client
      ? client
          .getQueryCache()
          .getAll()
          .filter(
            (q) =>
              q.state.status === "pending" &&
              typeof (q.options as { queryFn?: unknown }).queryFn === "function" &&
              !attempted.has(q.queryHash) &&
              queryIsEnabled(q),
          )
      : [];
    if (client && pending.length > 0) {
      const settled = await Promise.allSettled(
        pending.map((q) => {
          attempted.add(q.queryHash);
          return withTimeout(q.fetch(), SSR_QUERY_TIMEOUT_MS);
        }),
      );
      fetched += pending.length;
      failed += settled.filter((r) => r.status === "rejected").length;
      store.dehydrated = dehydrate(client, { shouldDehydrateQuery: (q) => q.state.status === "success" });
    }
    const head = { meta: store.meta, extras: store.extras ?? [] };
    const metaChanged = JSON.stringify(head) !== JSON.stringify(store.head ?? { extras: [] });
    store.head = head;
    if (pending.length === 0 && !metaChanged) break;
  }

  const meta = store.head?.meta;
  const headers = new Headers(response!.headers);
  headers.delete("content-length");
  headers.set("x-ssr-passes", String(passes));
  headers.set("x-ssr-queries", String(fetched));
  // Lot DATA1 : une liste refusée par la base compte comme une lecture en echec.
  failed += refusedReads() - refusedBefore;
  // Lot SSR-C : une lecture en echec ou hors delai donne une page incomplete, jamais gardee en cache.
  if (failed > 0) headers.set("x-ssr-failed", String(failed));

  // Redirection permanente declaree par la page (ancien meta prerender-header).
  const location = meta?.header?.match(/^location:\s*(\S+)/i)?.[1];
  if (meta?.statusCode && meta.statusCode >= 300 && meta.statusCode < 400 && location) {
    headers.set("location", location);
    headers.delete("content-type");
    return new Response(null, { status: meta.statusCode, headers });
  }

  // Redirection rendue par la derniere passe (composant Navigate) : 302 vers une adresse du site.
  const target = store.redirect ? sameSiteTarget(store.redirect, url) : null;
  if (target && (response!.status === 200 || response!.status === 404)) {
    headers.set("location", target);
    headers.delete("content-type");
    return new Response(null, { status: 302, headers });
  }
  // Page sans balises declarees (coquille d'un ecran rendu seulement dans le navigateur) :
  // hors index. Les 867 pages du sitemap declarent toutes leurs balises (releve du 20/12/2026).
  if (!meta) headers.set("x-robots-tag", "noindex");

  const payload = `<script>window.__GUARDIENS_SSR__=${safeJson({ rq: store.dehydrated, head: store.head, path: url.pathname, mobile: store.mobile })}</script>`;
  const at = html.indexOf("</head>");
  const body = at === -1 ? html : html.slice(0, at) + payload + html.slice(at);
  const status = meta?.statusCode && meta.statusCode >= 400 ? meta.statusCode : response!.status;
  return new Response(body, { status, headers });
}

// Hosting compresses every response at the edge. Never compress a body (gzip, brotli,
// CompressionStream) or set content-encoding here or in a server route: the body gets encoded
// twice and renders garbled.
export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    try {
      // Lot HOOK1 : emails de compte, relayés à la fonction auth-email-hook.
      const relayed = await relayAuthEmail(request);
      if (relayed) return relayed;
      // Lot MASQ1 : lien d'un email, page minuscule sans l'application.
      const click = emailClickPage(request);
      if (click) return click;
      // Lot DATA1 : listes de membres d'un visiteur sans compte.
      const read = await relayVisitorRead(request);
      if (read) return read;
      const handler = await getServerEntry();
      if (isDocumentRequest(request)) {
        // Lot SSR-C : cache HTML court des pages publiques (regles dans htmlCache.server.ts).
        return await withHtmlCache(request, guessMobile(request), ctx, () => renderDocument(handler, request, env, ctx));
      }
      const response = await handler.fetch(request, env, ctx);
      return await normalizeCatastrophicSsrResponse(response);
    } catch (error) {
      console.error(error);
      return new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
  },
};
