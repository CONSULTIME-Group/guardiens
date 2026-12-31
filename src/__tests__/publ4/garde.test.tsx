/** Lot PUBL4 : la garde montée en entier dans /sits/create, base simulée. */
import { COVER_DRAWING_URL } from "@/lib/cover";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({
  flag: true, hidden: false, admin: false, draft: null as Record<string, unknown> | null, photos: [] as unknown[],
  rpc: [] as Array<[string, unknown]>, writes: [] as Array<Record<string, unknown>>, inserts: 0, slow: 0, gone: false, toast: vi.fn(), home: true, pets: [] as Array<Record<string, unknown>>, petWrites: [] as unknown[], city: "Lyon" as string | null,
}));
const USER = vi.hoisted(() => ({ id: "11111111-1111-4111-8111-111111111111", role: "owner" }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: USER, refreshProfile: vi.fn(), switchRole: vi.fn(), activeRole: "owner" }) }));
vi.mock("@/lib/analytics", async (o) => ({ ...(await o<object>()), trackEvent: vi.fn() }));
vi.mock("@/hooks/useFeatureFlag", () => ({ useFeatureFlag: (k: string) => ({ enabled: (k === "garde_mot" && h.flag) || k === "alma_publie", appliesSince: null, loading: false }), getFlag: async () => ({ enabled: false, appliesSince: null }) }));
vi.mock("@/hooks/useAdmin", () => ({ useAdmin: () => ({ isAdmin: h.admin, loading: false }) }));
vi.mock("@/hooks/useAlmaHidden", () => ({ useAlmaHidden: () => ({ hidden: h.hidden, loading: false, setHidden: vi.fn() }) }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: h.toast }), toast: h.toast }));
vi.mock("@/integrations/supabase/client", () => {
  const from = (table: string) => {
    let single = false; let write: Record<string, unknown> | null = null; let op = ""; const eqs: Record<string, unknown> = {};
    const result = () => {
      if (write && h.gone) return { data: single ? null : [], error: null };
      if (table === "sits" && !write && single && h.gone && !eqs.status) return { data: { id: "d1", status: "published" }, error: null };
      if (table === "properties" && write) { h.home = true; h.petWrites.push(write); return { data: { id: "p1", environment: null, ...write }, error: null }; }
      if (table === "pets") {
        if (!write) return { data: h.pets, error: null };
        h.petWrites.push(write);
        return { data: Array.isArray(write) ? write.map((x, i) => ({ id: `n${i}`, character: "", medication: null, ...x })) : [{ id: "a1" }], error: null };
      }
      if (write) { h.writes.push(write); return { data: single ? { id: "d1", updated_at: "2026-12-25T10:00:00Z" } : [{ id: "d1", updated_at: "2026-12-25T10:00:00Z" }], error: null }; }
      if (table === "profiles") return { data: { profile_completion: 60, city: h.city, first_name: "Camille", postal_code: "69005", country: "FR", latitude: 45, longitude: 4, created_at: "2026-10-01T00:00:00Z" }, error: null };
      if (table === "properties") return { data: h.home ? { id: "p1", type: "house", photos: h.photos } : null, error: null };
      if (table === "sits") return { data: single && (eqs.status === "draft" || eqs.id) ? h.draft : [], error: null };
      return { data: single ? null : [], error: null };
    };
    const c: Record<string, unknown> = {};
    for (const m of ["select", "in", "is", "not", "gte", "lte", "order", "limit", "or", "neq"]) c[m] = () => c;
    c.eq = (k: string, v: unknown) => { eqs[k] = v; return c; };
    for (const m of ["insert", "update", "upsert"]) c[m] = (v: Record<string, unknown>) => { write = v; op = m; if (m === "insert" && table === "sits") h.inserts += 1; return c; };
    c.single = c.maybeSingle = () => { single = true; return c; };
    c.then = (ok: (v: unknown) => unknown) => new Promise((r) => setTimeout(r, op === "insert" ? h.slow : 0)).then(result).then(ok);
    return c;
  };
  return { supabase: {
    from, functions: { invoke: async () => ({ data: null, error: null }) },
    rpc: (n: string, a: unknown) => { h.rpc.push([n, a]); return Promise.resolve({ data: n === "draft_set_return" ? { state: "saved", emails: true, return_on: "2027-01-08" } : null, error: null }); },
    auth: { getSession: async () => ({ data: { session: null } }) },
    channel: () => ({ on: () => ({ subscribe: () => ({}) }) }), removeChannel: vi.fn(),
  } };
});

import { composeCharacter, followFacts, gardePlan, gardeTexts, HANDOFF_PATH, readCharacter, readHandoff } from "@/lib/gardeStory";
import CreateSit from "@/pages/CreateSit";

