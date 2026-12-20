/**
 * Worker v10 (20/12/2026) : polices et images publiques gardées un jour, sitemap gardé une heure.
 * Audit Cloudflare : claude/tech/audit-cloudflare-20-decembre-2026.md.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const CHROME = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36";
const SUPABASE_SITEMAP = "https://erhccyqevdyevpyctsjj.supabase.co/functions/v1/sitemap";
const SITEMAP_OK =
  '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
  "<url><loc>https://guardiens.fr/</loc></url><url><loc>https://guardiens.fr/house-sitting/lyon</loc></url></urlset>";

let originCalls: string[] = [];
let sitemapCalls = 0;
let originReply: (u: URL) => Response;
let sitemapReply: () => Response;
let store: Map<string, Response>;
let puts: { key: string; cc: string | null }[];
let waits: Promise<unknown>[];

beforeEach(() => {
  originCalls = [];
  sitemapCalls = 0;
  store = new Map();
  puts = [];
  waits = [];
  originReply = (u) =>
    new Response("octets " + u.pathname, { status: 200, headers: { "content-type": "font/woff2" } });
  sitemapReply = () => new Response(SITEMAP_OK, { status: 200, headers: { "content-type": "application/xml" } });
  vi.stubGlobal("fetch", async (input: string | Request) => {
    const url = typeof input === "string" ? input : input.url;
    if (url === SUPABASE_SITEMAP) {
      sitemapCalls++;
      return sitemapReply();
    }
    const u = new URL(url);
    if (u.hostname === "guardiens.lovable.app") {
      originCalls.push(u.pathname + u.search);
      return originReply(u);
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
        puts.push({ key: req.url, cc: res.headers.get("cache-control") });
        store.set(req.url, res.clone());
      },
    },
  });
});
afterEach(() => vi.unstubAllGlobals());

async function call(path: string, init: { method?: string; headers?: Record<string, string> } = {}) {
  vi.resetModules();
  const w = (await import("../../../cloudflare-worker-prerender.js")).default as {
    fetch(r: Request, env: Record<string, string>, ctx: unknown): Promise<Response>;
  };
  const r = await w.fetch(
    new Request("https://guardiens.fr" + path, {
      method: init.method ?? "GET",
      headers: { "user-agent": CHROME, ...(init.headers ?? {}) },
    }),
    { SSR_HTML_CACHE: "1" },
    { waitUntil: (p: Promise<unknown>) => waits.push(p) },
  );
  await Promise.all(waits);
  waits = [];
  return r;
}

describe("v10, polices et images publiques", () => {
  it("police : premier passage à l'origine, gardée un jour, second appel depuis le cache", async () => {
    const a = await call("/fonts/outfit-latin.woff2");
    expect(a.status).toBe(200);
    expect(a.headers.get("cache-control")).toBe("public, max-age=86400, stale-while-revalidate=604800");
    expect(puts).toEqual([
      { key: "https://guardiens.lovable.app/fonts/outfit-latin.woff2", cc: "public, max-age=86400, stale-while-revalidate=604800" },
    ]);
    const b = await call("/fonts/outfit-latin.woff2");
    expect(b.headers.get("x-guardiens-asset-cache")).toBe("hit");
    expect(await b.text()).toBe("octets /fonts/outfit-latin.woff2");
    expect(originCalls).toHaveLength(1);
  });

  it("image : les paramètres restent dans la clé (?v= force une nouvelle version)", async () => {
    originReply = (u) => new Response("img " + u.search, { status: 200, headers: { "content-type": "image/webp" } });
    await call("/hero-landing.webp");
    await call("/hero-landing.webp?v=2");
    await call("/hero-landing.webp?v=2");
    expect(originCalls).toEqual(["/hero-landing.webp", "/hero-landing.webp?v=2"]);
  });

  it("page HTML de repli en 200 et 404 : jamais gardées", async () => {
    originReply = () => new Response("<html></html>", { status: 200, headers: { "content-type": "text/html" } });
    const a = await call("/og-inconnue.png");
    expect(a.headers.get("cache-control")).toBeNull();
    originReply = () => new Response("absent", { status: 404, headers: { "content-type": "image/png" } });
    await call("/absent.png");
    expect(puts).toHaveLength(0);
  });

  it("requête partielle, service worker, manifeste et vidéos : hors de ce cache", async () => {
    originReply = (u) => new Response("x " + u.pathname, { status: 200, headers: { "content-type": "image/webp" } });
    await call("/hero-landing.webp", { headers: { range: "bytes=0-10" } });
    originReply = () => new Response("js", { status: 200, headers: { "content-type": "text/javascript" } });
    await call("/push-sw.js");
    originReply = () => new Response("{}", { status: 200, headers: { "content-type": "application/json" } });
    await call("/manifest.json");
    originReply = () => new Response("mp4", { status: 200, headers: { "content-type": "video/mp4" } });
    await call("/videos/film.mp4");
    expect(puts).toHaveLength(0);
  });

  it("les fichiers à empreinte gardent leur année", async () => {
    originReply = () => new Response("js", { status: 200, headers: { "content-type": "text/javascript" } });
    const a = await call("/assets/index-abc.js");
    expect(a.headers.get("cache-control")).toBe("public, max-age=31536000, immutable");
  });
});

describe("v10, sitemap", () => {
  it("gardé une heure : un seul appel à l'amont pour deux lectures", async () => {
    const a = await call("/sitemap.xml");
    expect(a.status).toBe(200);
    expect(a.headers.get("x-sitemap-cache")).toBe("miss");
    expect(a.headers.get("cache-control")).toBe("public, max-age=3600");
    expect(await a.text()).toBe(SITEMAP_OK);
    const b = await call("/sitemap.xml");
    expect(b.headers.get("x-sitemap-cache")).toBe("hit");
    expect(await b.text()).toBe(SITEMAP_OK);
    expect(sitemapCalls).toBe(1);
  });

  it("réponse invalide ou amont en erreur : 503, rien de gardé, l'appel suivant réessaie", async () => {
    sitemapReply = () => new Response("<html>oups</html>", { status: 200 });
    const a = await call("/sitemap.xml");
    expect(a.status).toBe(503);
    sitemapReply = () => new Response("panne", { status: 500 });
    const b = await call("/sitemap.xml");
    expect(b.status).toBe(503);
    expect(puts).toHaveLength(0);
    expect(sitemapCalls).toBe(2);
  });

  it("HEAD : en-têtes sans corps, depuis le cache quand il existe", async () => {
    const a = await call("/sitemap.xml", { method: "HEAD" });
    expect(a.status).toBe(200);
    expect(await a.text()).toBe("");
    const b = await call("/sitemap.xml", { method: "HEAD" });
    expect(b.headers.get("x-sitemap-cache")).toBe("hit");
    expect(await b.text()).toBe("");
    expect(sitemapCalls).toBe(1);
  });
});

describe("v10, www", () => {
  it("la redirection du Worker reste en secours derrière la règle de la zone", async () => {
    vi.resetModules();
    const w = (await import("../../../cloudflare-worker-prerender.js")).default as {
      fetch(r: Request, env: Record<string, string>, ctx: unknown): Promise<Response>;
    };
    const r = await w.fetch(new Request("https://www.guardiens.fr/tarifs?x=1"), {}, { waitUntil() {} });
    expect(r.status).toBe(308);
    expect(r.headers.get("location")).toBe("https://guardiens.fr/tarifs?x=1");
  });
});
