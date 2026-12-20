/** Lot SSR-C (20/12/2026) : cache HTML court des pages publiques rendues par le serveur. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { HTML_CACHE_FRESH_SECONDS, HTML_CACHE_STALE_SECONDS, MEMORY_MAX_ENTRIES, htmlCacheKey, resetHtmlCacheForTests, withHtmlCache } from "@/lib/ssr/htmlCache.server";

const req = (path: string, headers: Record<string, string> = {}) => new Request(`https://guardiens.fr${path}`, { headers });
const page = (text: string, extra: Record<string, string> = {}, status = 200) =>
  new Response(text, { status, headers: { "content-type": "text/html; charset=utf-8", ...extra } });

let entries: Map<string, Response>;
let background: Promise<unknown>[];
const ctx = { waitUntil: (p: Promise<unknown>) => { background.push(p); } };

beforeEach(() => {
  resetHtmlCacheForTests();
  entries = new Map();
  background = [];
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-20T10:00:00Z"));
  (globalThis as { caches?: unknown }).caches = {
    default: {
      match: async (key: Request) => entries.get(key.url)?.clone(),
      put: async (key: Request, response: Response) => { entries.set(key.url, response); },
    },
  };
});
afterEach(() => {
  vi.useRealTimers();
  delete (globalThis as { caches?: unknown }).caches;
});

describe("adresse de cache", () => {
  it("familles publiques gardées, une entrée par variante", () => {
    expect(htmlCacheKey(req("/"), false)).toBe("https://guardiens.fr/?__ssr=d");
    expect(htmlCacheKey(req("/house-sitting/lyon"), false)).toBe("https://guardiens.fr/house-sitting/lyon?__ssr=d");
    expect(htmlCacheKey(req("/house-sitting/lyon"), true)).toBe("https://guardiens.fr/house-sitting/lyon?__ssr=m");
    for (const p of ["/tarifs", "/guides/lyon", "/gardiens/abc", "/annonces", "/annonces/x", "/actualites/page/2", "/sorties", "/races/chien-x"]) {
      expect(htmlCacheKey(req(p), false), p).not.toBeNull();
    }
  });
  it("paramètres de mesure ignorés, tout autre paramètre écarte la page", () => {
    expect(htmlCacheKey(req("/tarifs?utm_source=fb&fbclid=1&ref=abc"), false)).toBe("https://guardiens.fr/tarifs?__ssr=d");
    expect(htmlCacheKey(req("/annonces?ville=lyon"), false)).toBeNull();
    expect(htmlCacheKey(req("/actualites?cat=conseil"), false)).toBeNull();
  });
  it("écrans sous session et pages hors liste jamais gardés", () => {
    for (const p of ["/dashboard", "/messages", "/sits/create", "/settings", "/admin", "/login", "/inscription", "/recherche-gardiens",
      "/petites-missions/creer", "/sorties/proposer", "/sorties/alertes", "/projets/publier", "/go", "/fb"]) {
      expect(htmlCacheKey(req(p), false), p).toBeNull();
    }
    expect(htmlCacheKey(new Request("https://guardiens.fr/tarifs", { method: "POST" }), false)).toBeNull();
  });
  it("l'hôte transmis par le relais fait partie de l'adresse", () => {
    expect(htmlCacheKey(req("/tarifs", { "x-forwarded-host": "preview--guardiens.lovable.app" }), false)).toBe("https://preview--guardiens.lovable.app/tarifs?__ssr=d");
  });
});

describe("service depuis le cache", () => {
  it("premier rendu gardé, le suivant servi sans rendu", async () => {
    const render = vi.fn(async () => page("un"));
    const first = await withHtmlCache(req("/tarifs"), false, ctx, render);
    expect(first.headers.get("x-ssr-cache")).toBe("miss");
    expect(await first.text()).toBe("un");
    const second = await withHtmlCache(req("/tarifs"), false, ctx, render);
    expect(second.headers.get("x-ssr-cache")).toBe("hit");
    expect(await second.text()).toBe("un");
    expect(render).toHaveBeenCalledTimes(1);
    expect(second.headers.get("cache-control")).toBe("private, no-cache");
    expect(second.headers.has("x-ssr-rendered-at")).toBe(false);
  });
  it("après cinq minutes : page servie telle quelle, nouveau rendu en arrière-plan", async () => {
    let n = 0;
    const render = vi.fn(async () => page(`rendu ${++n}`));
    await withHtmlCache(req("/tarifs"), false, ctx, render);
    vi.setSystemTime(Date.now() + (HTML_CACHE_FRESH_SECONDS + 1) * 1000);
    const stale = await withHtmlCache(req("/tarifs"), false, ctx, render);
    expect(stale.headers.get("x-ssr-cache")).toBe("stale");
    expect(await stale.text()).toBe("rendu 1");
    await Promise.all(background);
    const next = await withHtmlCache(req("/tarifs"), false, ctx, render);
    expect(next.headers.get("x-ssr-cache")).toBe("hit");
    expect(await next.text()).toBe("rendu 2");
    expect(render).toHaveBeenCalledTimes(2);
  });
  it("au-delà de 24 heures, ou sans tâche d'arrière-plan : rendu à neuf", async () => {
    let n = 0;
    const render = vi.fn(async () => page(`rendu ${++n}`));
    await withHtmlCache(req("/tarifs"), false, ctx, render);
    vi.setSystemTime(Date.now() + (HTML_CACHE_STALE_SECONDS + 1) * 1000);
    const old = await withHtmlCache(req("/tarifs"), false, ctx, render);
    expect(old.headers.get("x-ssr-cache")).toBe("miss");
    expect(await old.text()).toBe("rendu 2");
    vi.setSystemTime(Date.now() + (HTML_CACHE_FRESH_SECONDS + 1) * 1000);
    const noWaiter = await withHtmlCache(req("/tarifs"), false, undefined, render);
    expect(noWaiter.headers.get("x-ssr-cache")).toBe("miss");
    expect(await noWaiter.text()).toBe("rendu 3");
  });
  it("rechargement forcé : rendu à neuf, entrée remplacée", async () => {
    let n = 0;
    const render = vi.fn(async () => page(`rendu ${++n}`));
    await withHtmlCache(req("/tarifs"), false, ctx, render);
    const forced = await withHtmlCache(req("/tarifs", { "cache-control": "no-cache" }), false, ctx, render);
    expect(forced.headers.get("x-ssr-cache")).toBe("miss");
    expect(await (await withHtmlCache(req("/tarifs"), false, ctx, render)).text()).toBe("rendu 2");
  });
  it("404, redirection et page incomplète jamais gardées", async () => {
    for (const make of [() => page("absent", {}, 404), () => new Response(null, { status: 301, headers: { location: "/x" } }), () => page("partiel", { "x-ssr-failed": "1" })]) {
      entries.clear();
      const render = vi.fn(async () => make());
      await withHtmlCache(req("/guides/x"), false, ctx, render);
      await withHtmlCache(req("/guides/x"), false, ctx, render);
      expect(render).toHaveBeenCalledTimes(2);
      expect(entries.size).toBe(0);
    }
  });
  it("ordinateur et téléphone ne se mélangent pas", async () => {
    await withHtmlCache(req("/tarifs"), false, ctx, async () => page("ordinateur"));
    const mobile = await withHtmlCache(req("/tarifs"), true, ctx, async () => page("telephone"));
    expect(mobile.headers.get("x-ssr-cache")).toBe("miss");
    expect(await (await withHtmlCache(req("/tarifs"), false, ctx, async () => page("x"))).text()).toBe("ordinateur");
  });
  it("page hors liste : rendu direct ; page gardable : marquée pour un relais", async () => {
    const off = await withHtmlCache(req("/dashboard"), false, ctx, async () => page("d"));
    expect(off.headers.get("x-ssr-cache")).toBe("bypass");
    expect(off.headers.has("x-ssr-cacheable")).toBe(false);
    const on = await withHtmlCache(req("/tarifs"), true, ctx, async () => page("t"));
    expect(on.headers.get("x-ssr-cacheable")).toBe(String(HTML_CACHE_FRESH_SECONDS));
    expect(on.headers.get("x-ssr-variant")).toBe("m");
    expect(on.headers.get("x-ssr-cache-store")).toBe("edge");
    const partial = await withHtmlCache(req("/guides/x"), false, ctx, async () => page("p", { "x-ssr-failed": "1" }));
    expect(partial.headers.has("x-ssr-cacheable")).toBe(false);
  });
  it("sans API de cache : la mémoire du worker prend le relais", async () => {
    delete (globalThis as { caches?: unknown }).caches;
    const render = vi.fn(async () => page("t"));
    expect((await withHtmlCache(req("/tarifs"), false, ctx, render)).headers.get("x-ssr-cache")).toBe("miss");
    const second = await withHtmlCache(req("/tarifs"), false, ctx, render);
    expect(second.headers.get("x-ssr-cache")).toBe("hit");
    expect(second.headers.get("x-ssr-cache-store")).toBe("memory");
    expect(await second.text()).toBe("t");
    expect(render).toHaveBeenCalledTimes(1);
  });
  it("API de cache en panne (cas de l'hébergement Lovable) : bascule sur la mémoire, une seule alerte", async () => {
    const match = vi.fn(async () => { throw new Error("panne"); });
    (globalThis as { caches?: unknown }).caches = { default: { match, put: async () => { throw new Error("panne"); } } };
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const render = vi.fn(async () => page("ok"));
    const first = await withHtmlCache(req("/tarifs"), false, ctx, render);
    expect(await first.text()).toBe("ok");
    const second = await withHtmlCache(req("/tarifs"), false, ctx, render);
    expect(second.headers.get("x-ssr-cache")).toBe("hit");
    expect(second.headers.get("x-ssr-cache-store")).toBe("memory");
    await withHtmlCache(req("/faq"), false, ctx, render);
    expect(match).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledTimes(1);
    spy.mockRestore();
  });
  it("mémoire bornée : la plus ancienne entrée sort la première", async () => {
    delete (globalThis as { caches?: unknown }).caches;
    for (let n = 0; n <= MEMORY_MAX_ENTRIES; n++) await withHtmlCache(req(`/guides/ville-${n}`), false, ctx, async () => page(`v${n}`));
    const oldest = await withHtmlCache(req("/guides/ville-0"), false, ctx, async () => page("neuf"));
    expect(oldest.headers.get("x-ssr-cache")).toBe("miss");
    const recent = await withHtmlCache(req(`/guides/ville-${MEMORY_MAX_ENTRIES}`), false, ctx, async () => page("x"));
    expect(recent.headers.get("x-ssr-cache")).toBe("hit");
  });
});

describe("branchement", () => {
  it("le serveur passe les documents par le cache et signale les lectures en échec", () => {
    const server = readFileSync("src/server.ts", "utf8");
    expect(server).toContain("withHtmlCache(request, guessMobile(request), ctx, () => renderDocument(handler, request, env, ctx))");
    expect(server).toContain('headers.set("x-ssr-failed", String(failed))');
  });
});
