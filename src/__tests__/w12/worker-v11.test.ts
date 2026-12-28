/**
 * Worker v11 (24/12/2026) : copie gardée 24 heures (1 heure pour ce qui change vite), servie
 * passé 5 minutes seulement si son fichier d'entrée existe encore à l'origine.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const CHROME = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36";
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Mobile/15E148 Safari/604.1";
const GOOGLEBOT = "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
const GOOGLEBOT_MOBILE = "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X) Mobile Safari/537.36 (compatible; Googlebot/2.1)";
const AHREFS = "Mozilla/5.0 (compatible; AhrefsBot/7.0; +http://ahrefs.com/robot/)";

type Call = { url: string; headers: Headers };
let kept: string[] = [];
let live = true;
let checks: string[] = [];
let originCalls: Call[] = [];
let otherCalls: string[] = [];
let originReply: (url: URL, req: Call) => Response | Promise<Response>;
let store: Map<string, Response>;
let waits: Promise<unknown>[];

function ssrPage(variant = "d", extra: Record<string, string> = {}, status = 200) {
  return new Response(`<html><body>rendu ${variant}<script type="module" async="" src="/assets/index-Abc_12.js"></script></body></html>`, {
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
  kept = [];
  live = true;
  checks = [];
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
      if (init?.method === "HEAD") {
        checks.push(u.pathname);
        return new Response(null, { status: live ? 200 : 404 });
      }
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
        kept.push(res.headers.get("cache-control") ?? "");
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

describe("v11, durée des copies", () => {
  const at = (iso: string) => vi.setSystemTime(new Date(iso));
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    at("2026-12-24T08:00:00Z");
  });
  const visit = async (path: string) => {
    const r = await get(path);
    await Promise.all(waits);
    return r;
  };

  it("24 heures pour une page stable, 1 heure pour une annonce ou un profil", async () => {
    for (const p of ["/", "/guides/lyon", "/annonces/abc", "/gardiens/abc", "/petites-missions"]) await visit(p);
    expect(kept).toEqual(["public, max-age=86400", "public, max-age=86400", "public, max-age=3600", "public, max-age=3600", "public, max-age=3600"]);
  });

  it("sans fichier d'entrée lisible : 15 minutes, comme avant", async () => {
    originReply = () => new Response("<html>nu</html>", { status: 200, headers: { "content-type": "text/html", "x-ssr-cacheable": "300", "x-ssr-variant": "d" } });
    await visit("/tarifs");
    expect(kept).toEqual(["public, max-age=900"]);
  });

  it("six heures plus tard, version en ligne : copie servie aussitôt puis rafraîchie", async () => {
    await visit("/");
    at("2026-12-24T14:00:00Z");
    const r = await visit("/");
    expect(r.headers.get("x-guardiens-html")).toBe("stale");
    expect(r.headers.get("x-guardiens-html-entry")).toBeNull();
    expect(checks).toEqual(["/assets/index-Abc_12.js"]);
    expect((await visit("/")).headers.get("x-guardiens-html")).toBe("hit");
  });

  it("après une publication : l'ancienne copie n'est plus servie", async () => {
    await visit("/");
    at("2026-12-24T09:00:00Z");
    live = false;
    expect((await visit("/")).headers.get("x-guardiens-html")).toBe("miss");
    expect(originCalls).toHaveLength(2);
  });

  it("dans les 5 minutes : aucune question posée à l'origine", async () => {
    await visit("/");
    at("2026-12-24T08:04:00Z");
    expect((await visit("/")).headers.get("x-guardiens-html")).toBe("hit");
    expect(checks).toEqual([]);
  });
});
