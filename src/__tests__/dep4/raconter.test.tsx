/**
 * Verrou du lot DEP4 (16/12/2026) : « Racontez la journée » après la
 * publication (maquettes v10d), motif du départ en une touche dans l'express.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import {
  composeHouseLine, composeRoutine, emptyAnswers, planStory, reasonIsReplaceable, REASON_CHIPS,
  type StoryInput,
} from "@/lib/sitStory";
import { storyTarget } from "@/lib/sitStoryRoute";
import { ALL_EXPRESS_REASONS } from "@/lib/sitExpress";
import { legacyAppSource } from "@/test/legacyAppSource";

const base: StoryInput = {
  pets: [
    { id: "rex", name: "Rex", species: "dog", alone_duration: null, walk_duration: null, activity_level: null, medication: null, special_needs: null },
    { id: "resa", name: "resa", species: "cat", alone_duration: null, walk_duration: null, activity_level: "calm", medication: null, special_needs: null },
  ],
  dailyRoutine: null,
  sitEnvironments: [],
  ownerEnvironments: ["campagne"],
  propertyEnvironment: "seaside",
  equipments: ["Jardin", "WiFi", "TV"],
  carAnswered: false,
  handover: "",
};

describe("DEP4, ce qui est demandé", () => {
  it("ne repose aucune question déjà répondue", () => {
    const plan = planStory(base);
    const rex = plan.pets.find((p) => p.pet.id === "rex")!;
    const resa = plan.pets.find((p) => p.pet.id === "resa")!;
    expect(rex).toMatchObject({ alone: true, walk: true, activity: true, care: true });
    expect(resa).toMatchObject({ alone: true, walk: false, activity: false, care: true });
    expect(plan.equipments).toBe(false);
    expect(plan.knownEquipments).toEqual(["Jardin", "WiFi"]);
    expect(plan.knownEnvironments).toEqual(["campagne"]);
    expect(plan.screens).toEqual(["animaux", "maison", "garde"]);
  });

  it("une journée déjà décrite garde son texte", () => {
    const plan = planStory({ ...base, dailyRoutine: "Rex sort matin et soir, Resa dort sur le canapé toute la journée." });
    expect(plan.tasks).toBe(false);
    expect(plan.meals).toBe(false);
  });

  it("rien à demander : aucun écran", () => {
    const plan = planStory({
      pets: [], dailyRoutine: "x".repeat(60), sitEnvironments: ["mer"], ownerEnvironments: [], propertyEnvironment: null,
      equipments: ["Jardin"], carAnswered: true, handover: "Le jour du départ",
    });
    expect(plan.count).toBe(0);
    expect(plan.screens).toEqual([]);
  });

  it("le logement sert de repli quand le profil ne dit rien (seaside donne mer)", () => {
    expect(planStory({ ...base, ownerEnvironments: [] }).knownEnvironments).toEqual(["mer"]);
  });
});

describe("DEP4, texte écrit pour les gardiens", () => {
  it("phrases neutres, affirmatives, seulement les faits choisis", () => {
    const plan = planStory(base);
    const a = emptyAnswers(plan);
    a.pets.rex = { alone: "6h", walk: "1h", activity: "sportive", care: "aucun" };
    a.pets.resa = { alone: "all_day", care: "traitement", careNote: "Un comprimé le matin, dans sa pâtée." };
    a.meals = "Matin et soir";
    a.tasks = ["Arroser les plantes", "Relever le courrier"];
    a.handover = "Le jour du départ";
    const text = composeRoutine(plan, a);
    expect(text).toBe(
      "Rex supporte la solitude jusqu'à six heures et sort une heure par jour, tempérament sportif. "
      + "Resa supporte la solitude toute la journée ; un comprimé le matin, dans sa pâtée. "
      + "Repas matin et soir. Pendant la garde : arroser les plantes et relever le courrier. "
      + "Remise des clés : le jour du départ.",
    );
    expect(text).not.toMatch(/(^|\s)(ne|n.|pas|jamais)\s|—|–/);
  });

  it("la maison dit les environnements et ce qu'il y a sur place", () => {
    const a = emptyAnswers(planStory(base));
    a.environments = ["ville", "mer"];
    a.equipments = ["Jardin", "WiFi"];
    a.car = false;
    expect(composeHouseLine(a)).toBe("La maison : ville et bord de mer, avec jardin et WiFi. Tout se fait à pied ou en bus.");
  });
});

describe("DEP4, enchaînement après la publication", () => {
  it("passe par /sits/:id/raconter, sauf dans l'arrivée d'un nouveau compte", () => {
    expect(storyTarget("abc", "/dashboard?publiee=abc")).toBe("/sits/abc/raconter?next=%2Fdashboard%3Fpubliee%3Dabc");
    expect(storyTarget("abc", "/arrivee/affinites?sit=abc")).toBe("/arrivee/affinites?sit=abc");
    const src = readFileSync("src/pages/CreateSit.tsx", "utf8");
    expect(src).toContain("navigate(storyTarget(sitId, target))");
    expect(legacyAppSource()).toContain('path="/sits/:id/raconter"');
  });
});

describe("DEP4, motif en une touche (express)", () => {
  it("remplace une phrase proposée, jamais un texte du membre", () => {
    expect(REASON_CHIPS.map((c) => c.label)).toEqual(["Vacances", "Fêtes en famille", "Travail", "Un proche à aider", "Autre"]);
    expect(reasonIsReplaceable("", ALL_EXPRESS_REASONS)).toBe(true);
    expect(reasonIsReplaceable("Nous partons quelques jours.", ALL_EXPRESS_REASONS)).toBe(true);
    expect(reasonIsReplaceable("Nous passons les fêtes en famille.", ALL_EXPRESS_REASONS)).toBe(true);
    expect(reasonIsReplaceable("Mariage de ma sœur à Biarritz.", ALL_EXPRESS_REASONS)).toBe(false);
    const src = readFileSync("src/components/sits/create/CreateSitExpress.tsx", "utf8") + readFileSync("src/components/sits/create/ExpressTextFields.tsx", "utf8");
    expect(src).toContain('data-testid="express-reason-chips"');
    expect(src).toContain('"sits_express_reason_chip"');
    // DEP4 : le curseur va au premier champ de la carte visée.
    expect(src).toContain('querySelector<HTMLElement>("input:not([type=hidden]), textarea, button")');
  });
});

// ----- Rendu de la page -----
const updates: Array<{ table: string; patch: Record<string, unknown> }> = [];
const tableData: Record<string, unknown> = {};
function chain(table: string) {
  const q: any = {
    select: () => q, eq: () => q, order: () => Promise.resolve({ data: tableData[table], error: null }),
    maybeSingle: () => Promise.resolve({ data: tableData[table], error: null }),
    update: (patch: Record<string, unknown>) => { updates.push({ table, patch }); return { eq: () => Promise.resolve({ error: null }) }; },
  };
  return q;
}
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: (t: string) => chain(t) } }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "u1" } }) }));
let mobile = true;
vi.mock("@/hooks/use-mobile", () => ({ useIsMobile: () => mobile }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));
vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn(async () => undefined) }));

import SitStory from "@/pages/SitStory";

const Where = () => { const l = useLocation(); return <p data-testid="where">{l.pathname}{l.search}</p>; };
const renderStory = () => render(
  <MemoryRouter initialEntries={["/sits/s1/raconter?next=%2Fdashboard%3Fpubliee%3Ds1"]}>
    <Routes>
      <Route path="/sits/:id/raconter" element={<SitStory />} />
      <Route path="*" element={<Where />} />
    </Routes>
  </MemoryRouter>,
);

describe("DEP4, page « Racontez la journée »", () => {
  beforeEach(() => {
    updates.length = 0;
    tableData.sits = { id: "s1", user_id: "u1", title: "Garde de Rex et Resa", daily_routine: null, environments: [], property_id: "p1" };
    tableData.properties = { id: "p1", environment: null, equipments: [], car_required_answered_at: null };
    tableData.pets = base.pets;
    tableData.owner_profiles = { environments: [], handover_preference: null };
  });

  it("téléphone : trois écrans, Bord de mer proposé, écritures dans les champs existants", async () => {
    mobile = true;
    renderStory();
    await screen.findByText("Racontez la journée de Rex et Resa");
    fireEvent.click(screen.getAllByRole("button", { name: "6 h" })[0]);
    fireEvent.click(screen.getByRole("button", { name: "Matin et soir" }));
    expect(screen.getByTestId("story-count").textContent).toContain("2 réponses");
    fireEvent.click(screen.getByRole("button", { name: "Suivant : la maison" }));
    expect(screen.getByTestId("sit-story").getAttribute("data-screen")).toBe("maison");
    fireEvent.click(screen.getByTestId("story-env-mer"));
    fireEvent.click(screen.getByRole("button", { name: "Jardin" }));
    fireEvent.click(screen.getByRole("button", { name: "Tout se fait à pied ou en bus" }));
    fireEvent.click(screen.getByRole("button", { name: "Suivant : pendant la garde" }));
    fireEvent.click(screen.getByRole("button", { name: "Arroser les plantes" }));
    expect(screen.getByTestId("story-preview-text").textContent).toContain("Pendant la garde : arroser les plantes.");
    fireEvent.click(screen.getByRole("button", { name: "Ajouter à mon annonce" }));
    await waitFor(() => expect(screen.getByTestId("where").textContent).toBe("/dashboard?publiee=s1"));
    const sit = updates.find((u) => u.table === "sits")!.patch;
    expect(sit.environments).toEqual(["mer"]);
    expect(String(sit.daily_routine)).toContain("Repas matin et soir.");
    expect(updates.find((u) => u.table === "pets")!.patch).toEqual({ alone_duration: "6h" });
    expect(updates.find((u) => u.table === "properties")!.patch).toMatchObject({ equipments: ["Jardin"], car_required: false });
    expect(updates.find((u) => u.table === "owner_profiles")!.patch).toEqual({ environments: ["mer"] });
  });

  it("« Plus tard » passe à la suite sans rien écrire", async () => {
    mobile = true;
    renderStory();
    await screen.findByText("Racontez la journée de Rex et Resa");
    fireEvent.click(screen.getByRole("button", { name: "Plus tard" }));
    await waitFor(() => expect(screen.getByTestId("where").textContent).toBe("/dashboard?publiee=s1"));
    expect(updates).toHaveLength(0);
  });

  it("tout est connu : la page passe directement à la suite", async () => {
    tableData.sits = { id: "s1", user_id: "u1", title: "t", daily_routine: "x".repeat(60), environments: ["mer"], property_id: "p1" };
    tableData.properties = { id: "p1", environment: null, equipments: ["Jardin"], car_required_answered_at: "2026-12-01" };
    tableData.pets = [];
    tableData.owner_profiles = { environments: ["mer"], handover_preference: "Le jour du départ" };
    renderStory();
    await waitFor(() => expect(screen.getByTestId("where").textContent).toBe("/dashboard?publiee=s1"));
  });

  it("annonce d'un autre membre : aucune question", async () => {
    tableData.sits = { id: "s1", user_id: "autre", title: "t", daily_routine: null, environments: [], property_id: "p1" };
    renderStory();
    await waitFor(() => expect(screen.getByTestId("where").textContent).toBe("/dashboard?publiee=s1"));
  });

  it("ordinateur : une page avec l'annonce en direct", async () => {
    mobile = false;
    renderStory();
    await screen.findByText("Votre annonce, en direct");
    expect(screen.getByTestId("sit-story").getAttribute("data-screen")).toBe("all");
    expect(screen.getByTestId("story-environments")).toBeTruthy();
    expect(screen.getByTestId("story-tasks")).toBeTruthy();
  });
});

describe("DEP4b, recette en ligne du 16/12", () => {
  it("compteur accordé, environnements repris non comptés", async () => {
    const { answeredLine, answeredCount, emptyAnswers: ea, planStory: ps } = await import("@/lib/sitStory");
    expect(answeredLine(1)).toBe("1 réponse ajoutée");
    expect(answeredLine(3)).toBe("3 réponses ajoutées");
    const plan = ps({ ...base, sitEnvironments: [], ownerEnvironments: ["ville"] });
    const a = ea(plan);
    expect(a.environments).toEqual(["ville"]);
    expect(answeredCount(plan, a)).toBe(0);
    a.environments = ["ville", "mer"];
    expect(answeredCount(plan, a)).toBe(1);
  });
  it("écran de tâche : sans barre du bas, titre d'onglet, fil d'Ariane lisible, deux colonnes au plus", () => {
    const src = readFileSync("src/pages/SitStory.tsx", "utf8");
    expect(src).toContain("useHideBottomNav(true)");
    expect(src).toContain('"Racontez la journée | Guardiens"');
    expect(src).toContain('data-testid="story-later"');
    expect(src).toContain("lg:columns-2");
    expect(src).not.toContain("xl:columns-3");
    expect(readFileSync("src/components/layout/Breadcrumbs.tsx", "utf8")).toContain('raconter: "La journée"');
  });
});
