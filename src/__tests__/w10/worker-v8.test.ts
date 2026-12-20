/**
 * Worker v9 (20/12/2026) : rendu serveur pour les robots et les visiteurs, cache HTML,
 * plus aucun appel Prerender. Le miroir cloudflare-worker-prerender.js est exécuté avec une
 * origine et un cache edge simulés. (Fichier historique du v8, réécrit pour le v9.)
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const CHROME = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36";
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Mobile/15E148 Safari/604.1";
const GOOGLEBOT = "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
const GOOGLEBOT_MOBILE = "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X) Mobile Safari/537.36 (compatible; Googlebot/2.1)";
const AHREFS = "Mozilla/5.0 (compatible; AhrefsBot/7.0; +http://ahrefs.com/robot/)";

type Call = { url: string; headers: Headers };
let originCalls: Call[] = [];
let otherCalls: string[] = [];
let originReply: (url: URL, req: Call) => Response | Promise<Response>;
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
  otherCalls = [];
  waits = [];
  store = new Map();
  originReply = (_u, req) => ssrPage(/iPhone/.test(req.headers.get("user-agent") ?? "") ? "m" : "d");
  vi.stubGlobal("fetch", async (input: string | Request, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input.url;
    const headers = new Headers(init?.headers ?? (typeof input === "string" ? undefined : input.headers));
    const u = new URL(url);
    if (u.hostname === "guardiens.lovable.app") {
      const call = { url: u.pathname + u.search, headers };
      originCalls.push(call);
      return originReply(u, call);
    }
    otherCalls.push(url);
    throw new Error("réseau inattendu : " + url);
  });
  vi.stubGlobal("caches", {
    default: {
      async match(req: Request) {
        const r = store.get(req.url);
        return r ? r.clone() : undefined;
      },
      async put(req: Request, res: Response) {
        expect(res.headers.get("cache-control")).toBe("public, max-age=900");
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
const ON = { SSR_HTML_CACHE: "1" };
async function get(path: string, ua = CHROME, env: Record<string, string> = ON, headers: Record<string, string> = {}) {
  const w = await load();
  const r = await w.fetch(new Request("https://guardiens.fr" + path, { headers: { "user-agent": ua, ...headers } }), env, ctx());
  await Promise.all(waits);
  waits = [];
  return r;
}

describe("v9, visiteurs", () => {
  it("premier passage à l'origine, second servi par le cache, navigateur en private no-cache", async () => {
    expect((await get("/house-sitting/lyon")).headers.get("x-guardiens-html")).toBe("miss");
    const b = await get("/house-sitting/lyon");
    expect(b.headers.get("x-guardiens-html")).toBe("hit");
    expect(await b.text()).toContain("rendu d");
    expect(b.headers.get("cache-control")).toBe("private, no-cache");
    expect(originCalls).toHaveLength(1);
    expect(otherCalls).toHaveLength(0);
  });
  it("une entrée par variante, paramètres de mesure ignorés, autres paramètres non gardés", async () => {
    await get("/annonces", CHROME);
    await get("/annonces", IPHONE);
    expect(await (await get("/annonces", IPHONE)).text()).toContain("rendu m");
    await get("/guides/lyon?utm_source=fb");
    expect((await get("/guides/lyon")).headers.get("x-guardiens-html")).toBe("hit");
    expect((await get("/annonces?ville=Lyon")).headers.get("x-guardiens-html")).toBe("bypass");
  });
  it("écrans privés, 404, lecture en échec, variante contestée, cookie applicatif : rien de stocké", async () => {
    originReply = () => new Response("<html>coquille</html>", { status: 200, headers: { "content-type": "text/html" } });
    await get("/dashboard");
    originReply = () => ssrPage("d", {}, 404);
    await get("/guides/inconnu");
    originReply = () => ssrPage("d", { "x-ssr-failed": "1" });
    await get("/races/beagle");
    originReply = () => ssrPage("m");
    await get("/races/labrador");
    originReply = () => ssrPage("d", { "set-cookie": "a=b" });
    await get("/races/caniche");
    expect(store.size).toBe(0);
  });
  it("cookie technique de l'hébergement : stockage permis, jamais renvoyé au navigateur", async () => {
    originReply = () => ssrPage("d", { "set-cookie": "__cf_bm=abc; Domain=lovable.app; Secure" });
    const a = await get("/races/caniche");
    expect(a.headers.get("set-cookie")).toBeNull();
    expect((await get("/races/caniche")).headers.get("x-guardiens-html")).toBe("hit");
  });
  it("rechargement forcé : rendu à neuf", async () => {
    await get("/tarifs");
    expect((await get("/tarifs", CHROME, ON, { "cache-control": "no-cache" })).headers.get("x-guardiens-html")).toBe("forced");
    expect(originCalls).toHaveLength(2);
  });
  it("après 5 minutes : copie servie et rafraîchie en arrière-plan sans cookie", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-20T18:00:00Z"));
    await get("/house-sitting/paris", CHROME, ON, { cookie: "sb=1" });
    vi.setSystemTime(new Date("2026-12-20T18:06:00Z"));
    originReply = () => new Response("<html>nouveau</html>", { status: 200, headers: { "content-type": "text/html", "x-ssr-cacheable": "300", "x-ssr-variant": "d" } });
    const r = await get("/house-sitting/paris", CHROME, ON, { cookie: "sb=1" });
    expect(r.headers.get("x-guardiens-html")).toBe("stale");
    expect(originCalls[1].headers.get("cookie")).toBeNull();
    expect(await (await get("/house-sitting/paris")).text()).toContain("nouveau");
  });
  it("Ahrefs et Semrush passent en visiteurs : page complète depuis le cache", async () => {
    await get("/guides/lyon");
    expect((await get("/guides/lyon", AHREFS)).headers.get("x-guardiens-html")).toBe("hit");
  });
  it("cache désactivé : l'origine répond directement", async () => {
    const r = await get("/house-sitting/lyon", CHROME, {});
    expect(r.headers.get("x-guardiens-html")).toBeNull();
    expect(store.size).toBe(0);
  });
});

describe("v9, robots", () => {
  it("rendu serveur, adresse canonique, variante ordinateur, aucun appel externe", async () => {
    const r = await get("/guides/lyon/?utm_source=x&page=2", GOOGLEBOT_MOBILE);
    expect(await r.text()).toContain("rendu d");
    expect(r.headers.get("x-guardiens-bot")).toBe("ssr");
    expect(originCalls[0].url).toBe("/guides/lyon");
    expect([...store.keys()]).toEqual(["https://guardiens.fr/guides/lyon?__ssr=d"]);
    expect(otherCalls).toHaveLength(0);
  });
  it("robot et visiteur ordinateur partagent la même entrée", async () => {
    await get("/guides/lyon", GOOGLEBOT);
    expect((await get("/guides/lyon", CHROME)).headers.get("x-guardiens-html")).toBe("hit");
  });
  it("même sans cache visiteur, un robot reçoit le rendu serveur", async () => {
    const r = await get("/annonces", GOOGLEBOT, {});
    expect(r.headers.get("x-guardiens-bot")).toBe("ssr");
  });
  it("404 et redirections relayées", async () => {
    originReply = () => ssrPage("d", {}, 404);
    expect((await get("/guides/inconnu", GOOGLEBOT)).status).toBe(404);
    originReply = () => new Response(null, { status: 302, headers: { location: "/annonces" } });
    const r = await get("/gardes", GOOGLEBOT);
    expect(r.status).toBe(302);
    expect(r.headers.get("location")).toBe("/annonces");
  });
  it("lecture en échec : un seul nouvel essai, servi s'il est complet", async () => {
    let n = 0;
    originReply = () => (++n === 1 ? ssrPage("d", { "x-ssr-failed": "1" }) : new Response("<html>complet</html>", { status: 200, headers: { "content-type": "text/html" } }));
    const r = await get("/guides/lyon", GOOGLEBOT);
    expect(await r.text()).toContain("complet");
    expect(originCalls).toHaveLength(2);
  });
  it("échec persistant : la première réponse sous 500 est servie, sans troisième rendu", async () => {
    originReply = () => ssrPage("d", { "x-ssr-failed": "1" });
    const r = await get("/guides/lyon", GOOGLEBOT);
    expect(r.status).toBe(200);
    expect(originCalls).toHaveLength(2);
    originCalls = [];
    originReply = () => new Response("panne", { status: 503 });
    expect((await get("/guides/paris", GOOGLEBOT)).status).toBe(503);
    expect(originCalls).toHaveLength(2);
  });
  it("écran privé : x-robots-tag noindex", async () => {
    originReply = () => new Response("<html>coquille</html>", { status: 200, headers: { "content-type": "text/html" } });
    expect((await get("/dashboard", GOOGLEBOT)).headers.get("x-robots-tag")).toBe("noindex");
  });
});

describe("v9, origine muette", () => {
  it("au-delà de 25 s sans en-têtes : page d'attente 503 non gardée", async () => {
    vi.useFakeTimers();
    originReply = () => new Promise<Response>(() => {});
    const w = await load();
    const pending = w.fetch(new Request("https://guardiens.fr/house-sitting/lyon", { headers: { "user-agent": CHROME } }), ON, ctx());
    await vi.advanceTimersByTimeAsync(25_001);
    const r = await pending;
    expect(r.status).toBe(503);
    expect(r.headers.get("cache-control")).toBe("no-store");
    expect(r.headers.get("retry-after")).toBe("30");
    expect(await r.text()).toContain("Guardiens revient dans un instant");
    expect(store.size).toBe(0);
  });
});
