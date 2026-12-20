import { describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import ts from "typescript";
import { communeNamesForPostal, frenchCommuneNameExists, geocodeOfficialFr, pointIsInFrance } from "../../supabase/functions/_shared/geocode-official-fr";
import * as profileRules from "../../supabase/functions/_shared/profile-geocode-rules";

// Lot G1 : toutes les importations sont retirées et injectées ci-dessous
// (règles et source officielle réelles, journal des tâches simulé).
const source = readFileSync("supabase/functions/geocode-profile/index.ts", "utf8")
  .replace(/import\s[\s\S]*?\sfrom\s+"[^"]+";/g, "");
const compiled = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText;

function harness({ admin = false, user = true, roleError = null as null | { message: string }, city = "", country = "FR", postal = "", latitude = null as number | null, longitude = null as number | null, secret = "trigger-secret", fetchResponse = undefined as undefined | ((url: string) => Promise<any>) } = {}) {
  let handler: (req: Request) => Promise<Response>;
  const profileRead = vi.fn().mockResolvedValue({ data: { city, postal_code: postal, country, latitude, longitude }, error: null });
  // .eq() se termine (await) ou se prolonge par .or() (lot META4, ville depuis le code postal).
  const eqResult = () => Object.assign(Promise.resolve({ error: null }), { or: vi.fn().mockResolvedValue({ error: null }) });
  const update = vi.fn().mockReturnValue({ eq: vi.fn().mockImplementation(eqResult) });
  const rpc = vi.fn().mockResolvedValue({ data: admin, error: roleError });
  const client = {
    auth: { getUser: vi.fn().mockResolvedValue({ data: { user: user ? { id: "caller" } : null }, error: null }) },
    rpc,
    from: vi.fn().mockReturnValue({
      select: () => ({ eq: () => ({ maybeSingle: profileRead }) }), update,
    }),
  };
  const fetch = vi.fn(fetchResponse ?? (async () => ({ ok: true, json: async () => ({ features: [{ geometry: { coordinates: [2, 48] } }] }) })));
  const injected = {
    geocodeOfficialFr: (q: string, isPostal: boolean) => geocodeOfficialFr(q, isPostal, fetch as unknown as typeof globalThis.fetch),
    communeNamesForPostal: (postal: string) => communeNamesForPostal(postal, fetch as unknown as typeof globalThis.fetch),
    pointIsInFrance: (lat: number, lng: number) => pointIsInFrance(lat, lng, fetch as unknown as typeof globalThis.fetch),
    frenchCommuneNameExists: (city: string) => frenchCommuneNameExists(city, fetch as unknown as typeof globalThis.fetch),
    ...profileRules,
    startCronRun: async () => ({ id: null, finish: async () => {}, fail: async () => {} }),
  };
  new Function("Deno", "createClient", "fetch", "AbortSignal", ...Object.keys(injected), compiled)({
    env: { get: (key: string) => key === "GEOCODE_PROFILE_SECRET" ? secret : "test" },
    serve: (fn: typeof handler) => { handler = fn; },
  }, () => client, fetch, { timeout: () => new AbortController().signal }, ...Object.values(injected));
  const run = (headers = {}) => handler(new Request("https://test.local", {
    method: "POST", headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify({ user_id: "target" }),
  }));
  return { run, profileRead, update, rpc, fetch };
}

describe("manual profile geocoding authorization", () => {
  it("rejects anonymous calls before reading profiles", async () => {
    const h = harness();
    expect((await h.run()).status).toBe(401);
    expect(h.profileRead).not.toHaveBeenCalled();
  });
  it("rejects non-admin members before reading profiles", async () => {
    const h = harness();
    expect((await h.run({ Authorization: "Bearer member" })).status).toBe(403);
    expect(h.profileRead).not.toHaveBeenCalled();
  });
  it("fails closed when the role lookup fails", async () => {
    const h = harness({ admin: true, roleError: { message: "unavailable" } });
    expect((await h.run({ Authorization: "Bearer admin" })).status).toBe(403);
    expect(h.update).not.toHaveBeenCalled();
  });
  it("rejects an invalid JWT", async () => {
    const h = harness({ user: false });
    expect((await h.run({ Authorization: "Bearer invalid" })).status).toBe(401);
    expect(h.profileRead).not.toHaveBeenCalled();
  });
  it("keeps the secret-authenticated automatic trigger working", async () => {
    const h = harness({ city: "Paris" });
    expect(await (await h.run({ "x-geocode-secret": "trigger-secret" })).json()).toMatchObject({ ok: true, lat: 48, lng: 2 });
    expect(h.rpc).not.toHaveBeenCalled();
    expect(h.update).toHaveBeenCalledWith({ latitude: 48, longitude: 2, place_status: null, place_status_at: null });
  });
  it("allows an authenticated admin to recalculate coordinates", async () => {
    const h = harness({ admin: true, city: "Paris" });
    expect(await (await h.run({ Authorization: "Bearer admin" })).json()).toMatchObject({ ok: true });
    expect(h.rpc).toHaveBeenCalledWith("has_role", { _user_id: "caller", _role: "admin" });
    expect(h.update).toHaveBeenCalledWith({ latitude: 48, longitude: 2, place_status: null, place_status_at: null });
  });
  it("lot G1 : sans ville, situe par le code postal français (commune la plus peuplée)", async () => {
    const h = harness({ postal: "69380", fetchResponse: async (url: string) => {
      expect(url).toContain("geo.api.gouv.fr/communes");
      expect(url).toContain("codePostal=69380");
      return { ok: true, json: async () => [
        { nom: "Petite", population: 300, centre: { coordinates: [4.6, 45.9] } },
        { nom: "Grande", population: 9000, centre: { coordinates: [4.7, 45.87] } },
      ] };
    } });
    expect(await (await h.run({ "x-geocode-secret": "trigger-secret" })).json())
      .toMatchObject({ ok: true, lat: 45.87, lng: 4.7, source: "communes_code_postal", city: "Grande" });
    expect(h.update).toHaveBeenCalledWith({ latitude: 45.87, longitude: 4.7, place_status: null, place_status_at: null });
    // Lot META4 : la commune retenue devient la ville, seulement si elle est vide.
    expect(h.update).toHaveBeenCalledWith({ city: "Grande" });
  });
  it("returns a skipped result without writing when the city is missing", async () => {
    const h = harness({ admin: true });
    expect(await (await h.run({ Authorization: "Bearer admin" })).json()).toEqual({ skipped: "no city" });
    expect(h.update).not.toHaveBeenCalled();
  });
});

const response = (data: unknown) => ({ ok: true, json: async () => data });
const saintLudger = (overrides = {}, coordinates = [-70.69462, 45.74213]) => ({
  properties: { name: "Saint-Ludger", countrycode: "CA", postcode: "G0M 1W0", ...overrides },
  geometry: { coordinates },
});
const canada = { admin: true, city: "Saint Ludger", country: "CA", postal: "G0M1W0" };
const adminHeaders = { Authorization: "Bearer admin" };

describe("international geocoding fallback", () => {
  it("uses a matching Canadian city when Nominatim refuses the backend", async () => {
    const h = harness({ ...canada, fetchResponse: async (url) => url.includes("nominatim")
      ? { ok: false, status: 403 } : response({ features: [saintLudger()] }) });
    expect(await (await h.run(adminHeaders)).json()).toMatchObject({ ok: true, source: "photon" });
    expect(h.update).toHaveBeenCalledWith({ latitude: 45.74213, longitude: -70.69462, place_status: null, place_status_at: null });
    expect(new URL(h.fetch.mock.calls[0][0]).searchParams.get("country")).toBe("Canada");
  });
  it("uses the fallback after a network failure", async () => {
    const h = harness({ ...canada, fetchResponse: async (url) => {
      if (url.includes("nominatim")) throw new Error("timeout");
      return response({ features: [saintLudger()] });
    } });
    expect(await (await h.run(adminHeaders)).json()).toMatchObject({ ok: true, source: "photon" });
  });
  it("keeps a successful Nominatim result without calling Photon", async () => {
    const h = harness({ ...canada, fetchResponse: async () => response([{ lat: "45.74213", lon: "-70.69462" }]) });
    expect(await (await h.run(adminHeaders)).json()).toMatchObject({ ok: true, source: "nominatim" });
    expect(h.fetch).toHaveBeenCalledTimes(1);
  });
  it.each([
    ["another country", { countrycode: "FR" }, [-70.69462, 45.74213]],
    ["another city", { name: "Saint-Léger" }, [-70.69462, 45.74213]],
    ["another postcode", { postcode: "OTHER" }, [-70.69462, 45.74213]],
    ["invalid coordinates", {}, [-70.69462, 145]],
  ])("does not write a fallback with %s", async (_reason, overrides, coordinates) => {
    const h = harness({ ...canada, fetchResponse: async (url) => url.includes("nominatim")
      ? response([]) : response({ features: [saintLudger(overrides, coordinates)] }) });
    expect(await (await h.run(adminHeaders)).json()).toMatchObject({ skipped: "no result" });
    expect(h.update).not.toHaveBeenCalled();
  });
  it("does not choose between homonyms without a matching postcode", async () => {
    const h = harness({ ...canada, fetchResponse: async (url) => url.includes("nominatim") ? response([])
      : response({ features: [saintLudger({ postcode: "OTHER" }), saintLudger({ postcode: "ELSEWHERE" })] }) });
    expect(await (await h.run(adminHeaders)).json()).toMatchObject({ skipped: "no result" });
    expect(h.update).not.toHaveBeenCalled();
  });
  it("uses the matching Canadian postcode to distinguish homonyms", async () => {
    const h = harness({ ...canada, fetchResponse: async (url) => url.includes("nominatim") ? response([])
      : response({ features: [saintLudger({ postcode: "OTHER" }, [-71, 46]), saintLudger()] }) });
    expect(await (await h.run(adminHeaders)).json()).toMatchObject({ ok: true, lat: 45.74213, lng: -70.69462 });
  });
  it("does not write when both providers are unavailable", async () => {
    const h = harness({ ...canada, fetchResponse: async () => ({ ok: false, status: 503 }) });
    expect(await (await h.run(adminHeaders)).json()).toMatchObject({ skipped: "no result" });
    expect(h.update).not.toHaveBeenCalled();
  });
});

describe("lot G2 : un lieu étranger n'apparaît jamais en France", () => {
  const secretHeaders = { "x-geocode-secret": "trigger-secret" };
  const removed = { latitude: null, longitude: null, place_status: expect.any(String), place_status_at: expect.any(String) };

  it("pays étranger : un point trouvé en métropole est refusé (country_mismatch)", async () => {
    const h = harness({ city: "Rezé", country: "GB", postal: "44400", fetchResponse: async (url: string) => {
      if (url.includes("nominatim")) return response([{ lat: "47.17", lon: "-1.56" }]);
      if (url.includes("geo.api.gouv.fr") && url.includes("lat=")) return response([{ nom: "Rezé" }]);
      return response([]);
    } });
    expect(await (await h.run(secretHeaders)).json()).toMatchObject({ skipped: "country_mismatch" });
    expect(h.update).toHaveBeenCalledWith({ ...removed, place_status: "country_mismatch" });
  });

  it("pays étranger introuvable avec un ancien point en métropole : point retiré", async () => {
    const h = harness({ city: "Rocourt", country: "BE", postal: "13320", latitude: 43.44, longitude: 5.41,
      fetchResponse: async (url: string) => (url.includes("geo.api.gouv.fr") && url.includes("lat=")
        ? response([{ nom: "Bouc-Bel-Air" }]) : response([])) });
    expect(await (await h.run(secretHeaders)).json()).toMatchObject({ skipped: "country_mismatch" });
    expect(h.update).toHaveBeenCalledWith({ ...removed, place_status: "country_mismatch" });
  });

  it("pays étranger situé chez lui : point gardé", async () => {
    const h = harness({ city: "Tübingen", country: "DE", postal: "72076", fetchResponse: async (url: string) => {
      if (url.includes("nominatim")) return response([{ lat: "48.52", lon: "9.05" }]);
      return response([]);
    } });
    expect(await (await h.run(secretHeaders)).json()).toMatchObject({ ok: true });
    expect(h.update).toHaveBeenCalledWith({ latitude: 48.52, longitude: 9.05, place_status: null, place_status_at: null });
  });

  it("pays étranger, service des communes injoignable : rien n'est décidé, ancien point gardé", async () => {
    const h = harness({ city: "Bruxelles", country: "BE", postal: "13001", latitude: 50.85, longitude: 4.35,
      fetchResponse: async (url: string) => { if (url.includes("geo.api.gouv.fr")) throw new Error("down"); return response([]); } });
    expect(await (await h.run(secretHeaders)).json()).toMatchObject({ skipped: "no result" });
    expect(h.update).not.toHaveBeenCalled();
  });

  it("pays France, ville étrangère hors des communes du code postal : foreign_city", async () => {
    const h = harness({ city: "Casablanca", country: "FR", postal: "20220", fetchResponse: async (url: string) => {
      if (url.includes("geo.api.gouv.fr") && url.includes("nom=")) return response([]);
      if (url.includes("geo.api.gouv.fr")) return response([{ nom: "L'Île-Rousse" }, { nom: "Algajola" }]);
      if (url.includes("photon")) return response({ features: [{ properties: { name: "Casablanca", countrycode: "MA" }, geometry: { coordinates: [-7.6, 33.6] } }] });
      return response({ features: [{ geometry: { coordinates: [8.9, 42.6] } }] });
    } });
    expect(await (await h.run(secretHeaders)).json()).toMatchObject({ skipped: "foreign_city", found_country: "MA" });
    expect(h.update).toHaveBeenCalledWith({ ...removed, place_status: "foreign_city" });
  });

  it("pays France, ancien nom de commune français : situé comme avant (aucun faux positif)", async () => {
    const h = harness({ city: "Cherbourg", country: "FR", postal: "50100", fetchResponse: async (url: string) => {
      if (url.includes("geo.api.gouv.fr")) return response([{ nom: "Cherbourg-en-Cotentin" }]);
      if (url.includes("photon")) return response({ features: [{ properties: { name: "Cherbourg", countrycode: "FR" } }] });
      return response({ features: [{ geometry: { coordinates: [-1.62, 49.64] } }] });
    } });
    expect(await (await h.run(secretHeaders)).json()).toMatchObject({ ok: true, source: "ban" });
    expect(h.update).toHaveBeenCalledWith({ latitude: 49.64, longitude: -1.62, place_status: null, place_status_at: null });
  });

  it("homonyme étranger d'une commune française (Évian, 74500) : situé comme avant", async () => {
    const h = harness({ city: "Evian", country: "FR", postal: "74500", fetchResponse: async (url: string) => {
      if (url.includes("geo.api.gouv.fr") && url.includes("nom=")) return response([{ nom: "Évian-les-Bains" }]);
      if (url.includes("geo.api.gouv.fr")) return response([{ nom: "Évian-les-Bains" }, { nom: "Publier" }]);
      if (url.includes("photon")) return response({ features: [{ properties: { name: "Evian", countrycode: "CH" } }] });
      return response({ features: [{ geometry: { coordinates: [6.59, 46.4] } }] });
    } });
    expect(await (await h.run(secretHeaders)).json()).toMatchObject({ ok: true });
    expect(h.update).toHaveBeenCalledWith({ latitude: 46.4, longitude: 6.59, place_status: null, place_status_at: null });
  });

  it("service des communes injoignable : aucune décision, situé comme avant", async () => {
    const h = harness({ city: "Bruxelles", country: "FR", postal: "01180", fetchResponse: async (url: string) => {
      if (url.includes("geo.api.gouv.fr")) throw new Error("down");
      return response({ features: [{ geometry: { coordinates: [5.2, 46.1] } }] });
    } });
    expect(await (await h.run(secretHeaders)).json()).toMatchObject({ ok: true });
  });
});
