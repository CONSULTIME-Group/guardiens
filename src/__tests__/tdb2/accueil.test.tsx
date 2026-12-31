/**
 * Lot TDB2 (26/12/2026, maquettes https://claude.ai/artifact/NoRKuazWXsYPSPLjywDEBu, « oui » de Jérémie) :
 * nouvel accueil membre, fermé pour tous jusqu'à son accord, points dits une seule fois par écran.
 */
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { readFileSync } from "node:fs";

const act = (code: string, points: number) => ({ code, points, cap_count: null, cap_period: null, active: true });
const ACTIONS = [act("premiere_annonce", 40), act("annonce_publiee", 15), act("entraide_publiee", 5), act("sortie_publiee", 10), act("balade_publiee", 10), act("chantier_publie", 10), act("reponse_72h", 5), act("invitations_3", 10), act("je_peux", 3)];
const GRADE = { level: 1, points: 38, facts: 0, families: 0, published: false, owner_sits: 0, commune: "Annecy", active_weeks: 1 };
const signals = vi.hoisted(() => ({ value: {} as Record<string, any> }));
vi.mock("@/hooks/useKeysGrades", () => ({ useKeysEnabled: () => ({ enabled: true }), useKeysActions: () => ACTIONS, useMyGrade: () => ({ grade: GRADE }), useMyQuests: () => ({ quests: null }) }));
vi.mock("@/hooks/useHomeV2Data", () => ({ useSitSignals: () => signals.value, useNearOuting: () => ({ open: true, near: null }) }));
vi.mock("@/hooks/useLocalUsefulActions", () => ({ useLocalUsefulActions: () => ({ data: undefined }) }));
vi.mock("@/hooks/useViewerOwnerForAffinity", () => ({ useViewerOwnerForAffinity: () => ({ owner: null, loading: false }) }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "u1", role: "owner" }, activeRole: "owner" }) }));
vi.mock("@/hooks/usePerronIdea", () => ({ usePerronIdea: () => ({ idea: null, shown: false, pending: false, waitsForMe: false }) }));
vi.mock("@/hooks/useMembersAround", () => ({ useMembersAround: () => null }));
vi.mock("@/hooks/useAlmaIdea", () => ({ useAlmaIdea: () => null }));
vi.mock("@/lib/myProfile", () => ({ useMyProfile: () => ({ data: null }), fetchMyProfile: async () => ({ data: null }), patchMyProfileCache: () => undefined }));
vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));
vi.mock("@/components/PageMeta", () => ({ default: () => null }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));

import OwnerHomeV2, { buildCandidates, type OwnerHomeV2Props } from "@/components/home2/OwnerHomeV2";
import SitterHomeV2, { profileGaps, type SitterHomeV2Props } from "@/components/home2/SitterHomeV2";
import PublierV2 from "@/components/home2/PublierV2";
import { HOME_V2_KEY, HOME_V2_LIVE, isHomeV2On, publishPoints, shortRange, signalLine, timeMessage, waitingSince } from "@/lib/homeV2";
import { publishChoicesV2 } from "@/lib/publishChoices";
import { thanksCopy } from "@/lib/keysThanks";

const TODAY = "2026-12-26";
const sit = (id: string, extra = {}) => ({ id, title: id, city: "Chasselay", owner_first_name: "laurence", start_date: "2027-01-09", end_date: "2027-01-20", distance_km: 15.2, pet_species: ["dog"], affinity: null, house_photo_url: "/x.jpg", ...extra }) as any;
const app = (id: string, status: string, day: string) => ({ id, status, sitter_id: id, sit_id: "s1", created_at: `${day}T08:00:00Z`, sitter: null, sit: { title: "", start_date: "2027-01-09", end_date: "2027-01-20" } }) as any;
const people = { a: { first_name: "nadia", completed_sits_count: 4 }, b: { first_name: "Karim", completed_sits_count: 0 } } as any;

const sitter = (p: Partial<SitterHomeV2Props> = {}) => render(<MemoryRouter><SitterHomeV2 firstName="Camille" desktop={false} today={TODAY} loading={false} sits={[sit("s1"), sit("s2", { owner_first_name: "Venta", city: "Aix" })]} appliedSitIds={[]} openCount={24} pending={null} gaps={profileGaps({ hasAvatar: true, hasBio: true, hasPostalCode: true })} {...p} /></MemoryRouter>);
const owner = (p: Partial<OwnerHomeV2Props> = {}) => render(<MemoryRouter><OwnerHomeV2 userId="u1" desktop={false} today={TODAY} city="Annecy" me={null} photo={null} photoCount={0} petNames={[]} petSpecies={[]} candidates={[]} activeSit={null} draftId={null} republish={null} nearby={[]} onPick={() => {}} {...p} /></MemoryRouter>);