const open = (qs: string) => render(
  <QueryClientProvider client={new QueryClient()}><MemoryRouter initialEntries={[`/sits/create?${qs}`]}><CreateSit /></MemoryRouter></QueryClientProvider>,
);
const draft = (o: Record<string, unknown> = {}) => ({
  id: "d1", user_id: USER.id, status: "draft", title: "Garde de la maison, à Lyon", start_date: null, end_date: null, absence_reason: "Nous partons quelques jours.",
  sitter_expectations: "Nous cherchons une personne attentive.", specific_expectations: "x", cover_photo_url: null, open_to: [], environments: [], created_at: "2026-12-20T00:00:00Z", updated_at: "2026-12-20T00:00:00Z", ...o,
});
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-25T17:00:00+01:00"));
  Object.assign(h, { flag: true, hidden: false, admin: false, draft: null, photos: [], rpc: [], writes: [], inserts: 0, slow: 0, gone: false, home: true, pets: [], petWrites: [], city: "Lyon" }); h.toast.mockClear(); localStorage.clear(); sessionStorage.clear();
});
afterEach(() => { vi.useRealTimers(); });
const press = (name: string | RegExp) => fireEvent.click(screen.getAllByRole("button", { name })[0]);
const h1 = async (name: string) => screen.findByRole("heading", { level: 1, name }, { timeout: 8000 });

describe("PUBL4 : les textes et le chemin", () => {
  const cat = { id: "a", name: "moka", species: "cat" };
  const hens = { id: "b", name: "Les poules", species: "farm_animal" };
  it("le mot ne dit que ce qui est déclaré, et reste publiable", () => {
    for (const pets of [[], [cat], [cat, hens], [cat, { ...cat, name: "Prune" }, { id: "c", name: "Rex", species: "dog" }], [{ id: "d", name: "Kiwi", species: "rodent" }]]) for (const housing of ["house", "apartment", "other", null]) {
      const t = gardeTexts({ housing, city: "Le Mans", pets });
      expect(t.title).toMatch(/ au Mans$/);
      expect(t.title.length).toBeLessThanOrEqual(120);
      expect(t.absenceReason.length).toBeGreaterThanOrEqual(15);
      expect(t.sitterExpectations.length).toBeGreaterThanOrEqual(15);
    }
    expect(gardeTexts({ housing: "house", city: "Annecy", pets: [cat] }).title).toBe("Garde de maison et d'un chat à Annecy");
    expect(gardeTexts({ housing: "apartment", city: "Annecy", pets: [cat, hens] }).title).toBe("Garde d'appartement et d'un chat et de poules à Annecy");
    expect(gardeTexts({ housing: "house", city: "Annecy", pets: [cat, hens] }).absenceReason).toBe("Nous nous absentons. Moka et les poules restent à la maison, et un peu de compagnie leur ferait plaisir.");
    expect(gardeTexts({ housing: "house", city: "Annecy", pets: [hens] }).title).toBe("Garde de maison et de poules à Annecy");
  });
  it("un mot du membre ne bouge plus, une proposition suit les réponses", () => {
    const a = gardeTexts({ housing: "house", city: "Lyon", pets: [] });
    const b = gardeTexts({ housing: "house", city: "Lyon", pets: [cat] });
    expect(followFacts({ ...a, absenceReason: "On part voir la mer." }, a, b)).toEqual({ ...b, absenceReason: "On part voir la mer." });
  });
  it("le portrait se relit tel qu'il a été écrit", () => {
    const v = { picked: ["Dort sur le lit, autant le dire"], own: "Boit au robinet !" };
    expect(readCharacter(composeCharacter(v), cat)).toEqual(v);
    expect(readCharacter("Câlin et joueur", cat)).toEqual({ picked: [], own: "Câlin et joueur" });
  });
  it("ce que le profil sait ne se redemande pas", () => {
    const blocking = [{ id: "dates" }, { id: "photo" }] as never;
    expect(gardePlan({ resumed: false, blocking, homeKnown: false, pets: [] })).toEqual(["facon", "dates", "foyer", "portrait", "photo", "relire"]);
    expect(gardePlan({ resumed: false, blocking: [{ id: "dates" }] as never, homeKnown: true, pets: [{ ...cat, character: "Doux" }] })).toEqual(["facon", "dates", "relire"]);
    expect(gardePlan({ resumed: true, blocking: [{ id: "photo" }] as never, homeKnown: true, pets: [] })).toEqual(["photo", "relire"]);
  });
});

