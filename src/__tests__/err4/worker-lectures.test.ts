/** Lot ERR4, Worker v15 : une lecture du site garde ses paramètres, même demandée par un robot. */
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const BOT = "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
const HUMAN = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/159.0.0.0 Safari/537.36";
let asked: string[];
beforeEach(() => {
  asked = [];
  vi.stubGlobal("fetch", async (input: string | Request) => {
    const u = new URL(typeof input === "string" ? input : input.url);
    asked.push(u.pathname + u.search);
    return u.pathname.startsWith("/api/") ? Response.json([]) : new Response("<html></html>", { headers: { "content-type": "text/html" } });
  });
  vi.stubGlobal("caches", { default: { match: async () => undefined, put: async () => {}, delete: async () => false } });
});
afterEach(() => vi.unstubAllGlobals());

const visit = async (path: string, ua: string) => {
  const worker = (await import("../../../cloudflare-worker-prerender.js")).default as { fetch(r: Request, e: unknown, c: unknown): Promise<Response> };
  return worker.fetch(new Request(`https://guardiens.fr${path}`, { headers: { "user-agent": ua } }), { SSR_HTML_CACHE: "1" }, { waitUntil: () => {} });
};

it.each([BOT, HUMAN])("la lecture d'une liste arrive entière (%s)", async (ua) => {
  const read = "/api/lecture/public_profiles?select=id&id=in.(a,b)";
  await visit(read, ua);
  expect(asked).toEqual([read]);
});

it("une page demandée par un robot garde son adresse canonique, sans paramètre", async () => {
  await visit("/annonces?ville=Colmar", BOT);
  expect(asked).toEqual(["/annonces"]);
});

it.each([
  ["//", "https://guardiens.fr/"],
  ["//?utm_source=chatgpt.com", "https://guardiens.fr/?utm_source=chatgpt.com"],
  ["//evil.example/x", "https://guardiens.fr/evil.example/x"],
])("%s renvoie à l'adresse simple, toujours sur guardiens.fr", async (path, target) => {
  const r = await visit(path, HUMAN);
  expect([r.status, r.headers.get("location")]).toEqual([301, target]);
  expect(asked).toEqual([]);
});
