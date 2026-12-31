/** Lot DATA2 : la lecture d'un visiteur suit les pages du site, et rien de plus large. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const BASE = "https://base.test";
const uuid = (i: number) => `00000000-0000-0000-0000-${String(i).padStart(12, "0")}`;
const ids = (n: number) => Array.from({ length: n }, (_, i) => uuid(i)).join(",");
const box = (dLat: number, dLng: number) => `latitude_approx=gte.${45.76 - dLat / 2}&latitude_approx=lte.${45.76 + dLat / 2}&longitude_approx=gte.${4.83 - dLng / 2}&longitude_approx=lte.${4.83 + dLng / 2}`;

beforeEach(() => {
  vi.resetModules();
  vi.stubEnv("VITE_SUPABASE_URL", BASE);
  vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "cle-publique");
  process.env["SUPABASE_SERVICE_ROLE_KEY"] = "cle-de-service";
});
afterEach(() => { vi.unstubAllEnvs(); vi.restoreAllMocks(); delete process.env["SUPABASE_SERVICE_ROLE_KEY"]; });

async function server(options: { quota?: () => Response; rows?: unknown } = {}) {
  const urls: string[] = [];
  const buckets: { p_bucket: string; p_limit: number }[] = [];
  const m = await import("@/lib/visitorReads.server");
  m.installServerPass({
    fetch: (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const json = (body: unknown) => new Response(JSON.stringify(body), { headers: { "content-type": "application/json" } });
      if (url.includes("/visitor_gate")) return json([{ pass: "secret" }]);
      if (url.includes("geocode_quota_take")) { buckets.push(JSON.parse(String(init?.body))); return options.quota ? options.quota() : json(true); }
      urls.push(url.replace(`${BASE}/rest/v1/`, ""));
      return json(options.rows ?? []);
    }) as typeof fetch,
  });
  const read = (path: string, headers: Record<string, string> = {}, method = "GET") =>
    m.relayVisitorRead(new Request(`https://guardiens.fr/api/lecture/${path}`, { method, headers: { "sec-fetch-site": "same-origin", ...headers }, body: method === "POST" ? "{}" : undefined }));
  return { ...m, urls, buckets, read };
}

describe("ce qui est refusé", () => {
  it("une grande partie de la France, la liste des identifiants, un gros paquet de fiches", async () => {
    const { boundedRead } = await server();
    for (const p of [
      `public_profiles?select=*&${box(6, 12)}`,
      `public_profiles?select=*&${box(5, 7.5)}`,
      "public_profiles?select=id",
      "public_profiles?select=id&role=in.(sitter,both)&limit=1000",
      `public_profiles?select=id,first_name&id=in.(${ids(151)})`,
      `public_sitter_profiles?select=user_id,geographic_radius&user_id=in.(${ids(401)})`,
      "public_profiles?select=*&or=(city.ilike.*Lyon*,id.not.is.null)",
      "public_profiles?select=*&or=(city.ilike.*Lyon*,and(id.not.is.null))",
      "public_profiles?select=*&or=(city.ilike.\"*Lyon*\",city.ilike.\"*\")",
      "public_profiles?select=nom:first_name",
      // Lot DATA3 : un lieu ne se lit plus en fiches, même petit.
      `public_profiles?select=id,first_name&${box(1, 1)}&limit=24`,
      `public_profiles?select=id,latitude_approx,longitude_approx&${box(0.2, 0.2)}`,
      "public_profiles?select=id,first_name&city=ilike.*Lyon*&limit=24",
      "public_profiles?select=id,first_name&departement_code=eq.69&limit=60",
    ]) expect(boundedRead(p, "GET"), p.slice(0, 90)).toBe(false);
  });
});

describe("ce que lisent les pages", () => {
  it("la grille d'une ville : ses 400 candidats ne partent plus, un paquet de 150 oui", async () => {
    const { boundedRead } = await server();
    for (const [lat, lng] of [[45.76, 4.83], [48.8566, 2.3522], [43.2965, 5.3698], [47.4784, -0.5632]]) {
      const p = `public_profiles?select=id,first_name&latitude_approx=gte.${lat - 2.5}&latitude_approx=lte.${lat + 2.5}&longitude_approx=gte.${lng - 3.5}&longitude_approx=lte.${lng + 3.5}&limit=400`;
      expect(boundedRead(p, "GET"), p).toBe(false);
    }
    expect(boundedRead(`public_sitter_profiles?select=user_id,geographic_radius&user_id=in.(${ids(400)})&geographic_radius=gt.0`, "GET")).toBe(false);
    expect(boundedRead(`public_profiles?select=id,bio&id=in.(${ids(150)})`, "GET")).toBe(true);
  });
  it("une liste de villes, même citée entre guillemets, ne se lit plus en fiches", async () => {
    const { boundedRead } = await server();
    expect(boundedRead(`public_profiles?select=id,first_name&or=(city.ilike."%25Lyon%25",city.ilike."%25L'Isle-d'Abeau%25")`, "GET")).toBe(false);
    const { buildCityIlikeOrFilter } = await import("@/lib/cityProximity");
    const q = new URLSearchParams({ select: "id,first_name", or: `(${buildCityIlikeOrFilter(["Lyon", "Saint-Étienne", "L'Isle-d'Abeau", "Le Puy, centre"])})` });
    expect(boundedRead(`public_profiles?${q}`, "GET")).toBe(false);
  });
});

describe("le nombre de fiches", () => {
  it("une lecture par lieu est refusée avant la base", async () => {
    const s = await server();
    expect((await s.read("public_profiles?select=id,first_name&departement_code=eq.69&limit=5000&offset=400"))!.status).toBe(403);
    expect((await s.read("public_profiles?select=id,first_name&city=ilike.*Lyon*&limit=24"))!.status).toBe(403);
    expect((await s.read(`public_profiles?select=id,role,latitude_approx,longitude_approx&${box(1, 1)}&limit=1000`))!.status).toBe(403);
    expect(s.urls).toEqual([]);
  });
  it("les autres lectures gardent leur forme", async () => {
    const s = await server();
    const p = "city_guide_places?select=id,city_guide_id&order=id.asc&offset=1000&limit=1000";
    await s.read(p);
    expect(s.urls).toEqual([p]);
  });
  it("la recherche de gardiens ne rend plus le vivier (lot RCH14, voir src/__tests__/rch14)", async () => {
    const s = await server({ rows: [{ user_id: "a", bio: "x".repeat(2000) }] });
    const res = await s.read("rpc/search_sitter_pool?order=user_id.asc&offset=0&limit=1000", {}, "POST");
    expect(res!.status).toBe(403);
    expect(s.urls).toEqual([]);
  });
});

describe("le compteur par visiteur", () => {
  const address = { "x-forwarded-for": "203.0.113.7" };
  it("lit l'adresse vue par nos relais, jamais celle qu'un robot écrit devant", async () => {
    const { visitorAddress } = await server();
    const at = (h: Record<string, string>) => visitorAddress(new Headers(h));
    expect(at({ "x-forwarded-for": "1.2.3.4, 203.0.113.7, 2a06:98c0:3600::103" })).toBe("203.0.113.7");
    expect(at({ "cf-connecting-ip": "2a06:98c0:3600::103" })).toBeNull();
    expect(at({ "cf-connecting-ip": "198.51.100.4" })).toBe("198.51.100.4");
    expect(at({})).toBeNull();
  });
  it("sépare les lectures larges des lectures courtes, sans écrire l'adresse", async () => {
    const s = await server();
    await s.read("public_profiles?select=id,bio&id=eq.1", address);
    await s.read("city_guide_places?select=id,city_guide_id", address);
    await s.read("public_profiles?select=id&role=eq.sitter", address, "HEAD");
    expect(s.buckets.map((b) => b.p_bucket.replace(/[0-9a-f]{32}$/, "#"))).toEqual(["lecture_short_#", "lecture_large_#"]);
    expect(s.buckets.map((b) => b.p_limit)).toEqual([s.HOURLY.short, s.HOURLY.large]);
    expect(JSON.stringify(s.buckets)).not.toContain("203.0.113");
    expect(s.buckets.every((b) => b.p_bucket.length <= 80)).toBe(true);
  });
  it("mesure sans couper : un dépassement ou une panne rend la lecture", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const over = await server({ quota: () => new Response("false") });
    expect(over.REFUSE_OVER_QUOTA).toBe(false);
    expect((await over.read("city_guide_places?select=id,city_guide_id", address))?.status).toBe(200);
    expect(warn).toHaveBeenCalledOnce();
    vi.resetModules();
    const down = await server({ quota: () => new Response("", { status: 500 }) });
    expect((await down.read("city_guide_places?select=id,city_guide_id", address))?.status).toBe(200);
  });
  it("l'état dit si le visiteur est reconnu, sans son adresse", async () => {
    const s = await server();
    const state = await (await s.read("etat", address))!.json();
    expect(state).toEqual({ laissezPasser: true, appelant: expect.stringMatching(/^[0-9a-f]{8}$/) });
  });
});
