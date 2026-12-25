/** Lots ALM11, ALM12 : la conversation, la pastille, puis ce que l'arrivée fait d'une préparation. */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@/i18n";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { prepDestination } from "@/lib/visitorPrep";

const st = vi.hoisted(() => ({ flag: true, auth: false, events: [] as Array<[string, any]>, role: "both" }));
vi.mock("@/hooks/useFeatureFlag", () => ({ useFeatureFlag: () => ({ enabled: st.flag, loading: false, appliesSince: null }) }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ isAuthenticated: st.auth, user: { id: "u1", role: st.role, firstName: "Claire" }, refreshProfile: vi.fn() }) }));
vi.mock("@/lib/analytics", () => ({ trackEvent: (t: string, o?: any) => { st.events.push([t, o?.metadata]); return Promise.resolve(); }, trackEventWithUserId: vi.fn() }));
vi.mock("@/lib/geocode", async (o) => ({ ...(await o<any>()), geocodeCity: () => Promise.resolve({ lat: 45.9, lng: 6.1 }) }));
vi.mock("@/lib/membersNearby", () => ({ countMembersNearby: () => Promise.resolve(34) }));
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

const type = (label: string, value: string) => {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
  fireEvent.click(screen.getByRole("button", { name: "Continuer" }));
};
const title = () => screen.getByTestId("alma-prep-title").textContent!.replace(/^Votre (annonce|sortie)/, "");

describe("ALM12 : l'annonce s'écrit avec Alma", () => {
  it("cinq envies, et garder une maison mène aux annonces", async () => {
    await open("/commencer");
    expect(screen.getAllByRole("button")).toHaveLength(5);
    fireEvent.click(screen.getByRole("button", { name: "Garder une maison" }));
    await waitFor(() => expect(where).toBe("/annonces"));
  });

  it("le titre se construit, un mot se change, puis l'inscription reçoit ce qui a été montré", async () => {
    await open("/commencer");
    fireEvent.click(screen.getByRole("button", { name: "Une sortie" }));
    fireEvent.click(screen.getByRole("button", { name: "Partie de cartes" }));
    type("Votre ville", "annecy");
    expect(title()).toBe("Partie de cartes à Annecy");
    fireEvent.click(screen.getByRole("button", { name: "Ce week-end" }));
    expect(title()).toBe("Partie de cartes à Annecy, ce week-end");
    expect(await screen.findByText("34 membres")).toBeTruthy();
    // Un mot touché : la ville revient dans le champ, le reste ne bouge pas.
    fireEvent.click(screen.getByRole("button", { name: "Annecy" }));
    expect((screen.getByLabelText("Votre ville") as HTMLInputElement).value).toBe("Annecy");
    type("Votre ville", "le havre");
    expect(title()).toBe("Partie de cartes au Havre, ce week-end");
    fireEvent.click(screen.getByRole("link", { name: "Garder ma sortie" }));
    await waitFor(() => expect(where).toMatch(/^\/inscription\?redirect=%2Fsorties%2Fproposer/));
    expect(decodeURIComponent(decodeURIComponent(where)).replace(/\+/g, " ")).toContain("Partie de cartes au Havre");
    // La ville et les mots de la personne restent chez elle.
    expect(JSON.stringify(st.events)).not.toMatch(/annecy|havre/i);
    expect(st.events.map((e) => e[0])).toContain("visitor_prep_kept");
    (await import("@/components/visitor/AlmaPrep")).forgetKeptPrep();
  });

  it("« Autre chose » s'écrit dans le titre", async () => {
    await open("/commencer?envie=aide");
    fireEvent.click(screen.getByRole("button", { name: "Autre chose" }));
    type("Votre annonce", "piano à accorder");
    type("Votre ville", "Lyon");
    expect(title()).toBe("Piano à accorder à Lyon");
    expect(JSON.stringify(st.events)).not.toMatch(/piano/i);
  });

  it("un membre connecté va droit au formulaire", async () => {
    st.auth = true;
    await open("/commencer?envie=maison&quoi=chien&ville=Annecy&quand=plus_tard");
    expect(screen.getByRole("link", { name: "Garder mon annonce" }).getAttribute("href")).toMatch(/^\/sits\/create\?/);
  });

  it("réglage éteint : l'inscription ordinaire, sauf pour l'essai", async () => {
    st.flag = false;
    await open("/commencer");
    await waitFor(() => expect(where).toBe("/inscription"));
    cleanup();
    await open("/commencer?alma=1");
    expect(screen.getAllByRole("button")).toHaveLength(5);
  });
});

describe("ALM12 : la pastille", () => {
  const pill = async () => {
    const { default: P } = await import("@/components/visitor/AlmaPagePill");
    return render(<MemoryRouter><P scene="entraide" city="Lyon" /></MemoryRouter>);
  };
  beforeEach(() => { localStorage.clear(); document.documentElement.setAttribute("data-home-variant", "pastille"); });
  it("attend la réponse aux cookies, puis ouvre l'annonce déjà commencée", async () => {
    const { setStoredConsent } = await import("@/lib/cookieConsent");
    await pill();
    expect(screen.queryByTestId("alma-pill")).toBeNull();
    setStoredConsent("denied", "denied");
    window.dispatchEvent(new Event("guardiens:cookie-banner-height"));
    fireEvent.click(await screen.findByTestId("alma-pill"));
    await waitFor(() => expect(title()).toMatch(/ à Lyon$/));
    expect(screen.getByRole("button", { name: "Cette semaine" })).toBeTruthy();
  });
  it.each([["l'autre version", "heros", false], ["un robot", "aucune", false], ["un membre", "pastille", true]])("absente pour %s", async (_n, v, auth) => {
    const { setStoredConsent } = await import("@/lib/cookieConsent");
    setStoredConsent("denied", "denied");
    st.auth = auth as boolean;
    document.documentElement.setAttribute("data-home-variant", v as string);
    await pill();
    expect(screen.queryByTestId("alma-pill")).toBeNull();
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
