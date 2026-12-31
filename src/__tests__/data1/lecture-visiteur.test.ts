/** Lot DATA1 : un visiteur lit les listes de membres par le site, les pages gardent leur contenu. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import { guardedPath, installVisitorReads, VISITOR_TABLES, VISITOR_RPCS } from "@/lib/visitorReads";

const BASE = "https://base.test";
const KEY = "cle-publique";
const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", ...headers } });

describe("chemins gardés", () => {
  it("les listes de membres, et elles seules", () => {
    for (const t of VISITOR_TABLES) expect(guardedPath(`${BASE}/rest/v1/${t}?select=id`, BASE)).toBe(`${t}?select=id`);
    for (const f of VISITOR_RPCS) expect(guardedPath(`${BASE}/rest/v1/rpc/${f}`, BASE)).toBe(`rpc/${f}`);
    for (const u of [`${BASE}/rest/v1/articles?select=id`, `${BASE}/rest/v1/profiles`, `${BASE}/auth/v1/token`, "https://ailleurs.test/rest/v1/public_profiles"]) {
      expect(guardedPath(u, BASE)).toBeNull();
    }
  });
  it("suit la migration : mêmes vues et mêmes tables", () => {
    const sql = fs.readFileSync("scripts/db/a-appliquer/data1.sql", "utf-8");
    for (const t of VISITOR_TABLES) expect(sql).toContain(t);
  });
});

describe("dans le navigateur", () => {
  const boot = (reply: (url: string) => Response) => {
    const calls: { url: string; init?: RequestInit }[] = [];
    const host = { fetch: (async (input: RequestInfo | URL, init?: RequestInit) => { calls.push({ url: String(input), init }); return reply(String(input)); }) as typeof fetch };
    installVisitorReads(host, BASE, KEY);
    return { host, calls };
  };
  const target = `${BASE}/rest/v1/public_profiles?select=id&id=eq.1`;

  it("un visiteur passe par le site, avec ses en-têtes de lecture", async () => {
    const { host, calls } = boot(() => json([{ id: 1 }], 200, { "x-lecture": "1" }));
    const res = await host.fetch(target, { headers: { authorization: `Bearer ${KEY}`, apikey: KEY, prefer: "count=exact" } });
    expect(await res.json()).toEqual([{ id: 1 }]);
    expect(calls.map((c) => c.url)).toEqual(["/api/lecture/public_profiles?select=id&id=eq.1"]);
    expect(new Headers(calls[0].init?.headers).get("prefer")).toBe("count=exact");
  });
  it("une adresse très longue part dans le corps, et le relais la relit", async () => {
    const path = `public_sitter_profiles?select=user_id&user_id=in.(${Array.from({ length: 200 }, (_, i) => `00000000-0000-0000-0000-${String(i).padStart(12, "0")}`).join(",")})`;
    const { host, calls } = boot(() => json([], 200, { "x-lecture": "1" }));
    await host.fetch(`${BASE}/rest/v1/${path}`, { headers: { authorization: `Bearer ${KEY}` } });
    expect(calls[0].url).toBe("/api/lecture/longue");
    expect(calls[0].init?.method).toBe("POST");
    expect(calls[0].init?.body).toBe(path);
  });
  it("un membre connecté et les autres adresses vont en direct", async () => {
    const { host, calls } = boot(() => json([]));
    await host.fetch(target, { headers: { authorization: "Bearer jeton-du-membre" } });
    await host.fetch(`${BASE}/rest/v1/articles?select=id`, { headers: { authorization: `Bearer ${KEY}` } });
    expect(calls.map((c) => c.url)).toEqual([target, `${BASE}/rest/v1/articles?select=id`]);
  });
  it("sans relais, la lecture repart en direct", async () => {
    const { host, calls } = boot((url) => (url.startsWith("/api") ? new Response("<html>", { status: 200 }) : json([{ id: 1 }])));
    expect(await (await host.fetch(target, { headers: { authorization: `Bearer ${KEY}` } })).json()).toEqual([{ id: 1 }]);
    expect(calls).toHaveLength(2);
  });
});

describe("sur le serveur", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubEnv("VITE_SUPABASE_URL", BASE);
    vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", KEY);
    process.env["SUPABASE_SERVICE_ROLE_KEY"] = "cle-de-service";
  });
  afterEach(() => { vi.unstubAllEnvs(); delete process.env["SUPABASE_SERVICE_ROLE_KEY"]; });

  /** Base simulée, porte fermée : refuse toute lecture gardée sans le bon laissez-passer. */
  async function server(options: { pass?: () => string | null } = {}) {
    const passes: (string | null)[] = [];
    const host = {
      fetch: (async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        if (url.includes("/visitor_gate")) { const p = options.pass ? options.pass() : "secret"; return p ? json([{ pass: p }]) : json({}, 500); }
        const sent = new Headers(init?.headers).get("x-guardiens-pass");
        passes.push(sent);
        return sent === "secret" ? json([{ id: 1 }], 200, { "content-range": "0-0/1" }) : json({ code: "42501" }, 401);
      }) as typeof fetch,
    };
    const m = await import("@/lib/visitorReads.server");
    m.installServerPass(host);
    return { ...m, host, passes };
  }
  const ask = (path: string, headers: Record<string, string> = { "sec-fetch-site": "same-origin" }, method = "GET") =>
    new Request(`https://guardiens.fr/api/lecture/${path}`, { method, headers });

  it("le rendu des pages porte le laissez-passer", async () => {
    const s = await server();
    expect((await s.host.fetch(`${BASE}/rest/v1/public_profiles?select=id&city=ilike.*Lyon*`)).status).toBe(200);
    expect(s.passes).toEqual(["secret"]);
    expect(s.refusedReads()).toBe(0);
  });
  it("un laissez-passer périmé est relu aussitôt", async () => {
    const values = ["ancien", "secret"];
    const s = await server({ pass: () => values.shift() ?? "secret" });
    expect((await s.host.fetch(`${BASE}/rest/v1/public_pets?select=id`)).status).toBe(200);
    expect(s.passes).toEqual(["ancien", "secret"]);
  });
  it("sans laissez-passer, la page se sait incomplète et ne sera pas gardée", async () => {
    const s = await server({ pass: () => null });
    expect((await s.host.fetch(`${BASE}/rest/v1/public_profiles?select=id`)).status).toBe(401);
    expect(s.refusedReads()).toBe(1);
    expect(fs.readFileSync("src/server.ts", "utf-8")).toContain("failed += refusedReads() - refusedBefore");
  });
  it("le relais répond aux lectures du site, sans dire le laissez-passer", async () => {
    const s = await server();
    const res = await s.relayVisitorRead(ask("public_profiles?select=id&id=eq.1"));
    expect(res?.status).toBe(200);
    expect(res?.headers.get("content-range")).toBe("0-0/1");
    expect(res?.headers.get("x-robots-tag")).toBe("noindex");
    const state = await s.relayVisitorRead(ask("etat", {}));
    const text = await state!.text();
    expect(JSON.parse(text)).toEqual({ laissezPasser: true, appelant: null });
    expect(text).not.toContain("secret");
    expect(await s.relayVisitorRead(new Request("https://guardiens.fr/annonces"))).toBeNull();
  });
  it("une lecture longue suit les mêmes règles", async () => {
    const s = await server();
    const post = (body: string) => new Request("https://guardiens.fr/api/lecture/longue", { method: "POST", body, headers: { "sec-fetch-site": "same-origin" } });
    expect((await s.relayVisitorRead(post("public_pets?select=id&property_id=in.(a,b)")))?.status).toBe(200);
    expect((await s.relayVisitorRead(post("public_profiles?select=*")))?.status).toBe(403);
    expect((await s.relayVisitorRead(post("profiles?select=email")))?.status).toBe(404);
    expect((await s.relayVisitorRead(post("../../auth/v1/admin/users")))?.status).toBe(404);
  });
  it("refuse une demande venue d'ailleurs, une table inconnue et la liste entière", async () => {
    const s = await server();
    const status = async (r: Request) => (await s.relayVisitorRead(r))!.status;
    expect(await status(ask("public_profiles?select=id&id=eq.1", {}))).toBe(403);
    expect(await status(ask("public_profiles?select=id&id=eq.1", { "sec-fetch-site": "cross-site" }))).toBe(403);
    expect(await status(ask("public_profiles?select=id&id=eq.1", { referer: "https://guardiens.fr/annonces" }))).toBe(200);
    expect(await status(ask("profiles?select=email"))).toBe(404);
    expect(await status(ask("public_profiles?select=*"))).toBe(403);
    expect(await status(ask("public_profiles?select=*&role=in.(sitter,both)&limit=1000"))).toBe(403);
    expect(s.passes).toHaveLength(1);
  });
  it("laisse passer toutes les formes de lecture des pages publiques", async () => {
    const { boundedRead } = await server();
    const ids = Array.from({ length: 150 }, (_, i) => `id${i}`).join(",");
    for (const p of [
      `public_profiles?select=id,first_name&id=in.(${ids})`, `public_sitter_profiles?select=interests&user_id=in.(${ids})`,
      "public_profiles?select=id&available_for_help=eq.true", "public_profiles?select=id,bio&available_for_help=eq.true&skill_categories=not.eq.{}",
      "public_helpers?select=id,first_name", "public_pets?select=*&property_id=eq.x", "owner_gallery?select=photo_url&user_id=eq.x",
      "city_guide_places?select=*&city_guide_id=eq.x", "city_guide_places?select=city_guide_id,source_url&order=id&offset=0&limit=1000",
      "public_owner_profiles?select=*&user_id=eq.x",
    ]) expect(boundedRead(p, "GET"), p).toBe(true);
    expect(boundedRead("public_profiles?select=id&role=in.(sitter,both)", "HEAD")).toBe(true);
    expect(boundedRead("rpc/search_sitter_country_counts", "POST")).toBe(true);
    // Lot DATA3 : les pages d'un lieu reçoivent leur résultat (/api/lecture/ville, departement, secteur), jamais les fiches.
    for (const p of [
      "public_profiles?select=id,first_name&role=in.(sitter,both)&city=ilike.*Lyon*&limit=24",
      "public_profiles?select=id,first_name&or=(city.ilike.*Lyon*,city.ilike.*Bron*)",
      "public_profiles?select=id,first_name&latitude_approx=gte.45.1&latitude_approx=lte.46.2&longitude_approx=gte.4.1&longitude_approx=lte.5.6&limit=400",
      "public_profiles?select=id,bio&departement_code=eq.69", "public_profiles?select=id,bio&departement_code=in.(01,38,42,71)",
    ]) expect(boundedRead(p, "GET"), p).toBe(false);
    // Lot RCH14 : le vivier entier ne se lit plus sans compte.
    for (const rpc of ["search_sitter_pool", "search_sitter_pool?limit=6", "search_sitter_pool_mobile"]) expect(boundedRead(`rpc/${rpc}`, "POST"), rpc).toBe(false);
    for (const p of ["public_profiles?select=*", "public_sitter_profiles?select=*", "owner_gallery?select=*", "city_guide_places?select=*", "public_owner_profiles?select=*",
      "public_profiles?select=*&latitude_approx=gte.-90&latitude_approx=lte.90&longitude_approx=gte.-180&longitude_approx=lte.180", "public_profiles?select=*&city=ilike.**", "public_profiles?select=*&id=not.is.null"]) {
      expect(boundedRead(p, "GET"), p).toBe(false);
    }
  });
});
