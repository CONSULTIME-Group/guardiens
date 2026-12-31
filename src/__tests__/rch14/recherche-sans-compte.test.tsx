/** Lot RCH14 : sans compte, six gardiens et un nombre ; rien d'autre ne quitte le serveur. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { readFileSync } from "node:fs";
import { askedPoint, chooseSitters, sitterLine, sittersAround, type SitterRow } from "@/lib/visitorSitters";

vi.mock("@/components/PageMeta", () => ({ default: () => null }));
vi.mock("@/lib/geocode", async (load) => ({ ...(await load<typeof import("@/lib/geocode")>()), geocodeCity: vi.fn(async (c: string) => (c === "Nulle-Part" ? null : { lat: 45.76, lng: 4.83 })) }));
import VisitorSitterSearch from "@/components/search/VisitorSitterSearch";

const LYON = { lat: 45.75, lng: 4.85 };
const BIO = "Je garde des maisons et des animaux depuis dix ans, avec calme, soin et des nouvelles chaque jour.";
const row = (id: string, over: Partial<SitterRow> = {}): SitterRow => ({
  user_id: id, first_name: `Prénom ${id}`, avatar_url: `https://x.test/${id}.webp`, city: "Lyon", bio: BIO, identity_verified: true, latitude_approx: 45.76, longitude_approx: 4.83, ...over,
});
const many = (n: number) => Array.from({ length: n }, (_, i) => row(`g${i}`));

describe("le choix des six", () => {
  it("photo, puis présentation, puis identité vérifiée, puis proximité", () => {
    const rows = [
      row("sans-photo", { avatar_url: null }), row("loin", { latitude_approx: 46.1 }), row("sans-texte", { bio: "Bonjour" }),
      row("non-verifie", { identity_verified: false }), row("complet"),
    ];
    expect(chooseSitters(rows, LYON, "2026-12-31").map((s) => s.id)).toEqual(["complet", "loin", "non-verifie", "sans-texte", "sans-photo"]);
  });
  it("change chaque jour, reste le même toute la journée, six au plus", () => {
    const pick = (day: string) => chooseSitters(many(40), LYON, day).map((s) => s.id);
    expect(pick("2026-12-31")).toHaveLength(6);
    expect(pick("2026-12-31")).toEqual(pick("2026-12-31"));
    expect(pick("2026-12-31")).not.toEqual(pick("2027-01-01"));
  });
  it("une phrase courte, sans salut ni coordonnées", () => {
    expect(sitterLine("Bonjour à tous ! je garde des chats. Et des chiens.")).toBe("Je garde des chats.");
    expect(sitterLine("Écrivez-moi à moi@exemple.fr")).not.toContain("moi@exemple.fr");
    expect(sitterLine(null)).toBeNull();
    expect(chooseSitters([row("a", { city: "LYON" })], LYON, "2026-12-31")[0].city).toBe("Lyon");
  });
  it("30 km comme la recherche d'un membre, 50 km quand six places ne se remplissent pas", () => {
    const at = (id: string, lat: number | null) => row(id, { latitude_approx: lat });
    const far = at("a-45-km", 46.16);
    const few = sittersAround([at("ici", 45.76), far, at("ailleurs", 47), at("sans", null)], LYON, "2026-12-31");
    expect(few).toMatchObject({ total: 2 });
    expect(few.sitters.map((s) => s.id)).toEqual(["ici", "a-45-km"]);
    expect(sittersAround([...many(9), far], LYON, "2026-12-31").total).toBe(9);
  });
  it("le nombre suit le point demandé, le choix ne bouge pas quand on déplace le centre d'un kilomètre", () => {
    const around = (lat: number, lng: number) => sittersAround(many(40), { lat, lng }, "2026-12-31").sitters.map((s) => s.id);
    expect(around(45.76, 4.83)).toEqual(around(45.77, 4.84));
  });
  it("un prénom saisi en minuscules prend sa majuscule", () => {
    const name = (first_name: string) => chooseSitters([row("a", { first_name })], LYON, "2026-12-31")[0].firstName;
    expect(name("jeremie")).toBe("Jeremie");
    expect(name("marie-victoria-frédérique")).toBe("Marie-Victoria-Frédérique");
  });
  it("un point lisible, au centième de degré", () => {
    expect(askedPoint(new URLSearchParams("lat=45.764&lng=4.835"))).toEqual({ lat: 45.76, lng: 4.84 });
    expect(askedPoint(new URLSearchParams())).toBeNull();
    for (const q of ["lat=45", "lat=abc&lng=4", "lat=95&lng=4", "lat=&lng="]) expect(askedPoint(new URLSearchParams(q)), q).toBe("invalid");
  });
});

describe("/api/lecture/proches", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubEnv("VITE_SUPABASE_URL", "https://base.test");
    vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "cle-publique");
    process.env["SUPABASE_SERVICE_ROLE_KEY"] = "cle-de-service";
  });
  afterEach(() => { vi.unstubAllEnvs(); vi.restoreAllMocks(); delete process.env["SUPABASE_SERVICE_ROLE_KEY"]; });
  async function server(rows: SitterRow[], ok = true) {
    const calls: { url: string; pass: string | null; body: string }[] = [];
    const m = await import("@/lib/visitorReads.server");
    m.installServerPass({
      fetch: (async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        if (url.includes("/visitor_gate")) return Response.json([{ pass: "secret" }]);
        calls.push({ url, pass: new Headers(init?.headers).get("x-guardiens-pass"), body: String(init?.body) });
        if (!ok) return new Response("{}", { status: 500 });
        return Response.json(url.includes("country_counts") ? [{ country: "FR", sitters: 1812 }, { country: "CA", sitters: 9 }] : rows);
      }) as typeof fetch,
    });
    const read = (q = "", site = "same-origin") => m.relayVisitorRead(new Request(`https://guardiens.fr/api/lecture/proches${q}`, { headers: { "sec-fetch-site": site } })) as Promise<Response>;
    return { calls, read };
  }
  it("rend un nombre et six profils réduits à ce que la page affiche", async () => {
    const s = await server(many(150));
    const res = await s.read("?lat=45.76&lng=4.83");
    const text = await res.text();
    const data = JSON.parse(text);
    expect(data.total).toBe(150);
    expect(data.sitters).toHaveLength(6);
    expect(Object.keys(data.sitters[0]).sort()).toEqual(["city", "firstName", "id", "line", "photo", "verified"]);
    expect(text).not.toMatch(/latitude|longitude|secret/);
    expect(res.headers.get("x-robots-tag")).toBe("noindex");
    expect(s.calls[0].pass).toBe("secret");
    await s.read("?lat=45.761&lng=4.831");
    expect(s.calls).toHaveLength(1);
  });
  it("sans ville : le nombre de gardiens en France", async () => {
    const s = await server(many(20));
    expect(await (await s.read()).json()).toMatchObject({ total: 1812 });
    expect(s.calls.find((c) => c.url.includes("search_sitter_pool"))?.body).toBe('{"p_country":"FR"}');
  });
  it("refuse un autre site et un lieu illisible, dit une panne sans la garder", async () => {
    const s = await server(many(3), false);
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect((await s.read("", "cross-site")).status).toBe(403);
    expect((await s.read("?lat=x&lng=4")).status).toBe(400);
    expect(s.calls).toHaveLength(0);
    expect((await s.read("?lat=45.76&lng=4.83")).status).toBe(502);
    expect((await s.read("?lat=45.76&lng=4.83")).status).toBe(502);
    expect(s.calls).toHaveLength(2);
  });
});

describe("la page", () => {
  afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
  const open = (path: string, total: number, shown: number) => {
    const fetcher = vi.fn(async (_url: string) => Response.json({ total, sitters: chooseSitters(many(shown), LYON, "2026-12-31") }));
    vi.stubGlobal("fetch", fetcher);
    render(
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
        <MemoryRouter initialEntries={[path]}><VisitorSitterSearch /></MemoryRouter>
      </QueryClientProvider>,
    );
    return fetcher;
  };
  it("Lyon : six profils, un flou sans donnée, l'inscription avec retour à la recherche", async () => {
    const fetcher = open("/recherche-gardiens?ville=Lyon", 150, 6);
    await waitFor(() => expect(screen.getAllByTestId("visitor-sitter")).toHaveLength(6));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Gardiens près de Lyon");
    expect(screen.getByRole("heading", { name: "Encore 144 gardiens à proximité de Lyon" })).toBeInTheDocument();
    expect(screen.getByTestId("visitor-blur").textContent).toBe("");
    expect(screen.getByRole("link", { name: "Créer mon compte gratuitement" })).toHaveAttribute("href", `/inscription?role=owner&redirect=${encodeURIComponent("/recherche-gardiens?ville=Lyon")}`);
    expect(fetcher.mock.calls.map((c) => String(c[0]))).toEqual(["/api/lecture/proches?lat=45.76&lng=4.83"]);
    expect(document.body.textContent).not.toMatch(/\bkm\b/);
  });
  it("petite ville : pas de flou, « Publier ma garde » devant", async () => {
    open("/recherche-gardiens?ville=Aurillac", 1, 1);
    await waitFor(() => expect(screen.getAllByTestId("visitor-sitter")).toHaveLength(1));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Gardiens près d’Aurillac");
    expect(screen.queryByTestId("visitor-blur")).toBeNull();
    expect(screen.getByRole("link", { name: "Publier ma garde" })).toBeInTheDocument();
    expect(screen.queryByText("Créer mon compte gratuitement")).toBeNull();
  });
  it("ville inconnue : le dit, sans lire la base", async () => {
    const fetcher = open("/recherche-gardiens?ville=Nulle-Part", 0, 0);
    expect(await screen.findByText(/Nous ne trouvons pas cette ville/)).toBeInTheDocument();
    expect(fetcher).not.toHaveBeenCalled();
  });
  it("un membre garde la recherche complète", () => {
    expect(readFileSync("src/routes/recherche-gardiens/index.tsx", "utf8")).toContain("<PublicShellRoute><SitterSearch /></PublicShellRoute>");
    expect(readFileSync("src/pages/SitterSearch.tsx", "utf8")).toMatch(/useShellMode\(\) === "app" \? <Suspense[^>]*><SearchOwner \/><\/Suspense> : <VisitorSitterSearch \/>/);
    for (const f of ["SearchOwner", "VisitorSitterSearch"]) expect(readFileSync(`src/components/search/${f}.tsx`, "utf8")).not.toMatch(/<main\b/);
  });
});
