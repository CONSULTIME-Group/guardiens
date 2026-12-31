/** Lot DEP1 (29/12/2026) : la page département parle d'abord au propriétaire. */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "@/i18n";

const db = vi.hoisted(() => ({ page: {} as Record<string, unknown>, sitters: [] as unknown[], near: [] as unknown[], sits: [] as unknown[], cities: [] as unknown[] }));
const track = vi.hoisted(() => vi.fn());

vi.mock("@/lib/analytics", async (o) => ({ ...(await o<typeof import("@/lib/analytics")>()), trackEvent: track }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: null }) }));
vi.mock("@/hooks/useContentStats", () => ({ useContentStats: () => ({ values: {}, isLoading: false }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    channel: () => { const c: any = { on: () => c, subscribe: () => c }; return c; },
    removeChannel: () => Promise.resolve(),
    rpc: () => Promise.resolve({ data: [], error: null }),
    from: (table: string) => {
      const calls: [string, any[]][] = [];
      const result = (single: boolean) => {
        const inCodes = calls.find(([k, a]) => k === "in" && a[0] === "departement_code");
        if (table === "seo_department_pages") return { data: single ? db.page : [], error: null };
        if (table === "departements") return { data: { code: "24" }, error: null };
        if (table === "seo_city_pages") return { data: db.cities, error: null };
        if (table === "public_profiles" && inCodes) return { data: db.near, count: calls.some(([k, a]) => k === "eq" && a[0] === "available_for_help") ? 55 : 66, error: null };
        if (table === "public_profiles" && calls.some(([k, a]) => k === "eq" && a[0] === "departement_code")) return { data: db.sitters, count: db.sitters.length, error: null };
        if (table === "public_sitter_profiles") return { data: [{ user_id: "s1", animal_types: ["Chats", "NAC", "Chiens"] }, { user_id: "n1", animal_types: ["Tous"] }, { user_id: "n2", animal_types: ["Chevaux"] }], error: null };
        if (table === "public_open_sits") return { data: db.sits, error: null };
        return single ? { data: null, error: null } : { data: [], count: 0, error: null };
      };
      const b: any = new Proxy({}, {
        get: (_t, k: string) => {
          if (k === "then") return (ok: any, ko: any) => Promise.resolve(result(false)).then(ok, ko);
          if (k === "maybeSingle" || k === "single") return () => Promise.resolve(result(true));
          return (...a: any[]) => { calls.push([k, a]); return b; };
        },
      });
      return b;
    },
  },
}));

import DepartmentPage from "@/pages/DepartmentPage";
import { isOverseasCode, departmentOwnerIntro, departmentSittersLine, departmentWayTexts, sitterName, templateMainCity } from "@/lib/departmentOwnerPage";
import { animalsLabel, pickDepartmentSitters } from "@/lib/departmentSitterPick";
import { pickDepartmentSits } from "@/components/seo/DepartmentOpenSits";
import { PUBLISH_PROOF } from "@/data/publishProof";
import { readPublishVia } from "@/lib/formPrefill";

const INTRO = "Trouver un gardien pour son chien ou chat en Dordogne, chez vous, se fait via Guardiens. Guardiens couvre Périgueux et plusieurs villes du département, avec des gardiens dont les avis sont publics.";
const sit = (id: string, code: string, photo: string | null = null) => ({ id, slug: id, title: `Garde ${id}`, city: "Brive", country: "FR", departement_code: code, start_date: "2027-08-01", end_date: "2027-08-31", user_id: id, cover_photo_url: photo });

const renderPage = () => render(
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    <MemoryRouter initialEntries={["/departement/dordogne"]}>
      <Routes><Route path="/departement/:slug" element={<DepartmentPage />} /></Routes>
    </MemoryRouter>
  </QueryClientProvider>,
);