beforeEach(() => { signals.value = {}; sessionStorage.clear(); window.history.replaceState({}, "", "/dashboard"); });

describe("interrupteur", () => {
  it("ouvert à tous (accord du 26/12/2026), ?accueil=off rend l'ancien dans l'onglet, ?accueil=2 le rouvre", () => {
    expect(HOME_V2_LIVE).toBe(true);
    expect(isHomeV2On()).toBe(true);
    expect(isHomeV2On(false)).toBe(false);
    window.history.replaceState({}, "", "/dashboard?accueil=2");
    expect(isHomeV2On()).toBe(true);
    window.history.replaceState({}, "", "/dashboard");
    expect(isHomeV2On()).toBe(true);
    window.history.replaceState({}, "", "/dashboard?accueil=off");
    expect(isHomeV2On()).toBe(false);
    expect(sessionStorage.getItem(HOME_V2_KEY)).toBe("off");
  });
});

describe("règles", () => {
  it("points lus dans la base, première annonce puis suivantes, rien sans lecture", () => {
    expect(publishPoints(ACTIONS, "garde", true)).toBe(40);
    expect(publishPoints(ACTIONS, "garde", false)).toBe(15);
    expect(publishPoints(ACTIONS, "chantier", false)).toBe(10);
    expect(publishPoints(null, "garde", true)).toBeNull();
  });
  it("dates, attente et signaux", () => {
    expect(shortRange("2027-01-09", "2027-01-20", TODAY)).toBe("du 9 au 20 janvier");
    expect(shortRange("2026-12-28", "2027-01-02", TODAY)).toBe("du 28 décembre au 2 janvier");
    expect(shortRange("2027-12-20", "2027-12-30", TODAY)).toBe("du 20 au 30 décembre 2027");
    expect(waitingSince("2026-12-25T20:00:00Z", TODAY)).toBe("Attend depuis hier");
    expect(waitingSince("2026-12-18T20:00:00Z", TODAY)).toBe("Attend depuis 8 jours");
    const s = { sit_id: "s", views_7d: 1, members: 12, no_application: false, notified: null };
    expect(signalLine(s)).toBe("Déjà vue par 12 membres");
    expect(signalLine({ ...s, members: 4 })).toBeNull();
    expect(signalLine({ ...s, no_application: true })).toBe("Personne n'a encore postulé");
  });
  it("cinq façons de publier, la garde en dernier pour un gardien seul", () => {
    expect(publishChoicesV2(true).map((c) => c.kind)).toEqual(["garde", "coup_de_main", "sortie", "balade", "chantier"]);
    expect(publishChoicesV2(true, true).map((c) => c.kind)).toEqual(["coup_de_main", "sortie", "balade", "chantier", "garde"]);
    expect(publishChoicesV2(false).map((c) => c.kind)).not.toContain("sortie");
  });
  it("remerciement : seulement ce que le registre a ajouté", () => {
    expect(thanksCopy(38, { ...GRADE, points: 38 } as any)).toBeNull();
    const t = thanksCopy(38, { ...GRADE, points: 48 } as any)!;
    expect(t.title).toBe("+10 points");
    expect(t.text).toContain("48 points en tout.");
  });
  it("mot d'attente : date claire, aucun tiret long", () => {
    expect(timeMessage(3, TODAY)).toContain("avant mardi.");
    expect(timeMessage(7, TODAY)).toContain("avant samedi 2.");
    expect(timeMessage(1, TODAY)).toContain("avant demain soir.");
  });
});