describe("PUBL4 : /sits/create", () => {
  it("éteint : l'écran d'avant", async () => { h.flag = false; open(""); await h1("Quand partez-vous\u00a0?"); });
  it("sans logement : tout se demande au fil des questions, puis l'annonce est relue", async () => {
    h.home = false;
    open("debut=2027-02-13&fin=2027-02-21");
    await h1("Vous partez. Et la maison\u00a0?");
    press("Continuer");
    if (screen.queryByRole("heading", { level: 1, name: "Vous partez quand\u00a0?" })) press("Continuer");
    await h1("Qui reste à la maison\u00a0?");
    press("Ajouter : Chat");
    expect(screen.getByTestId("garde-missing").textContent).toBe("Il manque : un prénom, votre logement");
    fireEvent.change(screen.getByLabelText("Le chat s'appelle"), { target: { value: "moka" } });
    press("Maison");
    press("Continuer");
    await h1("Moka, en vrai");
    expect(h.petWrites).toEqual([expect.objectContaining({ type: "house" }), [{ species: "cat", name: "Moka", property_id: "p1" }]]);
    press("Dort sur le lit, autant le dire");
    press("Je le dirai plus tard");
    await h1("Votre endroit préféré");
    press("Je l'ajoute plus tard");
    await h1("Tout est prêt, il manque une photo");
    expect(screen.queryByRole("button", { name: "Publier" })).toBeNull();
    expect((screen.getAllByLabelText("Titre")[0] as HTMLTextAreaElement).value).toBe("Garde de maison et d'un chat à Lyon");
    press("Garder mon brouillon");
    press("C'est entendu");
    await waitFor(() => expect(h.rpc.find(([n]) => n === "draft_set_return")?.[1]).toMatchObject({ p_sit: "d1", p_answer: "photo" }));
  });
  it("profil rempli : la façon, les dates, la relecture, et l'annonce part", async () => {
    h.photos = ["https://x.test/a.jpg"];
    h.pets = [{ id: "a1", name: "Moka", species: "cat", character: "Doux." }];
    open("");
    await h1("Vous partez. Et Moka\u00a0?");
    press("Continuer");
    await h1("Vous partez quand\u00a0?");
    press("Vacances d'hiver");
    press("Continuer");
    await h1("Le mot que vous laissez sur la table");
    fireEvent.change(screen.getAllByLabelText("Votre départ")[0], { target: { value: "Nous partons voir la mer, Moka préfère son fauteuil." } });
    press("Publier");
    await waitFor(() => expect(h.writes.some((w) => w.status === "published")).toBe(true), { timeout: 5000 });
    expect(h.writes.find((w) => w.status === "published")).toMatchObject({ start_date: "2027-02-13", end_date: "2027-02-28", title: "Garde de maison et d'un chat à Lyon", absence_reason: "Nous partons voir la mer, Moka préfère son fauteuil." });
  });
  it("brouillon repris : il ne pose que la question ouverte, et garde le texte", async () => {
    h.draft = draft({ start_date: "2027-02-13", end_date: "2027-02-21" });
    open("resume=d1&focus=photo");
    await h1("Votre endroit préféré");
    press("Je l'ajoute plus tard");
    await h1("Tout est prêt, il manque une photo");
    expect((screen.getAllByLabelText("Titre")[0] as HTMLTextAreaElement).value).toBe("Garde de la maison, à Lyon");
  });
  it("sans photo : un dessin en attendant, et l'annonce part", async () => {
    h.draft = draft({ start_date: "2027-02-13", end_date: "2027-02-21" });
    open("resume=d1&focus=photo");
    await h1("Votre endroit préféré");
    press("Continuer avec un dessin en attendant");
    await h1("Le mot que vous laissez sur la table");
    expect(screen.getAllByAltText("Un dessin, en attendant votre photo").length).toBeGreaterThan(0);
    press("La photo");
    await h1("Votre endroit préféré");
    expect(screen.getByTestId("garde-drawing")).toBeTruthy();
    expect(screen.queryByLabelText("Ce qu'on y fait")).toBeNull();
    press("Continuer");
    await h1("Le mot que vous laissez sur la table");
    press("Publier");
    await waitFor(() => expect(h.writes.some((w) => w.status === "published")).toBe(true), { timeout: 5000 });
    expect(h.writes.find((w) => w.status === "published")).toMatchObject({ cover_photo_url: COVER_DRAWING_URL });
  });
  it("un passage plutôt qu'une garde : les réponses suivent, sans brouillon ni nom dans l'adresse", async () => {
    h.pets = [{ id: "a1", name: "Moka", species: "cat", character: "Doux." }];
    open("");
    await h1("Vous partez. Et Moka\u00a0?");
    press(/Reçoit de la visite/);
    press("Continuer");
    expect(HANDOFF_PATH).not.toMatch(/moka/i);
    expect(readHandoff(new URLSearchParams("depuis=absence"))).toMatchObject({ mode: "visits", animal: true, title: "Passer voir Moka pendant notre absence" });
    expect(readHandoff(new URLSearchParams(""))).toBeNull();
    expect(h.inserts).toBe(0);
  });
});