beforeEach(() => {
  track.mockClear();
  db.page = { slug: "dordogne", department: "Dordogne", h1_title: "Garde d'animaux et house sitting en Dordogne", intro_text: INTRO, noindex: false };
  db.sitters = [{ id: "s2", first_name: "tatiana", city: "SARLANDE", departement_code: "24", avatar_url: null }, { id: "s1", first_name: "estelle", city: "Bergerac", departement_code: "24", avatar_url: "https://x/e.jpg" }];
  db.near = [{ id: "n1", first_name: "Nadia", departement_code: "17", avatar_url: "https://x/n.jpg", identity_verified: true }, { id: "n2", first_name: "Thomas", departement_code: "87", avatar_url: "https://x/t.jpg" }];
  db.sits = [sit("correze", "19"), sit("var", "83")];
  db.cities = [];
});

describe("page rendue", () => {
  it("titre, compte et deux boutons vers la publication", async () => {
    renderPage();
    expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent("Garde de maison et d'animaux en Dordogne");
    await waitFor(() => expect(screen.getByTestId("department-proof")).toHaveTextContent("68 gardiens inscrits en Dordogne et dans les départements voisins"));
    const buttons = screen.getAllByRole("link", { name: "Faire garder ma maison" });
    expect(buttons).toHaveLength(2);
    for (const b of buttons) expect(b.getAttribute("href")).toBe(`/inscription?role=owner&redirect=${encodeURIComponent("/sits/create?via=departement")}`);
    buttons[0].click();
    expect(track).toHaveBeenCalledWith("owner_publish_bar_clicked", { source: "department_page", metadata: { department: "dordogne", place: "hero" } });
    expect(screen.getByText(/à Périgueux comme dans les autres communes/)).toBeInTheDocument();
  });
  it("aucun compteur à zéro, aucune inscription sans rôle", async () => {
    renderPage();
    await screen.findByRole("heading", { level: 1 });
    expect(document.body.textContent).not.toMatch(/0 ville|0 guide|ville couverte/);
    expect(document.querySelector('a[href="/inscription"]')).toBeNull();
    expect(screen.queryByTestId("department-places")).toBeNull();
  });
  it("lot DEP5 : des personnes, sans leur commune, voisins compris", async () => {
    renderPage();
    const block = await screen.findByTestId("department-sitters");
    const estelle = await within(block).findByRole("link", { name: /Estelle/ });
    expect(estelle).toHaveAttribute("href", "/gardiens/s1");
    expect(estelle).toHaveTextContent("EstelleChiens, chatsDordogne");
    // Lot DEP6 : aucune photo de membre sur les pages département.
    expect(block.querySelector("img")).toBeNull();
    expect(within(block).getByRole("link", { name: /Nadia/ })).toHaveTextContent("NadiaTous les animauxCharente-Maritime, identité vérifiée");
    expect(block).toHaveTextContent("Qui peut venir garder chez vous en Dordogne ?");
    expect(block).toHaveTextContent("Il peut habiter en Dordogne ou dans un département voisin.");
    // Trois profils complets : le prénom seul et la commune restent hors de la section.
    expect(block.textContent).not.toMatch(/Tatiana|Bergerac|Sarlande/i);
    expect(within(block).getByRole("link", { name: "Voir tous les gardiens autour de Périgueux" })).toHaveAttribute("href", "/recherche-gardiens?ville=P%C3%A9rigueux");
  });
  it("gardes du département et des limitrophes seulement", async () => {
    renderPage();
    const block = await screen.findByTestId("department-sits");
    expect(within(block).getByText("Garde correze")).toBeInTheDocument();
    expect(within(block).queryByText("Garde var")).toBeNull();
    // DEP8 : la seule garde est en Corrèze, le titre ne cite plus la Dordogne.
    expect(block).toHaveTextContent("Des maisons à garder tout près");
    expect(block.textContent).not.toMatch(/\b(1|31) août/);
  });
  it("les réponses des questions sont dans la page, ouvertes ou non", async () => {
    renderPage();
    expect((await screen.findByTestId("department-faq")).textContent).toContain("Indiquez votre commune");
  });
  it("les villes couvertes gardent leur lien, avec la bonne préposition", async () => {
    db.cities = [{ id: "c", city: "Le Bugue", slug: "le-bugue" }];
    renderPage();
    expect(await screen.findByRole("link", { name: "Home sitting au Bugue" })).toHaveAttribute("href", "/house-sitting/le-bugue");
  });
  it("un texte propre au territoire est gardé", async () => {
    db.page = { slug: "guyane", department: "Guyane", h1_title: "House-sitting à Cayenne et en Guyane", intro_text: "La Guyane compte vingt-deux communes." };
    renderPage();
    expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent("House-sitting à Cayenne et en Guyane");
    expect(screen.getByText("La Guyane compte vingt-deux communes.")).toBeInTheDocument();
    expect(screen.queryByTestId("department-territory")).toBeNull();
  });
  it("lot DEP3 : deux phrases en haut, la suite plus bas, sans le village de Provence", async () => {
    db.page = { slug: "guyane", department: "Guyane", h1_title: "House-sitting à Cayenne et en Guyane", intro_text: "Phrase une : avec 279 000 habitants. Au fenua, phrase deux. Les vols font escale. Le veri existe." };
    renderPage();
    const hero = await screen.findByTestId("department-hero");
    expect(hero).toHaveTextContent("Phrase une : avec 279 000 habitants. Au fenua, phrase deux.");
    expect(hero).not.toHaveTextContent("Les vols");
    expect(hero.querySelector('img[src*="village-frise"]')).toBeNull();
    expect(screen.getByTestId("department-territory")).toHaveTextContent("Avant une garde en GuyaneLes vols font escale. Le veri existe.");
  });
  it("lot SEO-OM : titre local, texte du territoire gardé, vétérinaires à appeler", async () => {
    db.page = { slug: "polynesie-francaise", department: "Polynésie française", h1_title: "House-sitting à Tahiti et en Polynésie française", intro_text: "Phrase une. Phrase deux. Les vols font escale." };
    renderPage();
    expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent("Gardiennage de maison en Polynésie française : faire garder son fare et ses animaux");
    expect(screen.getByTestId("department-territory")).toHaveTextContent("Phrase une. Phrase deux. Les vols font escale.");
    expect(screen.getByRole("link", { name: "89 36 51 58" })).toHaveAttribute("href", "tel:+68989365158");
  });
  it("lot DEP4 : outre-mer sans le village de Provence", async () => {
    db.page = { ...db.page, slug: "guadeloupe", department: "Guadeloupe", h1_title: "Garde d'animaux et house sitting en Guadeloupe" };
    renderPage();
    expect((await screen.findByTestId("department-hero")).querySelector('img[src*="village-frise"]')).toBeNull();
    for (const c of ["971", "972", "973", "974", "976"]) expect(isOverseasCode(c), c).toBe(true);
    for (const c of ["2A", "97", "75", null]) expect(isOverseasCode(c), String(c)).toBe(false);
  });
  it("lot DEP3 : une page au texte modèle garde son aquarelle", async () => {
    renderPage();
    expect((await screen.findByTestId("department-hero")).querySelector('img[src*="village-frise"]')).not.toBeNull();
    expect(screen.queryByTestId("department-territory")).toBeNull();
  });
});