describe("accueil gardien", () => {
  it("une maison en tête, les autres dessous, aucune étiquette de points", () => {
    signals.value = { s1: { sit_id: "s1", views_7d: 3, members: 31, no_application: false, notified: null } };
    sitter();
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Une maison vous attend à 15\u00a0km.");
    expect(screen.getByTestId("home2-cta").getAttribute("href")).toBe("/sits/s1");
    expect(screen.getByTestId("home2-hero").textContent).toContain("Chez Laurence, à Chasselay, du 9 au 20 janvier");
    expect(screen.getByTestId("home2-weeks").textContent).toContain("Chez Venta, à Aix");
    expect(screen.queryByTestId("home2-points")).toBeNull();
  });
  it("une garde déjà demandée quitte la liste, la candidature lue passe en tête", () => {
    sitter({ appliedSitIds: ["s1"], pending: { sitId: "s1", ownerFirstName: "Claire", created_at: "2026-12-21T09:00:00Z", viewed_at: "2026-12-22T09:00:00Z" } });
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Claire a lu votre candidature.");
    expect(screen.getByTestId("home2-weeks").textContent).not.toContain("Laurence");
  });
  it("profil à compléter : ce qui manque, dans l'ordre", () => {
    sitter({ gaps: profileGaps({ hasAvatar: false, hasBio: false, hasPostalCode: true }) });
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Camille, deux choses à ajouter.");
    expect(screen.getByTestId("home2-cta").textContent).toBe("Ajouter ma photo");
  });
});

describe("accueil propriétaire", () => {
  it("la plus ancienne attente d'abord, une seule étiquette de points", () => {
    const c = buildCandidates([app("b", "pending", "2026-12-25"), app("a", "viewed", "2026-12-18")], people, {}, null);
    expect(c.map((x) => x.name)).toEqual(["Nadia", "Karim"]);
    owner({ candidates: c });
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Deux personnes attendent votre réponse.");
    expect(screen.queryAllByTestId("week-gesture").length).toBeLessThanOrEqual(1);
    expect(screen.getAllByTestId("home2-candidate")).toHaveLength(2);
    expect(screen.getByTestId("home2-cta").textContent).toBe("Lire la candidature de Nadia");
    expect(screen.getByTestId("home2-found").getAttribute("href")).toBe("/sits/s1#depublier");
  });
  it("après un échange, plus d'attente annoncée ni de points promis", () => {
    owner({ candidates: buildCandidates([app("a", "discussing", "2026-12-18")], people, {}, null) });
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Vous échangez avec Nadia.");
    expect(screen.queryByTestId("week-gesture")).toBeNull();
    expect(screen.queryByTestId("home2-time")).toBeNull();
  });
  it("annonce en ligne : ce qui se passe, puis à qui la proposer", () => {
    signals.value = { s1: { sit_id: "s1", views_7d: 12, members: 31, no_application: true, notified: 48 } };
    owner({ activeSit: { id: "s1", title: "Garde", status: "published", start_date: "2027-01-09", end_date: "2027-01-20", published_at: "2026-12-23T08:00:00Z" } as any });
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("31 membres ont vu votre maison à Annecy.");
    expect(screen.getByText("En ligne depuis 3 jours, partout en France")).toBeTruthy();
    expect(screen.getByTestId("home2-stats").textContent).toContain("48");
  });
  it("sans annonce : des départs proposés, le choix est enregistré", () => {
    const onPick = vi.fn();
    owner({ onPick });
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Quand partez-vous\u00a0?");
    fireEvent.click(screen.getByText("Je verrai plus tard"));
    expect(onPick).toHaveBeenCalledWith("plus_tard");
  });
  it("brouillon : on le reprend, aucun second brouillon proposé", () => {
    owner({ draftId: "d1", republish: { id: "s0", title: "Avant", city: null } });
    expect(screen.getByText("Votre annonce est déjà commencée")).toBeTruthy();
    expect(screen.getByTestId("home2-cta").getAttribute("href")).toBe("/sits/create?draftId=d1");
    expect(screen.queryByTestId("home2-weeks")).toBeNull();
  });
});

describe("Publier", () => {
  it("trois portes et deux autres, points en toutes lettres", () => {
    render(<QueryClientProvider client={new QueryClient()}><MemoryRouter><PublierV2 space="owner" outingsOpen sitterOnly={false} /></MemoryRouter></QueryClientProvider>);
    const li = screen.getByTestId("publish-choices").querySelectorAll("li");
    expect(li).toHaveLength(3);
    expect(li[0].textContent).toContain("+40");
    const others = screen.getByTestId("publish-others").querySelectorAll("li");
    expect(others).toHaveLength(2);
    expect(others[0].querySelector("a")!.getAttribute("href")).toBe("/balades/partager");
  });
  it("textes du lot : aucun tiret long, aucun « voisin »", () => {
    for (const f of ["home2/SitterHomeV2", "home2/OwnerHomeV2", "home2/NearYou", "home2/PublierV2", "home2/TimeSheet", "home2/WeekGestureBand", "home2/parts"]) {
      expect(readFileSync(`src/components/${f}.tsx`, "utf8")).not.toMatch(/[—–]|voisin/i);
    }
  });
});
