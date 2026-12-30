/** Lot ERR4 : par le Worker puis le relais, un robot obtient exactement ce qu'obtient un visiteur, rien de plus. */
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { relayVisitorRead } from "@/lib/visitorReads.server";

const ROBOTS = [
  "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
  "Mozilla/5.0 (compatible; GPTBot/1.2; +https://openai.com/gptbot)",
];
const VISITOR = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/159.0.0.0 Safari/537.36";
beforeEach(() => {
  vi.stubEnv("VITE_SUPABASE_URL", "https://base.test");
  vi.stubGlobal("caches", { default: { match: async () => undefined, put: async () => {}, delete: async () => false } });
  vi.stubGlobal("fetch", async (input: string | Request | URL, init?: RequestInit) => {
    const request = input instanceof Request ? input : new Request(String(input), init);
    if (request.url.startsWith("https://base.test")) return Response.json([{ lu: new URL(request.url).search }]);
    return (await relayVisitorRead(request)) ?? new Response("<html></html>", { headers: { "content-type": "text/html" } });
  });
});
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

const read = async (path: string, ua: string, site: string) => {
  const worker = (await import("../../../cloudflare-worker-prerender.js")).default as { fetch(r: Request, e: unknown, c: unknown): Promise<Response> };
  const r = await worker.fetch(
    new Request(`https://guardiens.fr/api/lecture/${path}`, { headers: { "user-agent": ua, "sec-fetch-site": site } }),
    { SSR_HTML_CACHE: "1" }, { waitUntil: () => {} },
  );
  return [r.status, await r.text()] as const;
};

it.each([
  ["les personnes de la page", "public_profiles?select=id,first_name&id=in.(a,b)", "same-origin", 200],
  ["la liste entière", "public_profiles?select=id,first_name", "same-origin", 403],
  ["la liste entière, sans paramètre", "public_profiles", "same-origin", 403],
  ["trop de personnes d'un coup", `public_profiles?select=id,first_name&id=in.(${Array.from({ length: 401 }, (_, i) => i).join(",")})`, "same-origin", 403],
  ["une lecture directe, hors d'une page", "public_profiles?select=id,first_name&id=in.(a,b)", "none", 403],
  ["une table non prévue", "profiles?select=email&id=eq.a", "same-origin", 404],
])("%s : même réponse pour un robot et un visiteur", async (_label, path, site, status) => {
  const visitor = await read(path, VISITOR, site);
  expect(visitor[0]).toBe(status);
  for (const robot of ROBOTS) expect(await read(path, robot, site)).toEqual(visitor);
});
