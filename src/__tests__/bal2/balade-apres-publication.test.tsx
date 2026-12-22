/**
 * Lot BAL2 (22/12/2026) : « La balade préférée de … » ouvre « Racontez la
 * journée », et les nouveaux comptes y passent à la fin de leur arrivée.
 */
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { afterN1 } from "@/lib/arrival";
import { planStory, type StoryInput } from "@/lib/sitStory";
import { storyThenSit } from "@/lib/sitStoryRoute";

const dog = { id: "o", name: "OSLO", species: "dog", alone_duration: "6h", walk_duration: "1h", activity_level: "calm", medication: "x", special_needs: null };
const full: StoryInput = {
  pets: [dog], dailyRoutine: "x".repeat(60), sitEnvironments: ["ville"], ownerEnvironments: ["ville"], propertyEnvironment: null,
  equipments: ["Jardin"], carAnswered: true, handover: "Le jour du départ",
};

const m = vi.hoisted(() => ({ walk: null as unknown, fail: false, save: vi.fn(), tables: {} as Record<string, unknown>, mobile: true }));
const chain = (t: string) => {
  const q: Record<string, unknown> = {};
  Object.assign(q, {
    select: () => q, eq: () => q, order: async () => ({ data: m.tables[t] }), maybeSingle: async () => ({ data: m.tables[t] }),
    update: () => ({ eq: async () => ({ error: null }) }),
  });
  return q;
};
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: (t: string) => chain(t) } }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "u1" } }) }));
vi.mock("@/hooks/use-mobile", () => ({ useIsMobile: () => m.mobile }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));
vi.mock("@/hooks/useKeysGrades", () => ({ useKeysEnabled: () => ({ enabled: true }) }));
vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn(async () => undefined) }));
vi.mock("@/components/walks/WalkStartMap", () => ({ default: () => <div data-testid="map" /> }));
vi.mock("@/lib/walkGuide", async (o) => ({
  ...(await o<typeof import("@/lib/walkGuide")>()),
  fetchWalkGuides: async () => [{ slug: "lyon", city: "Lyon", latitude: 45.76, longitude: 4.84 }],
  fetchWalkHome: async () => ({ city: "Lyon", latitude: 45.76, longitude: 4.84 }),
}));
vi.mock("@/lib/walks", async (o) => ({
  ...(await o<typeof import("@/lib/walks")>()),
  fetchPropertyWalk: async () => { if (m.fail) throw new Error("muet"); return m.walk; },
  fetchStartPlaces: async () => [{ id: "p1", name: "Parc de la Tête d'Or", category: "general_park", latitude: 45.77, longitude: 4.85, detail: null }],
  saveDogWalk: m.save,
}));
import SitStory from "@/pages/SitStory";

const Where = () => <p data-testid="where">{useLocation().pathname}</p>;
const show = () => render(
  <MemoryRouter initialEntries={["/sits/s1/raconter?next=%2Fsits%2Fs1"]}>
    <Routes><Route path="/sits/:id/raconter" element={<SitStory />} /><Route path="*" element={<Where />} /></Routes>
  </MemoryRouter>,
);

describe("quand la question se pose", () => {
  it("une annonce avec chien, sans balade connue", () => {
    expect(planStory({ ...full, dogWalkKnown: false }).screens).toEqual(["balade"]);
    expect(planStory({ ...full, dogWalkKnown: true }).count).toBe(0);
    expect(planStory(full).dogWalk).toBe(false);
    expect(planStory({ ...full, pets: [{ ...dog, species: "cat" }], dogWalkKnown: false }).dogWalk).toBe(false);
  });
  it("un nouveau compte y passe avant de voir son annonce", () => {
    expect(storyThenSit("s1")).toBe("/sits/s1/raconter?next=%2Fsits%2Fs1");
    expect(afterN1({ flow: "owner", sit: "s1", aide: false } as Parameters<typeof afterN1>[0])).toBe(storyThenSit("s1"));
  });
});

