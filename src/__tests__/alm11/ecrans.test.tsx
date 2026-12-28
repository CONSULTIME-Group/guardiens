/** Lot ALM11 : /commencer, puis ce que l'arrivée fait d'une préparation. */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@/i18n";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { prepDestination } from "@/lib/visitorPrep";

const st = vi.hoisted(() => ({ flag: true, auth: false, events: [] as Array<[string, any]>, role: "both" }));
vi.mock("@/hooks/useFeatureFlag", () => ({ useFeatureFlag: () => ({ enabled: st.flag, loading: false, appliesSince: null }) }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ isAuthenticated: st.auth, user: { id: "u1", role: st.role, firstName: "Claire" }, refreshProfile: vi.fn() }) }));
vi.mock("@/lib/analytics", () => ({ trackEvent: (t: string, o?: any) => { st.events.push([t, o?.metadata]); return Promise.resolve(); }, trackEventWithUserId: vi.fn() }));
vi.mock("@/components/PageMeta", () => ({ default: () => null }));
vi.mock("@/lib/myProfile", async (o) => ({ ...(await o<any>()), patchMyProfileCache: vi.fn(), invalidateMyOnboardingStatus: () => Promise.resolve(), fetchMyProfile: () => Promise.resolve({ data: { first_name: "Claire", city: "Annecy", postal_code: "74000", country: "FR" }, error: null }), fetchMyOwnerProfile: () => Promise.resolve({ data: null, error: null }) }));
vi.mock("@/integrations/supabase/client", () => {
  const ok = Promise.resolve({ data: null, error: null, count: 0 });
  const q: any = new Proxy({}, { get: (_t, k) => (k === "then" ? ok.then.bind(ok) : () => q) });
  return { supabase: { from: () => q, rpc: () => ok, auth: { getUser: () => Promise.resolve({ data: { user: { user_metadata: {} } } }), getSession: () => Promise.resolve({ data: { session: null } }) } } };
});

let where = "";
const Where = () => { const l = useLocation(); where = l.pathname + l.search; return null; };
const open = async (path: string) => {
  const { default: P } = await import("@/pages/VisitorPrepPage");
  return render(<MemoryRouter initialEntries={[path]}><Where /><Routes><Route path="/commencer" element={<P />} /><Route path="*" element={<p>ailleurs</p>} /></Routes></MemoryRouter>);
};
beforeEach(() => { cleanup(); st.flag = true; st.auth = false; st.events.length = 0; window.scrollTo = vi.fn() as never; });

describe("ALM11 : /commencer", () => {
  it("les quatre envies, et garder une maison mène aux annonces", async () => {
    await open("/commencer");
    expect(screen.getAllByRole("listitem")).toHaveLength(4);
    expect(screen.getByText("J'aimerais garder une maison").closest("a")!.getAttribute("href")).toBe("/annonces");
  });

  it("réponses, résultat, puis inscription avec ce qui a été montré", async () => {
    await open("/commencer");
    fireEvent.click(screen.getByText("J'ai besoin d'un coup de main"));
    fireEvent.click(await screen.findByRole("button", { name: "Un trajet" }));
    fireEvent.change(screen.getByPlaceholderText("Votre ville"), { target: { value: "annecy" } });
    fireEvent.click(screen.getByRole("button", { name: "Cette semaine" }));
    expect(where).toContain("quoi=trajet");
    fireEvent.click(screen.getByRole("button", { name: "Voir ma demande" }));
    expect(await screen.findByRole("heading", { name: "Votre demande est prête" })).toBeTruthy();
    expect(screen.getByText("Un trajet à partager à Annecy")).toBeTruthy();
    fireEvent.click(screen.getByRole("link", { name: "Garder ma demande" }));
    await waitFor(() => expect(where).toMatch(/^\/inscription\?redirect=%2Fpetites-missions%2Fcreer/));
    expect(st.events.map((e) => e[0])).toEqual(["visitor_prep_step", "visitor_prep_door", "visitor_prep_step", "visitor_prep_step", "visitor_prep_kept"]);
    // La ville reste chez la personne : seule sa présence est mesurée.
    expect(JSON.stringify(st.events)).not.toMatch(/annecy/i);
  });

  it("un membre connecté va droit au formulaire", async () => {
    st.auth = true;
    await open("/commencer?envie=maison&quoi=chien&etape=pret");
    expect(screen.getByRole("link", { name: "Garder mon annonce" }).getAttribute("href")).toMatch(/^\/sits\/create\?/);
  });

  it("tout sauter donne quand même un résultat", async () => {
    await open("/commencer?envie=sortie&etape=pret");
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("Une balade");
  });

  it("réglage éteint : l'inscription ordinaire, sauf pour l'essai", async () => {
    st.flag = false;
    await open("/commencer");
    await waitFor(() => expect(where).toBe("/inscription"));
    cleanup();
    await open("/commencer?alma=1");
    expect(screen.getAllByRole("listitem")).toHaveLength(4);
  });
});

describe("ALM11 : l'arrivée garde ce qui est préparé", () => {
  const next = (kind: "aide" | "sortie") => prepDestination(kind, { what: [], when: null, city: "Annecy" });
  it.each(["aide", "sortie"] as const)("polyvalent venu pour %s : aucune question de logement", async (kind) => {
    localStorage.clear();
    const { default: P } = await import("@/pages/arrival/Bienvenue");
    render(<MemoryRouter initialEntries={[`/bienvenue?next=${encodeURIComponent(next(kind))}`]}><Where /><Routes><Route path="/bienvenue" element={<P />} /><Route path="*" element={<p>ailleurs</p>} /></Routes></MemoryRouter>);
    fireEvent.click(await screen.findByRole("button", { name: /Faisons connaissance/ }));
    await waitFor(() => expect(where).not.toMatch(/^\/bienvenue/));
    // Prénom et commune seulement, puis la demande préparée.
    expect(where).toMatch(/^\/arrivee\/vous\?flow=entraide&next=/);
    expect(decodeURIComponent(where)).toContain(kind === "aide" ? "/petites-missions/creer" : "/sorties/proposer");
  });

  it("annonce préparée : après les présentations, droit au formulaire", async () => {
    st.role = "owner";
    const url = prepDestination("maison", { what: ["chien"], when: null, city: "Annecy" });
    const { default: P } = await import("@/pages/arrival/ArriveeVous");
    render(<MemoryRouter initialEntries={[`/arrivee/vous?next=${encodeURIComponent(url)}`]}><Where /><Routes><Route path="/arrivee/vous" element={<P />} /><Route path="*" element={<p>ailleurs</p>} /></Routes></MemoryRouter>);
    fireEvent.click(await screen.findByRole("radio", { name: /Maison/ }).catch(() => screen.getByText("Maison")));
    const next = screen.getAllByRole("button").find((b) => /continuer|suite|suivant/i.test(b.textContent ?? ""))!;
    await waitFor(() => expect((next as HTMLButtonElement).disabled).toBe(false));
    fireEvent.click(next);
    await waitFor(() => expect(where).toMatch(/^\/sits\/create\?.*prep=maison/));
  });
});
