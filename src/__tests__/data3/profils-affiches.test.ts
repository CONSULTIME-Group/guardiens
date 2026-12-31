/** Lot DATA3 : une page de lieu reçoit ce qu'elle affiche, et rien de plus. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ profiles: [] as Record<string, unknown>[], radii: [] as Record<string, unknown>[], fail: false }));
vi.mock("@/integrations/supabase/client", () => {
  const from = (table: string) => {
    let resident = false;
    const q: Record<string, unknown> = {};
    for (const m of ["select", "in", "not", "gte", "lte", "gt", "order", "limit", "eq"]) q[m] = () => q;
    for (const m of ["ilike", "or"]) q[m] = () => { resident = true; return q; };
    q.then = (ok: (v: unknown) => void) => ok(state.fail ? { data: null, error: { message: "x" } } : {
      data: table === "public_sitter_profiles" ? state.radii : state.profiles.filter((p) => (p.city === "Lyon") === resident), error: null,
    });
    return q;
  };
  return { supabase: { from, rpc: async (fn: string) => ({ data: fn === "home_members_nearby" ? 40 : [{ gardiens_count: 30, helpers_count: 9 }], error: null }) } };
});

const profile = (id: string, city: string, photo = true, profile_completion = 80) => ({
  id, first_name: id, avatar_url: photo ? `https://x.test/${id}.webp` : null, city, postal_code: city === "Lyon" ? "69003" : "38200", identity_verified: true, profile_completion, latitude_approx: 45.6, longitude_approx: 4.9,
});

beforeEach(() => {
  vi.resetModules();
  state.fail = false;
  state.profiles = [profile("r1", "Lyon", false), profile("r2", "Lyon"), ...Array.from({ length: 50 }, (_, i) => profile(`v${i}`, "Vienne"))];
  state.radii = Array.from({ length: 50 }, (_, i) => ({ user_id: `v${i}`, geographic_radius: 60 }));
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); delete (window as { __visitorReads?: boolean }).__visitorReads; });

const LYON = { city: "Lyon", departmentCode: "69", cityLat: 45.76, cityLng: 4.83 };
async function post(kind: string, body: unknown, site = "same-origin", method = "POST") {
  const { relayVisitorRead } = await import("@/lib/visitorReads.server");
  return (await relayVisitorRead(new Request(`https://guardiens.fr/api/lecture/${kind}`, {
    method, headers: { "sec-fetch-site": site }, body: method === "POST" ? (typeof body === "string" ? body : JSON.stringify(body)) : undefined,
  })))!;
}

describe("la grille d'une ville", () => {
  it("six fiches : photos et profils remplis en tête, sans position ni code postal", async () => {
    const res = await post("ville", LYON);
    const text = await res.text();
    const rows = JSON.parse(text);
    expect(rows).toHaveLength(6);
    expect(rows[0].id).toBe("r2");
    expect(rows.map((r: { nearby: boolean }) => r.nearby)).toEqual([false, true, true, true, true, true]);
    expect(Object.keys(rows[0]).sort()).toEqual(["avatar_url", "city", "facts", "first_name", "id", "identity_verified", "nearby"]);
    expect(text).not.toMatch(/latitude|postal|radius|completion/);
    expect(res.headers.get("x-lecture")).toBe("1");
  });
  it("le rendu serveur garde les mêmes six fiches dans la page", async () => {
    const { readCitySitters } = await import("@/lib/citySitters");
    expect(await readCitySitters(LYON)).toEqual(await (await post("ville", LYON)).json());
  });
  it("refuse un autre site, une demande sans lieu ou illisible ; une panne n'est pas une ville vide", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect((await post("ville", LYON, "cross-site")).status).toBe(403);
    expect((await post("ville", {}, "same-origin", "GET")).status).toBe(405);
    for (const body of [{}, { city: "%" }, "pas du json", "null"]) expect((await post("ville", body)).status, JSON.stringify(body)).toBe(400);
    expect((await post("departement", { departmentName: 3 })).status).toBe(400);
    expect((await post("secteur", { city: "Lyon", lat: "45", lng: 4 })).status).toBe(400);
    state.fail = true;
    expect((await post("ville", LYON)).status).toBe(502);
  });
});

describe("autour d'une ville", () => {
  it("rend des nombres, jamais les membres comptés", async () => {
    const text = await (await post("secteur", { city: "Lyon", lat: 45.76, lng: 4.83 })).text();
    // Lot HOME18 : les gardiens se comptent aux fiches lues (50 dans cette base d'essai), comme /recherche-gardiens.
    expect(JSON.parse(text)).toMatchObject({ members: 40, sitters: 50, helpers: 9 });
    expect(text).not.toMatch(/r1|v1|latitude/);
  });
});

describe("dans la page", () => {
  it("passe par le relais quand il est posé, en direct sinon ; une panne du relais se dit", async () => {
    const { readShown } = await import("@/lib/visitorReads");
    const direct = vi.fn(async () => "direct");
    expect(await readShown("ville", {}, direct)).toBe("direct");
    (window as { __visitorReads?: boolean }).__visitorReads = true;
    const answer = (status: number, signed = true) => vi.stubGlobal("fetch", vi.fn(async () => new Response('"relais"', { status, headers: signed ? { "x-lecture": "1" } : {} })));
    answer(200);
    expect(await readShown("ville", LYON, direct)).toBe("relais");
    answer(200, false);
    expect(await readShown("ville", LYON, direct)).toBe("direct");
    answer(502);
    await expect(readShown("ville", LYON, direct)).rejects.toThrow("502");
  });
});
