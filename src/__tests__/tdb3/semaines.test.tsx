/** Lot TDB3 (31/12/2026) : une nouvelle, un geste, puis les prochaines semaines et les membres autour. */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
const h = vi.hoisted(() => ({ idea: null as any, around: null as any, profile: null as any, signals: {} as any, asked: [] as any[] }));
vi.mock("@/hooks/useKeysGrades", () => ({ useKeysEnabled: () => ({ enabled: false }), useKeysActions: () => [], useMyGrade: () => ({ grade: null }), useMyQuests: () => ({ quests: null }) }));
vi.mock("@/hooks/useHomeV2Data", () => ({ useSitSignals: () => h.signals, useNearOuting: () => ({ open: true, near: null }) }));
vi.mock("@/hooks/useLocalUsefulActions", () => ({ useLocalUsefulActions: () => ({ data: undefined }) }));
vi.mock("@/hooks/useViewerOwnerForAffinity", () => ({ useViewerOwnerForAffinity: () => ({ owner: null, loading: false }) }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "u1", role: "both" }, activeRole: "owner" }) }));
vi.mock("@/hooks/usePerronIdea", () => ({ usePerronIdea: () => ({ idea: h.idea, shown: !!h.idea, pending: false, waitsForMe: false }) }));
vi.mock("@/hooks/useOutingGestures", () => ({ useOutingGestures: () => ({ busy: false, error: null, yes: vi.fn(), decline: vi.fn(), otherDay: vi.fn() }) }));
vi.mock("@/hooks/useMembersAround", () => ({ useMembersAround: () => h.around }));
vi.mock("@/hooks/useAlmaIdea", () => ({ useAlmaIdea: () => null }));
vi.mock("@/lib/myProfile", () => ({ useMyProfile: (id: any) => { h.asked.push(id); return { data: h.profile }; }, fetchMyProfile: async () => ({ data: null }), patchMyProfileCache: () => undefined }));
vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
import OwnerHomeV2 from "@/components/home2/OwnerHomeV2";
import SitterHomeV2 from "@/components/home2/SitterHomeV2";
import { aroundTitle, overlaps, sitsOnPath, sittersLine, tastesLine } from "@/lib/homeAround";
import { holidayUrl, nextHolidays, schoolZone } from "@/lib/schoolHolidays";

const NB = "\u00a0";
const TODAY = "2026-12-31";
const ask = { state: "ask", activity: "randonnee", category: "balades", month: "2027-01-01", city: "Annecy", others: 8, perron: null, people: 0 };
const sit = (id: string, start: string, end: string, km: number | null = 15) => ({ id, title: id, city: "Chasselay", owner_first_name: id, start_date: start, end_date: end, distance_km: km, pet_species: ["dog"], affinity: null, house_photo_url: "/x.jpg" }) as any;
const sitter = (p: any = {}) => render(<MemoryRouter><SitterHomeV2 firstName="Camille" desktop today={TODAY} loading={false} sits={[]} appliedSitIds={[]} openCount={24} pending={null} gaps={[]} {...p} /></MemoryRouter>);
const Where = () => <output data-testid="ici">{useLocation().pathname + useLocation().search}</output>;
const owner = (p: any = {}) => render(<MemoryRouter><OwnerHomeV2 userId="u1" desktop today={TODAY} city="Annecy" me={null} photo={null} photoCount={0} petNames={[]} petSpecies={[]} candidates={[]} activeSit={null} draftId={null} republish={null} nearby={[]} onPick={() => {}} {...p} /><Where /></MemoryRouter>);
beforeEach(() => { h.idea = null; h.around = null; h.profile = null; h.signals = {}; h.asked = []; });

describe("vacances scolaires", () => {
  it("chaque département de métropole a une seule zone, le reste n'en a pas", () => {
    for (let d = 1; d <= 95; d += 1) expect(schoolZone(`${String(d).padStart(2, "0")}000`), `département ${d}`).not.toBeNull();
    const src = readFileSync("src/lib/schoolHolidays.ts", "utf8");
    const all = [...src.matchAll(/^ {2}(?:A|B|C|Corse): "([\d ]+)"/gm)].flatMap((m) => m[1].split(" "));
    expect(all).toHaveLength(95); expect(new Set(all).size).toBe(95);
    expect([schoolZone("69005"), schoolZone("13001"), schoolZone("75011"), schoolZone("20200")]).toEqual(["A", "B", "C", "Corse"]);
    expect([schoolZone("97400"), schoolZone("1000", "BE"), schoolZone("75001", "Belgique"), schoolZone(null)]).toEqual([null, null, null, null]);
  });
  it("trois prochaines, jamais dans la semaine, aucune inventée après le calendrier publié", () => {
    expect(nextHolidays("A", TODAY).map((x) => x.start)).toEqual(["2027-02-13", "2027-04-10", "2027-07-03"]);
    expect(nextHolidays("C", "2027-02-01")[0].key).toBe("printemps");
    expect(nextHolidays("B", "2028-09-01")).toEqual([]);
    expect(holidayUrl(nextHolidays("A", TODAY)[0])).toBe("/sits/create?express=1&periode=hiver&debut=2027-02-13&fin=2027-02-28");
    expect(holidayUrl(nextHolidays("A", TODAY)[2])).not.toContain("debut");
  });
});