describe("règles", () => {
  it("ville principale lue dans les deux modèles de texte", () => {
    expect(templateMainCity(INTRO)).toBe("Périgueux");
    expect(templateMainCity("Guardiens couvre plusieurs villes du département, dont Le Puy-en-Velay et Yssingeaux.")).toBe("Le Puy-en-Velay");
    expect(templateMainCity("Texte libre.")).toBeNull();
    expect(departmentOwnerIntro("Le Mans", "Sarthe")).toContain("au Mans comme");
    expect(departmentOwnerIntro("Paris", "Paris")).toContain("pendant votre absence. Vos");
  });
  it("phrase de compte : singulier, voisins seuls, silence à zéro", () => {
    expect(departmentSittersLine("en Lozère", 1, 0)).toBe("1 gardien inscrit en Lozère");
    expect(departmentSittersLine("en Lozère", 0, 9)).toBe("9 gardiens inscrits dans les départements voisins");
    expect(departmentSittersLine("en Guyane", 0, null)).toBeNull();
    // Lot DEP7 : jusqu'à cinq, les voisins se comptent avec le département.
    expect(departmentSittersLine("dans l'Indre", 1, 27)).toBe("28 gardiens inscrits dans l'Indre et dans les départements voisins");
    expect(departmentSittersLine("en Dordogne", 7, 66)).toBe("7 gardiens inscrits en Dordogne, 66 dans les départements voisins");
  });
  it("un petit nombre n'est pas affiché", () => {
    const t = departmentWayTexts("en Lozère", true, 2, null);
    expect(`${t.garder}${t.aide}`).not.toMatch(/\d/);
  });
  it("lot DEP5 : prénoms écrits proprement", () => {
    expect(["HELENE", "tatiana", "Marie-victoria-frédérique", "Jean Claude", "JB", "élodie", null].map(sitterName))
      .toEqual(["Helene", "Tatiana", "Marie-Victoria-Frédérique", "Jean Claude", "JB", "Élodie", "Gardien inscrit"]);
  });
  it("lot DEP5 : département d'abord, puis limitrophes, six au plus", () => {
    const g = (id: string, first_name: string | null = "A") => ({ id, first_name, departement_code: "24", identity_verified: false });
    const many = (p: string, n: number) => Array.from({ length: n }, (_, i) => g(`${p}${i}`));
    const all = (rows: { id: string }[]) => new Map(rows.map((r) => [r.id, "Chats"]));
    const ids = (r: { id: string }[]) => r.map((x) => x.id);
    const own = many("o", 2), near = many("n", 5);
    expect(ids(pickDepartmentSitters(own, near, all([...own, ...near]), 3))).toEqual(["o0", "o1", "n0", "n1", "n2", "n3"]);
    // Sans animaux déclarés, le profil est laissé de côté ; lecture en panne, le prénom suffit.
    expect(ids(pickDepartmentSitters(own, near, all(near), 0))).toEqual(["n0", "n1", "n2", "n3", "n4"]);
    expect(pickDepartmentSitters(own, near, null, 0)).toHaveLength(6);
    // Peu de profils complets : ceux du département complètent jusqu'à trois.
    expect(ids(pickDepartmentSitters([g("a"), g("b"), g("c", null), g("d")], [], all([g("a")]), 0))).toEqual(["a", "b", "c"]);
    // Département fourni : d'autres personnes chaque semaine, sans doublon.
    const big = many("b", 60), w = (t: number) => ids(pickDepartmentSitters(big, [], all(big), t));
    expect(w(0)).not.toEqual(w(1));
    expect(new Set([0, 1, 2, 3].flatMap(w)).size).toBe(24);
    // Une identité vérifiée passe devant, quelle que soit la semaine.
    const mixed = [...many("x", 20), { ...g("v"), identity_verified: true }];
    for (const t of [0, 1, 2]) expect(ids(pickDepartmentSitters(mixed, [], all(mixed), t))[0]).toBe("v");
    expect(animalsLabel(["NAC"])).toBe("");
  });
  it("gardes : le département d'abord, puis les illustrées", () => {
    const picked = pickDepartmentSits([sit("a", "19"), sit("b", "19", "p.jpg"), sit("c", "24")] as never, "24", ["19"]);
    expect(picked.map((s) => s.id)).toEqual(["c", "b", "a"]);
    expect(pickDepartmentSits([sit("c", "24")] as never, null, [])).toEqual([]);
    // Lot DEP7 : une annonce commencée reste sur la page, après les autres.
    const at = (id: string, start_date: string | null) => ({ ...sit(id, "24"), start_date });
    expect(pickDepartmentSits([at("passee", "2026-12-20"), at("jour", "2026-12-31"), at("libre", null)] as never, "24", [], "2026-12-31").map((s) => s.id)).toEqual(["jour", "libre", "passee"]);
  });
  it("origine mesurée et preuve cohérente", () => {
    expect(readPublishVia(new URLSearchParams("via=departement"))).toBe("departement");
    expect(PUBLISH_PROOF).not.toHaveProperty("published");
    expect(PUBLISH_PROOF.withinOneDay * 2).toBeGreaterThanOrEqual(PUBLISH_PROOF.measured);
  });
});
