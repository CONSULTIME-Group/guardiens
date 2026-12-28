/** Lot ALP1 : la page /sits/create montée en entier, base simulée. */
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({
  flag: true, hidden: false, admin: false, draft: null as Record<string, unknown> | null, photos: [] as unknown[],
  rpc: [] as Array<[string, unknown]>, writes: [] as Array<Record<string, unknown>>, inserts: 0, slow: 0, gone: false, toast: vi.fn(),
}));
const USER = vi.hoisted(() => ({ id: "11111111-1111-4111-8111-111111111111", role: "owner" }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: USER, refreshProfile: vi.fn(), switchRole: vi.fn(), activeRole: "owner" }) }));
vi.mock("@/lib/analytics", async (o) => ({ ...(await o<object>()), trackEvent: vi.fn() }));
vi.mock("@/hooks/useFeatureFlag", () => ({ useFeatureFlag: (k: string) => ({ enabled: k === "alma_publie" && h.flag, appliesSince: null, loading: false }), getFlag: async () => ({ enabled: false, appliesSince: null }) }));
vi.mock("@/hooks/useAdmin", () => ({ useAdmin: () => ({ isAdmin: h.admin, loading: false }) }));
vi.mock("@/hooks/useAlmaHidden", () => ({ useAlmaHidden: () => ({ hidden: h.hidden, loading: false, setHidden: vi.fn() }) }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: h.toast }), toast: h.toast }));
vi.mock("@/integrations/supabase/client", () => {
  const from = (table: string) => {
    let single = false; let write: Record<string, unknown> | null = null; let op = ""; const eqs: Record<string, unknown> = {};
    const result = () => {
      if (write && h.gone) return { data: single ? null : [], error: null };
      if (table === "sits" && !write && single && h.gone && !eqs.status) return { data: { id: "d1", status: "published" }, error: null };
      if (write) { h.writes.push(write); return { data: single ? { id: "d1", updated_at: "2026-12-25T10:00:00Z" } : [{ id: "d1", updated_at: "2026-12-25T10:00:00Z" }], error: null }; }
      if (table === "profiles") return { data: { profile_completion: 60, city: "Lyon", first_name: "Camille", postal_code: "69005", country: "FR", latitude: 45, longitude: 4, created_at: "2026-10-01T00:00:00Z" }, error: null };
      if (table === "properties") return { data: { id: "p1", type: "apartment", photos: h.photos }, error: null };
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

import { prepDestination, prepText } from "@/lib/visitorPrep";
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
  Object.assign(h, { flag: true, hidden: false, admin: false, draft: null, photos: [], rpc: [], writes: [], inserts: 0, slow: 0, gone: false }); h.toast.mockClear(); localStorage.clear(); sessionStorage.clear();
});
afterEach(() => { vi.useRealTimers(); });
const h1 = async (name: string) => screen.findByRole("heading", { level: 1, name }, { timeout: 8000 });

describe("ALP1 : /sits/create", () => {
  it("annonce neuve : la première question est la date, et le retour choisi est enregistré sur le brouillon", async () => {
    open("");
    await h1("Quand partez-vous\u00a0?");
    fireEvent.click(screen.getByRole("button", { name: "Je ne les connais pas encore" }));
    fireEvent.click(screen.getByRole("button", { name: "C'est entendu" }));
    await waitFor(() => expect(h.rpc.find(([n]) => n === "draft_set_return")?.[1]).toEqual({ p_sit: "d1", p_answer: "dates", p_days: 14 }));
    expect(h.writes[0]).toMatchObject({ status: "draft" });
    await h1("C'est noté, à vendredi 8 janvier");
  });
  it("lot ALM11 : ce qu'Alma a préparé avant l'inscription devient l'annonce", async () => {
    const answers = { what: ["jardin", "chien"], when: "hiver", city: "Annecy" };
    open(prepDestination("maison", answers).split("?")[1]);
    await h1("Quand partez-vous\u00a0?");
    fireEvent.click(screen.getByRole("button", { name: "Je ne les connais pas encore" }));
    fireEvent.click(screen.getByRole("button", { name: "C'est entendu" }));
    await waitFor(() => expect(h.writes[0]).toMatchObject({ status: "draft", title: prepText("maison", answers).title }));
    expect(h.writes[0].title).toBe("Une maison à garder à Annecy");
    expect(`${h.writes[0].absence_reason} ${h.writes[0].sitter_expectations}`).toBe(prepText("maison", answers).text);
  });
  it("lien de l'email : le brouillon s'ouvre sur ce qui manque, dates passées comprises, sans message en double", async () => {
    h.draft = draft({ start_date: "2026-12-19", end_date: "2027-01-03" });
    open("resume=d1&focus=date-past");
    await h1("Partez-vous une autre fois\u00a0?");
    expect(h.toast).not.toHaveBeenCalled();
  });
  it("il ne manque que la photo : elle la demande", async () => {
    h.draft = draft({ start_date: "2027-02-13", end_date: "2027-02-21" });
    open("draftId=d1");
    await h1("Et une photo de chez vous\u00a0?");
  });
  it("annonce prête, fermée avant publication : elle rouvre sur la relecture, bouton Publier en vue", async () => {
    h.photos = ["https://x/p.jpg"];
    h.draft = draft({ start_date: "2027-02-13", end_date: "2027-02-21" });
    open("resume=d1");
    await h1("Relisez, puis publiez");
    expect(screen.getByRole("button", { name: "Publier mon annonce" })).toBeEnabled();
  });
  it("lot PUB4 : la photo se change depuis la relecture, « Garder cette photo » et « Retour » y ramènent", async () => {
    h.photos = ["https://x/p.jpg"];
    h.draft = draft({ start_date: "2027-02-13", end_date: "2027-02-21" });
    open("resume=d1");
    await h1("Relisez, puis publiez");
    fireEvent.click(screen.getByRole("button", { name: "Changer la photo" }));
    await h1("Une autre photo\u00a0?");
    fireEvent.click(screen.getByRole("button", { name: "Garder cette photo" }));
    await h1("Relisez, puis publiez");
    fireEvent.click(screen.getByRole("button", { name: "Changer la photo" }));
    await h1("Une autre photo\u00a0?");
    fireEvent.click(screen.getByRole("button", { name: "Retour" }));
    await h1("Relisez, puis publiez");
  });
  it("réseau lent : l'enregistrement automatique et la réponse n'ouvrent qu'une annonce", async () => {
    h.slow = 2500;
    open("");
    await h1("Quand partez-vous\u00a0?");
    await new Promise((r) => setTimeout(r, 400));
    fireEvent.click(screen.getByRole("button", { name: "mercredi 30 décembre 2026" })); // l'enregistrement automatique part 1,5 s plus tard
    fireEvent.click(screen.getByRole("button", { name: "Je ne les connais pas encore" }));
    fireEvent.click(screen.getByRole("button", { name: "C'est entendu" }));
    await h1("C'est noté, à vendredi 8 janvier");
    await new Promise((r) => setTimeout(r, 500));
    expect(h.inserts).toBe(1);
  }, 15000);
  it("annonce publiée depuis un autre appareil : elle le dit, au lieu d'annoncer un enregistrement", async () => {
    h.draft = draft();
    open("resume=d1");
    await h1("Quand partez-vous\u00a0?");
    h.gone = true;
    fireEvent.click(screen.getByRole("button", { name: "Je ne les connais pas encore" }));
    fireEvent.click(screen.getByRole("button", { name: "C'est entendu" }));
    await waitFor(() => expect(h.toast).toHaveBeenCalledWith(expect.objectContaining({ title: "Bonne nouvelle, votre annonce est déjà en ligne." })));
    expect(h.rpc.some(([n]) => n === "draft_set_return")).toBe(false);
  });
  it("formulaire détaillé : brouillon à trous, ou choix du membre", async () => {
    h.photos = ["https://x/p.jpg"];
    for (const [d, qs] of [
      [draft({ absence_reason: "", sitter_expectations: "", specific_expectations: "" }), "resume=d1"],
      [draft(), "resume=d1&express=0"],
      [draft({ start_date: "2027-02-13", end_date: "2027-02-21" }), "resume=d1&express=0"],
    ] as const) {
      h.draft = d;
      const { unmount } = open(qs);
      await waitFor(() => expect(screen.queryByText("Chargement...")).toBeNull(), { timeout: 8000 });
      expect(screen.queryByTestId("alma-publish")).toBeNull();
      unmount();
    }
  });
  it("drapeau éteint ou Alma masquée : l'écran d'avant ; l'équipe l'essaie avec ?alma=1", async () => {
    h.flag = false;
    const a = open("");
    await screen.findByTestId("sit-express", {}, { timeout: 8000 });
    a.unmount();
    h.flag = true; h.hidden = true;
    const b = open("");
    await screen.findByTestId("sit-express", {}, { timeout: 8000 });
    b.unmount();
    h.flag = false; h.admin = true;
    open("alma=1");
    await h1("Quand partez-vous\u00a0?");
  });
});
