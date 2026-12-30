/**
 * Worker v13 (28/12/2026) : quand une version tient depuis 20 minutes, toutes les pages
 * publiques du sitemap venues de Google sont préparées au téléphone, par tranches.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Mobile/15E148 Safari/604.1";
const SITEMAP = "https://erhccyqevdyevpyctsjj.supabase.co/functions/v1/sitemap";

let version: string;
let sitemap: string[];
let silent: boolean;
let calls: { path: string; ua: string }[];
let reply: ((path: string, mobile: boolean) => Response | null) | null;
let centres: Record<string, Map<string, Response>>;
let centre: string;
let kv: Map<string, { value: string; ttl?: number }>;
let kvDown: boolean;
let waits: Promise<unknown>[];

const page = (mobile: boolean, body = "rendu") =>
  new Response(
    `<html><body>${body} ${version}<script type="module" src="/assets/index-${version}.js"></script></body></html>`,
    {
      status: 200,
      headers: {
        "content-type": "text/html",
        "x-ssr-cacheable": "300",
        "x-ssr-variant": mobile ? "m" : "d",
        "x-deployment-id": "x",
      },
    },
  );

const HTML_KV = {
  async get(key: string, o: { type: string }) {
    if (kvDown) throw new Error("KV en panne");
    const e = kv.get(key);
    return e ? (o.type === "json" ? JSON.parse(e.value) : e.value) : null;
  },
  async put(key: string, value: string, o?: { expirationTtl: number }) {
    if (kvDown) throw new Error("KV en panne");
    if (o) expect(o.expirationTtl).toBeGreaterThanOrEqual(60);
    kv.set(key, { value, ttl: o?.expirationTtl });
  },
  async delete(key: string) {
    kv.delete(key);
  },
};
const ENV = { SSR_HTML_CACHE: "1", HTML_KV };
const at = (iso: string) => vi.setSystemTime(new Date(iso));

beforeEach(() => {
  version = "V1";
  sitemap = [
    "/",
    "/gardiens/abc",
    "/annonces/chat-lyon-1",
    "/races/dog-teckel",
    "/house-sitting/lyon",
    ...Array.from({ length: 130 }, (_, i) => `/house-sitting/ville-${i}`),
  ];
  silent = false;
  calls = [];
  reply = null;
  kvDown = false;
  waits = [];
  centres = { MRS: new Map(), CDG: new Map() };
  centre = "MRS";
  kv = new Map();
  vi.useFakeTimers({ toFake: ["Date"] });
  at("2026-12-26T08:00:00Z");
  vi.stubGlobal(
    "fetch",
    async (input: string | Request, init?: RequestInit) => {
      const url = typeof input === "string" ? input : input.url;
      if (url === SITEMAP) {
        const locs = sitemap
          .map((p) => `<url><loc>https://guardiens.fr${p}</loc></url>`)
          .join("");
        return new Response(`<?xml version="1.0"?><urlset>${locs}</urlset>`, {
          status: 200,
        });
      }
      const u = new URL(url);
      if (u.hostname !== "guardiens.lovable.app")
        throw new Error("réseau inattendu : " + url);
      if (init?.method === "HEAD") {
        if (silent) throw new Error("muette");
        return new Response(null, {
          status: u.pathname === `/assets/index-${version}.js` ? 200 : 404,
        });
      }
      // Origine d'avant le lot VIT14 : aucune liste de fichiers.
      if (u.pathname === "/fichiers-version.json")
        return new Response(null, { status: 404 });
      const ua = new Headers(init?.headers).get("user-agent") ?? "";
      calls.push({ path: u.pathname + u.search, ua });
      const mobile = /Mobi/.test(ua);
      return reply?.(u.pathname + u.search, mobile) ?? page(mobile);
    },
  );
  vi.stubGlobal("caches", {
    default: {
      async match(r: Request) {
        return centres[centre].get(r.url)?.clone();
      },
      async put(r: Request, res: Response) {
        centres[centre].set(r.url, res.clone());
      },
      async delete(r: Request) {
        return centres[centre].delete(r.url);
      },
    },
  });
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

type Worker = {
  fetch(r: Request, env: unknown, ctx: unknown): Promise<Response>;
  scheduled(e: unknown, env: unknown, ctx: unknown): Promise<void>;
};
const load = async () =>
  (await import("../../../cloudflare-worker-prerender.js")).default as Worker;
const ctx = {
  waitUntil: (p: Promise<unknown>) => {
    waits.push(p);
  },
};
const settle = async () => {
  while (waits.length) await waits.shift();
};
async function visit(path: string, ua = IPHONE, env: unknown = ENV) {
  const r = await (
    await load()
  ).fetch(
    new Request("https://guardiens.fr" + path, {
      headers: { "user-agent": ua },
    }),
    env,
    ctx,
  );
  await settle();
  return r;
}
async function tick(env: unknown = ENV) {
  await (await load()).scheduled({}, env, ctx);
  await settle();
}
const state = (r: Response) => r.headers.get("x-guardiens-html");
const suite = () => JSON.parse(kv.get("warm:suite:1")?.value ?? "null");
const minute = (n: number) =>
  at(new Date(Date.parse("2026-12-26T08:00:00Z") + n * 60_000).toISOString());

describe("v13, la suite", () => {
  it("attend 20 minutes de version stable, puis prépare tout par tranches de 60", async () => {
    await tick();
    calls = [];
    minute(19);
    await tick();
    expect(calls).toHaveLength(0);
    for (const m of [20, 21, 22, 23]) {
      minute(m);
      await tick();
    }
    // 130 villes et une race : ni les pages déjà préparées, ni les profils, ni les annonces.
    expect(calls).toHaveLength(131);
    expect(new Set(calls.map((c) => c.path)).size).toBe(131);
    expect(calls.every((c) => /Mobile/.test(c.ua))).toBe(true);
    expect(suite()).toMatchObject({
      next: 131,
      done: 131,
      kept: 0,
      failed: 0,
      spent: 131,
    });
    calls = [];
    expect(state(await visit("/races/dog-teckel"))).toBe("hit");
    expect(calls).toHaveLength(0);
    minute(24);
    await tick();
    expect(calls).toHaveLength(0);
  });
  it("publications rapprochées : la suite ne part pas", async () => {
    for (let i = 0; i < 6; i++) {
      version = "V" + (i + 1);
      minute(i * 15);
      await tick();
    }
    expect(suite()).toBeNull();
  });
  it("publication au milieu de la suite : elle reprend du début avec la nouvelle version", async () => {
    await tick();
    minute(20);
    await tick();
    expect(suite().next).toBe(60);
    version = "V2";
    minute(21);
    await tick();
    minute(22);
    await tick();
    expect(suite().next).toBe(60);
    for (const m of [41, 42, 43]) {
      minute(m);
      await tick();
    }
    expect(suite()).toMatchObject({ next: 131, done: 131 });
    expect(await (await visit("/house-sitting/ville-0")).text()).toContain(
      "rendu V2",
    );
  });
  it("une page déjà visitée dans cette version n'est pas refaite", async () => {
    await tick();
    minute(10);
    await visit("/races/dog-teckel");
    for (const m of [20, 21, 22]) {
      minute(m);
      await tick();
    }
    expect(suite()).toMatchObject({
      next: 131,
      done: 130,
      kept: 1,
      spent: 130,
    });
  });
  it("sans publication, les copies sont refaites avant leur fin de garde", async () => {
    const run = async (from: number, to: number) => {
      for (let m = from; m <= to; m++) {
        minute(m);
        await tick();
      }
    };
    await run(0, 25);
    for (let m = 60; m < 1200; m += 51) await run(m, m);
    await run(1200, 1230);
    calls = [];
    minute(1500); // 25 heures après le premier passage
    expect(state(await visit("/house-sitting/ville-129"))).toBe("stale");
  });
  it("plafond de 1 800 pages par jour, remis à zéro le lendemain", async () => {
    sitemap = Array.from({ length: 1900 }, (_, i) => `/guides/g-${i}`);
    await tick();
    for (let m = 20; m < 49; m++) {
      minute(m);
      await tick();
    }
    for (let m = 101; m < 110; m++) {
      minute(m);
      await tick();
    }
    expect(suite()).toMatchObject({ next: 1800, spent: 1800 });
    calls = [];
    minute(112);
    await tick();
    expect(calls).toHaveLength(0);
  });
  it("sitemap ou page en panne : le passage continue, les visites aussi", async () => {
    await tick();
    sitemap = [];
    minute(20);
    await tick();
    expect(suite()).toBeNull();
    sitemap = ["/guides/a", "/guides/b"];
    reply = (p) =>
      p === "/guides/a" ? new Response("panne", { status: 503 }) : null;
    minute(21);
    await tick();
    expect(suite()).toMatchObject({ next: 2, done: 1, failed: 1 });
    expect(kv.has("html:1:m:/guides/a")).toBe(false);
  });
});
