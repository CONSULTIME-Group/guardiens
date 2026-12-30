/**
 * Worker v12 (26/12/2026) : copies communes à tous les centres (KV), pages refaites après
 * chaque publication, version vérifiée à chaque fois, paramètres de Google sans effet.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const CHROME =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36";
const IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Mobile/15E148 Safari/604.1";
const SITEMAP = "https://erhccyqevdyevpyctsjj.supabase.co/functions/v1/sitemap";

let version: string;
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
        return new Response(
          '<?xml version="1.0"?><urlset><url><loc>https://guardiens.fr/annonces</loc></url><url><loc>https://guardiens.fr/annonces/chat-lyon-1</loc></url></urlset>',
          { status: 200 },
        );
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
const place = (r: Response) =>
  /lieu;desc=(\w+)/.exec(r.headers.get("server-timing") ?? "")?.[1];

describe("v12, copies communes", () => {
  it("une page faite à Marseille sert à Paris, qui la garde ensuite", async () => {
    expect(state(await visit("/guides/lyon"))).toBe("miss");
    centre = "CDG";
    const b = await visit("/guides/lyon");
    expect([state(b), place(b)]).toEqual(["hit", "commun"]);
    expect(b.headers.get("cache-control")).toBe("private, no-cache");
    expect(b.headers.get("x-guardiens-html-entry")).toBeNull();
    expect(await b.text()).toContain("rendu V1");
    expect(place(await visit("/guides/lyon"))).toBe("centre");
    expect(calls).toHaveLength(1);
  });
  it("durée totale respectée quel que soit le chemin : 1 heure pour une annonce", async () => {
    await visit("/annonces/abc");
    expect(kv.get("html:1:m:/annonces/abc")?.ttl).toBe(3600);
    at("2026-12-26T08:50:00Z");
    centre = "CDG";
    reply = () => new Response("panne", { status: 503 });
    expect(state(await visit("/annonces/abc"))).toBe("stale");
    expect(
      centres.CDG.values().next().value?.headers.get("cache-control"),
    ).toBe("public, max-age=600");
    at("2026-12-26T09:01:00Z");
    centres.CDG.clear();
    expect((await visit("/annonces/abc")).status).toBe(503);
  });
  it("après une publication, une copie de 2 minutes n'est plus servie", async () => {
    await visit("/tarifs");
    version = "V2";
    at("2026-12-26T08:02:00Z");
    for (const c of ["MRS", "CDG"]) {
      centre = c;
      expect(await (await visit("/tarifs")).text()).toContain("rendu V2");
    }
    expect(calls).toHaveLength(2);
  });
  it("page retirée : la copie disparaît du centre et du stockage commun", async () => {
    await visit("/gardiens/abc");
    at("2026-12-26T08:10:00Z");
    reply = () =>
      new Response("absente", {
        status: 404,
        headers: { "content-type": "text/html" },
      });
    await visit("/gardiens/abc");
    expect(kv.size).toBe(0);
    expect((await visit("/gardiens/abc")).status).toBe(404);
  });
  it("stockage en panne ou absent : la page arrive quand même", async () => {
    kvDown = true;
    expect(state(await visit("/faq"))).toBe("miss");
    expect(state(await visit("/faq"))).toBe("hit");
    kvDown = false;
    expect(state(await visit("/tarifs", IPHONE, { SSR_HTML_CACHE: "1" }))).toBe(
      "miss",
    );
    expect(kv.size).toBe(0);
  });
  it("écran privé, filtre et réponse incomplète : rien de rangé", async () => {
    await visit("/dashboard");
    await visit("/annonces?ville=Lyon");
    reply = (_p, m) => {
      const r = page(m);
      r.headers.set("x-ssr-failed", "1");
      return r;
    };
    await visit("/guides/paris");
    expect(kv.size).toBe(0);
  });
  it("paramètres de Google : même copie, cachés à l'origine, rendus à une redirection", async () => {
    await visit("/?gclid=a&gad_source=1&gad_campaignid=2");
    expect(calls[0].path).toBe("/?gclid=a");
    expect(state(await visit("/?srsltid=z"))).toBe("hit");
    reply = (p) =>
      new Response(null, {
        status: 301,
        headers: { location: "/guides/lyon" + p.replace(/^[^?]*/, "") },
      });
    expect(
      (await visit("/guides/ancien?gad_source=1")).headers.get("location"),
    ).toBe("/guides/lyon?gad_source=1");
  });
});

describe("v12, préparation après une publication", () => {
  it("premier passage : pages au téléphone et à l'ordinateur, annonces du sitemap", async () => {
    await tick();
    expect(kv.has("html:1:m:/")).toBe(true);
    expect(kv.has("html:1:d:/")).toBe(true);
    expect(kv.has("html:1:m:/annonces/chat-lyon-1")).toBe(true);
    expect(JSON.parse(kv.get("warm:1")!.value)).toMatchObject({
      entry: "/assets/index-V1.js",
      failed: 0,
      left: 0,
    });
    calls = [];
    centre = "CDG";
    expect(state(await visit("/"))).toBe("hit");
    expect(calls).toHaveLength(0);
  });
  it("rien de neuf : aucun rendu. Publication : tout est refait", async () => {
    await tick();
    const all = calls.length;
    calls = [];
    at("2026-12-26T08:01:00Z");
    await tick();
    expect(calls).toHaveLength(0);
    version = "V2";
    at("2026-12-26T08:02:00Z");
    await tick();
    expect(calls).toHaveLength(all);
    expect(await (await visit("/")).text()).toContain("rendu V2");
  });
  it("50 minutes plus tard : seulement ce qui dure 1 heure", async () => {
    await tick();
    calls = [];
    at("2026-12-26T08:51:00Z");
    await tick();
    expect([...new Set(calls.map((c) => c.path))].sort()).toEqual([
      "/",
      "/annonces",
      "/annonces/chat-lyon-1",
      "/petites-missions",
      "/sorties",
    ]);
  });
  it("origine muette ou publication en cours : on attend, sans rien ranger de faux", async () => {
    await tick();
    calls = [];
    silent = true;
    at("2026-12-26T08:05:00Z");
    await tick();
    expect(calls).toHaveLength(0);
    silent = false;
    const before = kv.get("warm:1")!.value;
    reply = (_p, m) => {
      const v = version;
      version = "V1";
      const r = page(m);
      version = v;
      return r;
    };
    version = "V2";
    await tick();
    expect(calls).toHaveLength(1);
    expect(kv.get("warm:1")!.value).toBe(before);
  });
  it("sans stockage commun : ne fait rien", async () => {
    await tick({ SSR_HTML_CACHE: "1" });
    expect(calls).toHaveLength(0);
  });
});