describe("l'écran", () => {
  beforeEach(() => {
    m.walk = null; m.fail = false; m.mobile = true; m.save.mockReset().mockResolvedValue({});
    m.tables = {
      sits: { id: "s1", user_id: "u1", title: "Garde d'Oslo", daily_routine: null, environments: ["ville"], property_id: "p1", city: "Lyon" },
      properties: { id: "p1", environment: null, equipments: ["Jardin"], car_required_answered_at: "2026-12-01" },
      pets: [dog], owner_profiles: { environments: ["ville"], handover_preference: "Le jour du départ" },
    };
  });
  afterEach(cleanup);

  it("enregistre la balade dès qu'on avance", async () => {
    show();
    expect(await screen.findByText("La balade préférée d'Oslo")).toBeTruthy();
    fireEvent.click(await screen.findByRole("button", { name: "Parc de la Tête d'Or" }));
    fireEvent.click(screen.getByRole("button", { name: /^Suivant/ }));
    expect(await screen.findByText("Choisissez une durée.")).toBeTruthy();
    expect(m.save).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "1 h" }));
    fireEvent.change(screen.getByTestId("story-walk-body"), { target: { value: "Le tour du lac le matin, au calme." } });
    fireEvent.click(await screen.findByTestId("story-walk-share"));
    fireEvent.click(screen.getByRole("button", { name: /^Suivant/ }));
    await waitFor(() => expect(m.save).toHaveBeenCalledTimes(1));
    expect(m.save.mock.calls[0]).toMatchObject(["p1", { city: "Lyon", start_label: "Parc de la Tête d'Or", duration_min: 60, share_in_guide: true }]);
    await waitFor(() => expect(screen.getByTestId("sit-story").getAttribute("data-screen")).toBe("animaux"));
  });

  it("laissée vide, elle se passe sans rien écrire", async () => {
    show();
    await screen.findByText("La balade préférée d'Oslo");
    fireEvent.click(screen.getByRole("button", { name: /^Suivant/ }));
    await waitFor(() => expect(screen.getByTestId("sit-story").getAttribute("data-screen")).toBe("animaux"));
    expect(m.save).not.toHaveBeenCalled();
  });

  it("un refus de la base se lit, et la question peut se passer", async () => {
    m.save.mockRejectedValue(new Error("WALK_START_TOO_CLOSE"));
    show();
    fireEvent.click(await screen.findByRole("button", { name: "Parc de la Tête d'Or" }));
    fireEvent.click(screen.getByRole("button", { name: "1 h" }));
    fireEvent.change(screen.getByTestId("story-walk-body"), { target: { value: "Le tour du lac le matin, au calme." } });
    fireEvent.click(screen.getByRole("button", { name: /^Suivant/ }));
    expect(await screen.findByText(/Choisissez un point public un peu plus loin/)).toBeTruthy();
    fireEvent.click(screen.getByTestId("story-walk-skip"));
    await waitFor(() => expect(screen.getByTestId("sit-story").getAttribute("data-screen")).toBe("animaux"));
  });

  it("balade connue ou lecture muette : la page commence par les animaux", async () => {
    m.fail = true;
    show();
    expect(await screen.findByText("Racontez la journée d'Oslo".replace("d'", "de "))).toBeTruthy();
    expect(screen.queryByTestId("story-dog-walk")).toBeNull();
  });

  it("ordinateur : la balade s'enregistre avec le reste, puis la suite", async () => {
    m.mobile = false;
    show();
    fireEvent.click(await screen.findByRole("button", { name: "Parc de la Tête d'Or" }));
    expect(await screen.findByTestId("story-walk-preview")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "1 h" }));
    fireEvent.change(screen.getByTestId("story-walk-body"), { target: { value: "Le tour du lac le matin, au calme." } });
    fireEvent.click(screen.getByRole("button", { name: "Ajouter à mon annonce" }));
    await waitFor(() => expect(screen.getByTestId("where").textContent).toBe("/sits/s1"));
    expect(m.save).toHaveBeenCalledTimes(1);
  });
});
