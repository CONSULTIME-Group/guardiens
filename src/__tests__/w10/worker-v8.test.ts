/**
 * Worker v8 (20/12/2026) : cache HTML du rendu serveur et bascule des robots.
 * Le miroir cloudflare-worker-prerender.js est exécuté avec une origine, un
 * Prerender et un cache edge simulés.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const CHROME = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36";
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Mobile/15E148 Safari/604.1";
const GOOGLEBOT = "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";

type Call = { url: string; headers: Headers };
let originCalls: Call[] = [];
let prerenderCalls: string[] = [];
let originReply: (url: URL, req: Call) => Response;
let store: Map<string, Response>;
let waits: Promise<unknown>[];

function ssrPage(variant = "d", extra: Record<string, string> = {}, status = 200) {
  return new Response(`<html><body>rendu ${variant}</body></html>`, {
    status,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "private, no-cache",
      "x-ssr-cacheable": "300",
      "x-ssr-variant": variant,
      "content-encoding": "gzip",
      ...extra,
    },
  });
}

beforeEach(() => {
  originCalls = [];
  prerenderCalls = [];
  waits = [];
  store = new Map();
  originReply = (_u, req) => ssrPage(/iPhone/.test(req.headers.get("user-agent") ?? "") ? "m" : "d");
  vi.stubGlobal("fetch", async (input: string | Request, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input.url;
    const headers = new Headers(init?.headers ?? (typeof input === "string" ? undefined : input.headers));
    if (url.startsWith("https://service.prerender.io/")) {
      prerenderCalls.push(decodeURIComponent(url.slice("https://service.prerender.io/".length)));
      return new Response("<html>copie prerender</html>", { status: 200, headers: { "content-type": "text/html" } });
    }
    const u = new URL(url);
    if (u.hostname === "guardiens.lovable.app") {
      const call = { url: u.pathname + u.search, headers };
      originCalls.push(call);
      return originReply(u, call);
    }
    throw new Error("réseau inattendu : " + url);
  });
  vi.stubGlobal("caches", {
    default: {
      async match(req: Request) {
        const r = store.get(req.url);
        return r ? r.clone() : undefined;
      },
      async put(req: Request, res: Response) {
        expect(res.headers.get("cache-control")).toMatch(/^public, max-age=/);
        expect(res.headers.get("content-encoding")).toBeNull();
        expect(res.headers.get("set-cookie")).toBeNull();
        store.set(req.url, res.clone());
      },
    },
  });
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

async function load() {
  vi.resetModules();
  return (await import("../../../cloudflare-worker-prerender.js")).default as {
    fetch(r: Request, env: Record<string, string>, ctx: unknown): Promise<Response>;
  };
}
const ctx = () => ({ waitUntil: (p: Promise<unknown>) => waits.push(p) });
async function get(path: string, ua = CHROME, env: Record<string, string> = {}, headers: Record<string, string> = {}) {
  const w = await load();
  const r = await w.fetch(new Request("https://guardiens.fr" + path, { headers: { "user-agent": ua, ...headers } }), { PRERENDER_TOKEN: "t", ...env }, ctx());
  await Promise.all(waits);
  waits = [];
  return r;
}
const ON = { SSR_HTML_CACHE: "1" };

describe("v8, variables vides : comportement du v7.8", () => {
  it("un humain passe à l'origine à chaque fois, rien n'est stocké", async () => {
    await get("/house-sitting/lyon");
    await get("/house-sitting/lyon");
    expect(originCalls).toHaveLength(2);
    expect(store.size).toBe(0);
  });
  it("un robot passe par Prerender", async () => {
    const r = await get("/guides/lyon", GOOGLEBOT);
    expect(await r.text()).toContain("copie prerender");
    // Seule lecture d'origine : l'accueil, pour la feuille de style en ligne (v7.5).
    expect(originCalls.map((c) => c.url)).toEqual(["/"]);
  });
});

describe("v8, cache HTML des humains", () => {
  it("premier passage à l'origine, second servi par le cache, navigateur en private no-cache", async () => {
    const a = await get("/house-sitting/lyon", CHROME, ON);
    expect(a.headers.get("x-guardiens-html")).toBe("miss");
    const b = await get("/house-sitting/lyon", CHROME, ON);
    expect(b.headers.get("x-guardiens-html")).toBe("hit");
    expect(await b.text()).toContain("rendu d");
    expect(b.headers.get("cache-control")).toBe("private, no-cache");
    expect(b.headers.get("x-guardiens-html-stored-at")).toBeNull();
    expect(originCalls).toHaveLength(1);
  });
  it("une entrée par variante : téléphone et ordinateur séparés", async () => {
    await get("/annonces", CHROME, ON);
    await get("/annonces", IPHONE, ON);
    const m = await get("/annonces", IPHONE, ON);
    expect(await m.text()).toContain("rendu m");
    expect([...store.keys()].sort()).toEqual(["https://guardiens.fr/annonces?__ssr=d", "https://guardiens.fr/annonces?__ssr=m"]);
  });
  it("paramètres de mesure ignorés, autres paramètres non gardés", async () => {
    await get("/guides/lyon?utm_source=fb", CHROME, ON);
    expect((await get("/guides/lyon", CHROME, ON)).headers.get("x-guardiens-html")).toBe("hit");
    expect((await get("/annonces?ville=Lyon", CHROME, ON)).headers.get("x-guardiens-html")).toBe("bypass");
    expect(originCalls.at(-1)?.url).toBe("/annonces?ville=Lyon");
  });
  it("écrans privés, pages hors familles et 404 jamais gardés", async () => {
    originReply = () => new Response("<html>coquille</html>", { status: 200, headers: { "content-type": "text/html" } });
    await get("/dashboard", CHROME, ON);
    await get("/annonces/creer", CHROME, ON);
    originReply = () => ssrPage("d", {}, 404);
    await get("/guides/inconnu", CHROME, ON);
    expect(store.size).toBe(0);
  });
  it("lecture en échec ou variante contestée : rien n'est stocké", async () => {
    originReply = () => ssrPage("d", { "x-ssr-failed": "1" });
    await get("/races/beagle", CHROME, ON);
    originReply = () => ssrPage("m");
    await get("/races/labrador", CHROME, ON);
    originReply = () => ssrPage("d", { "set-cookie": "a=b" });
    await get("/races/caniche", CHROME, ON);
    expect(store.size).toBe(0);
  });
  it("le cookie technique Cloudflare de l'origine n'empêche pas le stockage et n'est pas gardé", async () => {
    originReply = () => ssrPage("d", { "set-cookie": "__cf_bm=abc; Domain=lovable.app; Secure" });
    await get("/races/caniche", CHROME, ON);
    const r = await get("/races/caniche", CHROME, ON);
    expect(r.headers.get("x-guardiens-html")).toBe("hit");
    expect(r.headers.get("set-cookie")).toBeNull();
  });
  it("rechargement forcé : rendu à neuf", async () => {
    await get("/tarifs", CHROME, ON);
    const r = await get("/tarifs", CHROME, ON, { "cache-control": "no-cache" });
    expect(r.headers.get("x-guardiens-html")).toBe("forced");
    expect(originCalls).toHaveLength(2);
  });
  it("après 5 minutes : copie servie, rafraîchissement en arrière-plan sans cookie", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-20T18:00:00Z"));
    await get("/house-sitting/paris", CHROME, ON, { cookie: "sb=1" });
    vi.setSystemTime(new Date("2026-12-20T18:06:00Z"));
    originReply = () => new Response("<html>nouveau</html>", { status: 200, headers: { "content-type": "text/html", "x-ssr-cacheable": "300", "x-ssr-variant": "d" } });
    const r = await get("/house-sitting/paris", CHROME, ON, { cookie: "sb=1" });
    expect(r.headers.get("x-guardiens-html")).toBe("stale");
    expect(await r.text()).toContain("rendu d");
    expect(originCalls).toHaveLength(2);
    expect(originCalls[1].headers.get("cookie")).toBeNull();
    expect(await (await get("/house-sitting/paris", CHROME, ON)).text()).toContain("nouveau");
  });
  it("cache illisible : l'origine répond", async () => {
    vi.stubGlobal("caches", { default: { match: async () => { throw new Error("panne"); }, put: async () => { throw new Error("panne"); } } });
    const r = await get("/faq", CHROME, ON);
    expect(r.status).toBe(200);
    expect(r.headers.get("x-guardiens-html")).toBe("miss");
  });
});

describe("v8, bascule des robots", () => {
  const BOTS = { SSR_BOT_FAMILIES: "guides, accueil" };
  it("famille listée : rendu serveur, Prerender non appelé, adresse canonique", async () => {
    const r = await get("/guides/lyon/?utm_source=x&page=2", GOOGLEBOT, BOTS);
    expect(await r.text()).toContain("rendu d");
    expect(r.headers.get("x-guardiens-bot")).toBe("ssr");
    expect(prerenderCalls).toHaveLength(0);
    expect(originCalls[0].url).toBe("/guides/lyon");
    await get("/", GOOGLEBOT, BOTS);
    expect(prerenderCalls).toHaveLength(0);
  });
  it("famille non listée : Prerender comme avant", async () => {
    const r = await get("/annonces", GOOGLEBOT, BOTS);
    expect(await r.text()).toContain("copie prerender");
  });
  it("Googlebot smartphone reçoit la variante ordinateur", async () => {
    await get("/guides/lyon", "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X) Mobile Safari/537.36 (compatible; Googlebot/2.1)", BOTS);
    expect([...store.keys()]).toEqual(["https://guardiens.fr/guides/lyon?__ssr=d"]);
  });
  it("404 de l'origine relayée, 5xx de l'origine repart vers Prerender", async () => {
    originReply = () => ssrPage("d", {}, 404);
    expect((await get("/guides/inconnu", GOOGLEBOT, BOTS)).status).toBe(404);
    expect(prerenderCalls).toHaveLength(0);
    originReply = () => new Response("panne", { status: 503 });
    const r = await get("/guides/lyon", GOOGLEBOT, BOTS);
    expect(await r.text()).toContain("copie prerender");
  });
  it("lecture en échec pendant le rendu : Prerender reprend", async () => {
    originReply = () => ssrPage("d", { "x-ssr-failed": "1" });
    const r = await get("/guides/lyon", GOOGLEBOT, BOTS);
    expect(await r.text()).toContain("copie prerender");
  });
  it("« * » bascule toutes les familles, les écrans privés restent hors rendu", async () => {
    await get("/annonces", GOOGLEBOT, { SSR_BOT_FAMILIES: "*" });
    expect(prerenderCalls).toHaveLength(0);
    originReply = () => new Response("<html>coquille</html>", { status: 200, headers: { "content-type": "text/html" } });
    const r = await get("/dashboard", GOOGLEBOT, { SSR_BOT_FAMILIES: "*" });
    expect(r.headers.get("x-robots-tag")).toBe("noindex");
  });
  it("robot et humain ordinateur partagent la même entrée", async () => {
    await get("/guides/lyon", GOOGLEBOT, { ...BOTS, ...ON });
    expect((await get("/guides/lyon", CHROME, { ...BOTS, ...ON })).headers.get("x-guardiens-html")).toBe("hit");
  });
});