describe("membres autour", () => {
  const a = (members: number, tastes: any[] = [], people: any[] = []) => ({ city: "Annecy", members, tastes, people });
  it("un nombre seulement à partir de cinq", () => {
    expect(aroundTitle(a(27))).toBe("27 membres autour d'Annecy"); expect(aroundTitle(a(4))).toBe("Autour d'Annecy"); expect(aroundTitle(null)).toBe("Près de chez vous");
    expect(tastesLine(a(27, [{ activity: "randonnee", n: 8 }, { activity: "jardinage", n: 6 }]))).toBe("Huit aiment marcher, six jardinent.");
    expect(tastesLine(a(4, [{ activity: "randonnee", n: 3 }, { activity: "lecture", n: 2 }]))).toBe("On y aime marcher et lire.");
    expect(sittersLine(a(4, [], [{ first_name: "nadia" }]))).toBe("Nadia propose de garder des maisons.");
  });
  it("le chemin suit les dates et saute celles d'une candidature", () => {
    const c = { start_date: "2027-01-10", end_date: "2027-01-20" };
    expect(overlaps(c, { start_date: "2027-01-20", end_date: "2027-01-25" })).toBe(false);
    expect(sitsOnPath([sit("mars", "2027-03-01", "2027-03-05"), sit("pris", "2027-01-15", "2027-01-18"), sit("fev", "2027-02-01", "2027-02-05")], 2, c).map((s) => s.id)).toEqual(["fev", "mars"]);
  });
});

describe("gardien", () => {
  it("la sortie proposée ouvre le chemin, la maison de tête n'y revient pas", () => {
    h.idea = ask;
    sitter({ sits: [sit("Laurence", "2027-01-14", "2027-01-25"), sit("Marc", "2027-02-14", "2027-02-21"), sit("Sophie", "2027-01-30", "2027-02-08"), sit("Jean", "2027-03-01", "2027-03-02")] });
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(`Une maison vous attend à 15${NB}km.`);
    const path = screen.getByTestId("home2-weeks").textContent!;
    expect(path.indexOf("randonnée")).toBeLessThan(path.indexOf("Sophie")); expect(path.indexOf("Sophie")).toBeLessThan(path.indexOf("Marc"));
    expect(path).not.toContain("Laurence"); expect(path).not.toContain("Jean"); expect(path).toContain("À partir de deux, le groupe se forme");
  });
  it("aucune maison à portée : les membres du coin ouvrent la page, un seul bouton peint", () => {
    h.idea = ask;
    sitter({ sits: [sit("Loin", "2027-01-14", "2027-01-25", 420)] });
    expect(screen.getByTestId("sitter-home-v2").getAttribute("data-mode")).toBe("meet");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Huit membres aiment marcher, comme vous.");
    expect(screen.queryByTestId("home2-cta")).toBeNull();
    expect(screen.getByTestId("home2-weeks").textContent).toContain("Loin");
  });
  it("moins de cinq membres : la maison garde la tête, même loin", () => {
    h.idea = { ...ask, others: 3 };
    sitter({ sits: [sit("Loin", "2027-01-14", "2027-01-25", 420)] });
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Une maison vous attend à Chasselay.");
  });
});

describe("recette du 31/12", () => {
  it("une garde sans candidat dit aussi sa distance", () => {
    h.signals = { Mathieu: { no_application: true } };
    sitter({ sits: [sit("Laurence", "2027-01-09", "2027-01-20"), sit("Mathieu", "2027-01-25", "2027-02-07", 177)] });
    expect(screen.getByTestId("home2-weeks").textContent).toContain(`À 177${NB}km, personne n'a encore postulé`);
  });
  it("en tête, une maison à plus de 60 km dit sa distance", () => {
    sitter({ sits: [sit("Loin", "2027-01-14", "2027-01-25", 116)] });
    expect(screen.getByTestId("sitter-home-v2").textContent).toContain(`À 116${NB}km, 1${NB}chien`);
  });
  it("l'aperçu admin ne lit aucun profil d'exemple en base", () => {
    owner({ userId: "apercu", preview: true });
    expect(h.asked).not.toContain("apercu");
  });
});

describe("propriétaire", () => {
  it("les vacances de sa zone ouvrent un brouillon daté", () => {
    h.profile = { first_name: "camille", postal_code: "74000", country: "France" };
    const onPick = vi.fn();
    owner({ onPick });
    expect(screen.getAllByTestId("home2-holiday")).toHaveLength(3);
    fireEvent.click(screen.getAllByText("Je pars à ces dates")[0]);
    expect(onPick).toHaveBeenCalledWith("hiver");
    expect(screen.getByTestId("ici").textContent).toBe("/sits/create?express=1&periode=hiver&debut=2027-02-13&fin=2027-02-28");
  });
  it("sans zone, des saisons sans jour", () => {
    owner();
    expect(screen.queryByTestId("home2-holiday")).toBeNull(); expect(screen.getAllByTestId("home2-period").length).toBeGreaterThan(2);
  });
});

it("visages : jamais de largeur fixe à l'ordinateur, le menu de gauche prend 256 px", () => {
  h.around = { city: "Annecy", members: 27, tastes: [], people: ["Nadia", "Rania", "Karim", "Paul", "Inès"].map((first_name, i) => ({ id: `p${i}`, first_name, avatar_url: null, km: 3 })) };
  sitter();
  const faces = screen.getByTestId("home2-faces");
  expect(faces.querySelectorAll("li")).toHaveLength(5);
  expect(faces.innerHTML).not.toMatch(/(lg|xl):(w-\[|flex-none)/);
});

it("textes du lot : aucun tiret long, aucun « voisin »", () => {
  for (const f of ["components/home2/WeeksPath.tsx", "components/home2/OutingStop.tsx", "lib/homeAround.ts", "lib/schoolHolidays.ts"]) expect(readFileSync(`src/${f}`, "utf8")).not.toMatch(/[—–]|voisin/i);
});
