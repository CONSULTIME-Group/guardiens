/** Lot ACC1 : les écrans servis, l'aiguillage, la porte et les réponses enregistrées. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { publicWishes } from "@/lib/welcome";
import { readFileSync } from "node:fs";

const nav = vi.fn();
let path = "/arrivee/accueil/esprit";
let search = new URLSearchParams();
let flags: Record<string, boolean> = {};
const h = vi.hoisted(() => ({ state: null as any, fail: false, calls: [] as any[], sharing: 54 as number | null, sit: null as any, seenAt: null as string | null }));
vi.mock("@/lib/router-compat", async (o) => ({ ...((await o()) as object), useNavigate: () => nav, useLocation: () => ({ pathname: path, search: "", hash: "" }), useSearchParams: () => [search, vi.fn()] }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "u1", role: "both" }, refreshProfile: vi.fn(), loading: false }) }));
vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn(), trackFirstAction: vi.fn() }));
vi.mock("@/hooks/useFeatureFlag", () => ({ useFeatureFlag: (k: string) => ({ enabled: !!flags[k], appliesSince: "2026-12-30T00:00:00Z", loading: false }) }));
vi.mock("@/lib/myProfile", () => ({ fetchMyProfile: () => Promise.resolve({ data: { created_at: h.state?.createdAt ?? "2027-01-02T00:00:00Z", arrival_welcome_seen_at: h.seenAt } }), invalidateMyOnboardingStatus: () => Promise.resolve() }));
vi.mock("@/lib/arrivalOnboardingDone", () => ({ markArrivalOnboardingDone: vi.fn(() => Promise.resolve()) }));
vi.mock("@/lib/arrivalFirstStep", () => ({ loadFirstStep: () => Promise.resolve({ best: h.sit, closest: [] }) }));
vi.mock("@/lib/welcomeData", () => {
  const w = (name: string, out: unknown) => (...a: unknown[]) => { h.calls.push([name, ...a]); return h.fail ? Promise.reject(new Error("x")) : Promise.resolve(out); };
  return { loadWelcome: () => (h.state === "panne" ? Promise.reject(new Error("x")) : Promise.resolve(h.state)), markWelcomeSeen: w("seen", undefined), saveWishes: w("wishes", { role: "sitter", answered: {} }), saveInterests: w("interests", {}), saveWho: w("who", {}), saveAnswers: w("answers", {}), membersSharing: () => Promise.resolve(h.sharing) };
});
vi.mock("@/pages/arrival/Bienvenue", () => ({ default: () => <p>ancien accueil</p> }));
import Parcours from "@/pages/accueil/Parcours";
import MesReponses from "@/pages/accueil/MesReponses";
import { BienvenueSelon, welcomeEntry } from "@/pages/accueil/Aiguillage";

const base = { wishes: [], travelMode: null, outingKm: null, dreamPlace: null, tastes: {}, homeWhenAway: null, proposals: true, answeredAt: {}, finishedAt: null, firstName: "Marc", city: "Écully", postalCode: "69130", country: "FR", avatarUrl: null, role: "both", interests: ["Randonnée"], seen: false };
const show = (ui: React.ReactElement) => render(<MemoryRouter>{ui}</MemoryRouter>);
const at = (step: string, q = "") => { path = `/arrivee/accueil/${step}`; search = new URLSearchParams(q); };
beforeEach(() => { nav.mockClear(); h.calls.length = 0; h.fail = false; h.state = { ...base }; h.sit = null; h.sharing = 54; h.seenAt = null; flags = {}; window.scrollTo = vi.fn() as never; });
afterEach(cleanup);

describe("ACC1, le parcours", () => {
  it("les envies s'enregistrent, puis les goûts", async () => {
    at("tente"); show(<Parcours />);
    fireEvent.click(await screen.findByRole("checkbox", { name: /Garder une maison/ }));
    fireEvent.click(screen.getByRole("button", { name: "Continuer" }));
    await waitFor(() => expect(nav).toHaveBeenCalledWith("/arrivee/accueil/gouts"));
    expect(h.calls[0].slice(0, 4)).toEqual(["wishes", "u1", "both", ["garder"]]);
  });
  it("une écriture refusée laisse sur l'écran et le dit", async () => {
    h.fail = true; at("gouts"); show(<Parcours />);
    fireEvent.click(await screen.findByRole("button", { name: "Continuer" }));
    expect((await screen.findByRole("alert")).textContent).toContain("réessayez");
    expect(nav).not.toHaveBeenCalled();
  });
  it("une panne de lecture ne montre jamais un formulaire vide", async () => {
    h.state = "panne"; at("moi"); show(<Parcours />);
    await waitFor(() => expect(screen.queryByRole("button", { name: "Continuer" })).toBeNull());
    expect(await screen.findByText(/Réessayer/)).toBeTruthy();
  });
  it("« Et vous ? » demande le prénom et la commune, dit ce qui est public, et mène au geste prévu", async () => {
    h.state = { ...base, firstName: "", city: "", postalCode: "" }; at("moi"); const r = show(<Parcours />);
    fireEvent.click(await screen.findByRole("button", { name: "Continuer" }));
    expect(screen.getByRole("alert").textContent).toContain("votre prénom et votre commune");
    expect(document.body.textContent).toContain("se voit sur votre fiche"); expect(document.body.textContent).toContain("La distance reste entre vous et nous");
    expect(h.calls).toHaveLength(0); r.unmount();
    h.state = { ...base }; at("moi", "next=%2Fannonces%2Fx"); show(<Parcours />);
    fireEvent.click(await screen.findByRole("button", { name: "Continuer" }));
    await waitFor(() => expect(nav).toHaveBeenCalledWith("/annonces/x"));
  });
  it("la proposition : une vraie garde, sinon la sortie avec le nombre à partir de dix", async () => {
    h.state = { ...base, wishes: ["garder", "sortir"] }; at("commencer"); const r = show(<Parcours />);
    expect(await screen.findByText("54 membres aiment la randonnée à moins de 30 km de chez vous.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Proposer cette rando" }));
    expect(nav.mock.calls[0][0]).toMatch(/^\/sorties\/proposer\?.*activite=randonnee/); r.unmount();
    h.sharing = null; const r2 = show(<Parcours />); expect(await screen.findByText(/sont déjà proposés/)).toBeTruthy(); expect(document.body.textContent).not.toMatch(/membres aiment/); r2.unmount();
    h.sit = { id: "g1", title: "Deux chats", city: "Quimper", start_date: "2027-02-13", end_date: "2027-02-21" }; show(<Parcours />);
    fireEvent.click(await screen.findByRole("button", { name: "Voir cette garde" }));
    expect(nav).toHaveBeenLastCalledWith("/arrivee/garde/g1");
  });
  it("une seule réponse à changer, puis retour aux réponses", async () => {
    at("gouts", "retour=1"); show(<Parcours />);
    fireEvent.click(await screen.findByRole("button", { name: "Continuer" }));
    await waitFor(() => expect(nav).toHaveBeenCalledWith("/arrivee/ce-que-vous-dites"));
  });
});

describe("ACC1, public ou privé", () => {
  it("chaque réponse dit si elle se voit : ce qui tente, le transport et la région rêvée se voient pour tous", async () => {
    h.state = { ...base, travelMode: "voiture", outingKm: 30 }; const r = show(<MesReponses />);
    const row = async (t: string) => (await screen.findByRole("button", { name: `Changer : ${t}` })).closest("li")!.textContent;
    expect(await row("vous aimez")).toContain("Visible sur votre fiche"); expect(await row("vous vous déplacez")).toContain("Visible sur votre fiche");
    expect(await row("pour une sortie, vous iriez")).toContain("Entre vous et nous"); r.unmount();
    h.state = { ...base, travelMode: "voiture", role: "owner" }; show(<MesReponses />); expect(await row("vous vous déplacez")).toContain("Visible sur votre fiche");
    expect(await row("ce qui vous tente")).toContain("Visible sur votre fiche"); expect(await row("vous rêvez d'aller")).toContain("Visible sur votre fiche"); expect(await row("en détail")).toContain("Entre vous et nous");
  });
  it("la fiche dit les trois réponses en clair, et rien quand la personne n'a rien dit", () => {
    expect(publicWishes({ wishes: ["garder", "sortir", "pirate"], travel_mode: "velo", dream_place: "region:FR-BRE" })).toEqual({ wishes: ["Garder une maison", "Sortir et se retrouver"], travel: "À vélo", dream: "En Bretagne" });
    for (const r of [null, undefined, {}, { wishes: [], travel_mode: "fusée", dream_place: "lune" }]) expect(publicWishes(r)).toBeNull();
  });
  it("les réponses privées restent hors de la fiche publique", () => {
    const page = readFileSync("src/pages/PublicSitterProfile.tsx", "utf8");
    for (const c of ["member_welcome", "home_when_away", "travel_mode", "outing_km"]) expect(page).not.toContain(c);
  });
});

describe("ACC1, l'aiguillage", () => {
  it("éteint : l'ancien accueil ; allumé : le nouveau pour les comptes d'après la bascule", async () => {
    search = new URLSearchParams("next=%2Fdashboard"); const r = show(<BienvenueSelon />);
    expect(await screen.findByText("ancien accueil")).toBeTruthy(); r.unmount();
    flags = { arrival_v3: true }; const r2 = show(<BienvenueSelon />);
    await waitFor(() => expect(nav).toHaveBeenCalledWith("/arrivee/accueil/esprit", { replace: true })); r2.unmount();
    h.state = { ...base, createdAt: "2026-12-01T00:00:00Z" }; show(<BienvenueSelon />); expect(await screen.findByText("ancien accueil")).toBeTruthy();
  });
  it("un geste en tête passe devant, un membre déjà accueilli file à sa destination", () => {
    expect(welcomeEntry("/annonces/x", false)).toBe("/arrivee/accueil/moi?next=%2Fannonces%2Fx");
    expect(welcomeEntry("/dashboard", false)).toBe("/arrivee/accueil/esprit"); expect(welcomeEntry("/annonces/x", true)).toBe("/annonces/x");
  });
});

it("aucun tiret long, aucune formule écartée dans les textes", () => {
  for (const f of ["Parcours", "Garde", "Partir", "GardienIdeal", "MesReponses", "Questions"]) {
    const s = readFileSync(`src/pages/accueil/${f}.tsx`, "utf8");
    expect(s, f).not.toMatch(/[\u2013\u2014]/); expect(s, f).not.toMatch(/voisin|s'installe chez|gens du coin/i);
  }
});
