/**
 * Worker v14 (30/12/2026) : les fichiers d'une version restent disponibles trois jours, donc
 * une publication ne périme plus les copies de pages. Les robots reçoivent toujours du neuf.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Mobile/15E148 Safari/604.1";
const SITEMAP = "https://erhccyqevdyevpyctsjj.supabase.co/functions/v1/sitemap";

let version: string;
let sitemap: string[];
let files: (() => string[]) | null;
let avant: string | null;
let fileCalls: string[];
let broken: Set<string>;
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
  async get(key: string, o: { type: string }): Promise<unknown> {
    if (kvDown) throw new Error("KV en panne");
    const e = kv.get(key);
    if (!e) return null;
    if (o.type === "arrayBuffer")
      return new TextEncoder().encode(e.value).buffer;
    return o.type === "json" ? JSON.parse(e.value) : e.value;
  },
  async put(
    key: string,
    raw: string | ArrayBuffer,
    o?: { expirationTtl: number },
  ) {
    const value = typeof raw === "string" ? raw : new TextDecoder().decode(raw);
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
  files = () => [
    `index-${version}.js`,
    `Page-${version}.js`,
    "commun-abc.js",
    "styles-abc.css",
  ];
  avant = null;
  fileCalls = [];
  broken = new Set();
  sitemap = ["/", "/annonces/chat-lyon-1"];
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
      // Une seule version à la fois : les fichiers de la précédente ont disparu.
      if (u.pathname === "/fichiers-version.json")
        return files
          ? Response.json({ avant, files: files() })
          : new Response(null, { status: 404 });
      if (u.pathname.startsWith("/assets/")) {
        const name = u.pathname.slice(8);
        fileCalls.push(name);
        if (broken.has(name) || !files?.().includes(name))
          return new Response("absent", { status: 404 });
        return new Response("contenu " + name, {
          headers: { "content-type": "text/javascript" },
        });
      }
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
const BOT =
  "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
const minute = (n: number) =>
  at(new Date(Date.parse("2026-12-26T08:00:00Z") + n * 60_000).toISOString());
const versions = () =>
  JSON.parse(kv.get("versions:1")?.value ?? "[]").map(
    (v: { entry: string }) => v.entry,
  );
const publish = async (v: string, m: number) => {
  version = v;
  minute(m);
  await tick();
};
const body = async (r: Response) => (await r.text()).match(/rendu (V\d+)/)?.[1];

describe("v14, une publication ne périme plus les copies", () => {
  it("la copie d'avant est servie sans attendre, puis la page à jour", async () => {
    await tick();
    await visit("/guides/lyon-2");
    await publish("V2", 10);
    calls = [];
    const first = await visit("/guides/lyon-2");
    expect([state(first), await body(first)]).toEqual(["old", "V1"]);
    expect(calls).toHaveLength(1); // refaite derrière
    const second = await visit("/guides/lyon-2");
    expect([state(second), await body(second)]).toEqual(["hit", "V2"]);
  });
  it("un autre centre prend la copie à jour du stockage commun avant sa vieille copie", async () => {
    await tick();
    await visit("/tarifs-x".replace("-x", ""));
    await publish("V2", 10);
    centre = "CDG";
    await visit("/tarifs");
    await visit("/tarifs");
    centre = "MRS";
    expect(await body(await visit("/tarifs"))).toBe("V2");
  });
  it("les fichiers retirés restent servis, les autres viennent de l'origine", async () => {
    await tick();
    await publish("V2", 10);
    const old = await visit("/assets/Page-V1.js");
    expect([old.status, await old.text()]).toEqual([200, "contenu Page-V1.js"]);
    expect(old.headers.get("content-type")).toContain("text/javascript");
    expect(old.headers.get("cache-control")).toContain("immutable");
    expect(
      (await visit("/assets/Page-V2.js")).headers.get(
        "x-guardiens-asset-cache",
      ),
    ).not.toBe("garde");
    expect((await visit("/assets/inconnu-zz.js")).status).toBe(404);
  });
  it("seuls les fichiers nouveaux sont relus", async () => {
    await tick();
    expect(fileCalls).toHaveLength(4);
    fileCalls = [];
    await publish("V2", 10);
    expect(fileCalls.sort()).toEqual(["Page-V2.js", "index-V2.js"]);
    expect(versions()).toEqual(["/assets/index-V2.js", "/assets/index-V1.js"]);
  });
  it("un fichier manque : la version attend, aucune vieille page incomplète", async () => {
    broken.add("Page-V1.js");
    await tick();
    expect(versions()).toEqual([]);
    await visit("/faq");
    broken.clear();
    minute(1);
    await tick();
    expect(versions()).toEqual(["/assets/index-V1.js"]);
    broken.add("Page-V2.js");
    await publish("V2", 10);
    expect(versions()).toEqual(["/assets/index-V1.js"]);
    // V2 n'est pas inscrite : sa propre copie reste contrôlée à l'origine.
    expect(await body(await visit("/", IPHONE))).toBe("V2");
  });
  it("un robot ne reçoit jamais une version remplacée", async () => {
    await tick();
    await visit("/guides/nice", BOT);
    await publish("V2", 10);
    expect(await body(await visit("/guides/nice", BOT))).toBe("V2");
  });
  it("une version qui dure garde son heure d'arrivée, la précédente sort de la liste après 24 heures", async () => {
    await tick();
    await publish("V2", 10);
    const arrival = JSON.parse(kv.get("versions:1")!.value)[0].at;
    for (let m = 60; m <= 10 + 23 * 60; m += 60) {
      minute(m);
      await tick();
      minute(m + 1);
      await tick();
    }
    expect(versions()).toEqual(["/assets/index-V2.js", "/assets/index-V1.js"]);
    expect(JSON.parse(kv.get("versions:1")!.value)[0].at).toBe(arrival);
    for (let m = 11 + 24 * 60; m <= 38 * 60; m += 60) {
      minute(m);
      await tick();
      minute(m + 1);
      await tick();
    }
    expect(versions()).toEqual(["/assets/index-V2.js"]);
    // Les fichiers de la version en ligne ont été renouvelés avant leur fin de garde.
    expect(fileCalls.filter((f) => f === "index-V2.js").length).toBeGreaterThan(
      1,
    );
  });
  it("retrait urgent : les copies plus anciennes disparaissent à la publication", async () => {
    await tick();
    await visit("/guides/lyon-2");
    avant = "2026-12-26T08:09:00Z";
    await publish("V2", 10);
    expect(versions()).toEqual(["/assets/index-V2.js"]);
    expect(await body(await visit("/guides/lyon-2"))).toBe("V2");
  });
  it("rechargement forcé : toujours la version en ligne", async () => {
    await tick();
    await visit("/guides/lyon-2");
    await publish("V2", 10);
    const r = await (
      await load()
    ).fetch(
      new Request("https://guardiens.fr/guides/lyon-2", {
        headers: { "user-agent": IPHONE, "cache-control": "no-cache" },
      }),
      ENV,
      ctx,
    );
    await settle();
    expect(await body(r)).toBe("V2");
  });
  it("retour à une version précédente : elle repasse en tête", async () => {
    await tick();
    await publish("V2", 10);
    await publish("V1", 20);
    expect(versions()).toEqual(["/assets/index-V1.js", "/assets/index-V2.js"]);
  });
  it("site sans liste ou stockage en panne : comme en v13", async () => {
    files = null;
    await tick();
    await visit("/faq");
    await publish("V2", 10);
    expect(versions()).toEqual([]);
    expect(await body(await visit("/faq"))).toBe("V2");
    kvDown = true;
    expect((await visit("/faq")).status).toBe(200);
  });
});
