/** Lot CLE12 : rendu du bloc du grade pour un compte au grade 1 et pour un grade public. */
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

const state = vi.hoisted(() => ({ level: 1, points: 60, facts: 0, published: true }));

vi.mock("@/components/keys/Carnet", async (orig) => ({
  ...(await orig<typeof import("@/components/keys/Carnet")>()),
  useCarnet: () => ({
    enabled: true,
    user: { id: "u1", firstName: "martine", avatarUrl: null },
    grade: {
      level: state.level, sitter_level: state.level, owner_level: state.level, points: state.points, facts: state.facts,
      families: 1, published: state.published, owner_sits: 0, returning_sitter: false, active_weeks: 2, commune: "Écully", show_grade: true,
    },
  }),
}));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "u1" }, activeRole: "owner" }) }));
vi.mock("@/hooks/useKeysRewards", () => ({ useRewardsSettings: () => ({ showMenagerie: true, showStamps: true, saving: false, loading: false, setSetting: vi.fn() }) }));
vi.mock("@/hooks/useKeysWelcome", () => ({ useKeysWelcome: () => ({ data: null, markSeen: vi.fn() }) }));
vi.mock("@/hooks/useKeysGrades", () => ({ useMyQuests: () => ({ quests: null }), useKeysEnabled: () => ({ enabled: true, loading: false }), useKeysActions: () => null }));
vi.mock("@/hooks/useAdmin", () => ({ useAdmin: () => ({ isAdmin: false, loading: false }) }));
vi.mock("@/hooks/useKeysCoin", () => ({ useMyCoin: () => null }));
vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));

import { GradeHero, Trousseau, WeekSection } from "@/components/keys/Rewards";

describe("CLE12 : bloc du grade", () => {
  it("grade 1 : objectif juste, deux barres, premier geste confirmé à la place de l'aperçu", () => {
    state.level = 1; state.points = 60; state.facts = 0;
    render(<MemoryRouter><GradeHero cards={[]} menagerieLine={null} /></MemoryRouter>);
    expect(screen.getByTestId("carnet-next-line").textContent).toBe("Vos points sont là. Un geste confirmé, et vous devenez Visage connu.");
    expect(screen.getAllByRole("progressbar")).toHaveLength(2);
    expect(screen.getByTestId("first-gesture").textContent).toContain("Votre annonce est en ligne");
    expect(screen.getByRole("link", { name: "Partager une balade" }).getAttribute("href")).toBe("/balades/partager");
    expect(screen.queryByTestId("profile-preview")).toBeNull();
  });

  it("grade 2 : l'aperçu du profil reste, le panneau du premier geste s'efface", () => {
    state.level = 2; state.points = 80; state.facts = 1;
    render(<MemoryRouter><GradeHero cards={[]} menagerieLine={null} /></MemoryRouter>);
    expect(screen.getByTestId("profile-preview")).toBeTruthy();
    expect(screen.queryByTestId("first-gesture")).toBeNull();
  });

  it("trousseau : la liste du téléphone porte les six clés et « Vous »", () => {
    state.level = 1;
    render(<MemoryRouter><Trousseau /></MemoryRouter>);
    const list = screen.getByTestId("grade-ladder-list");
    expect(list.querySelectorAll("li")).toHaveLength(6);
    expect(list.querySelector('[aria-current="step"]')?.textContent).toContain("Nouvelle tête");
  });

  it("cette semaine : sans geste ni défi, l'avis Google tient la section ; une fois fait, rien", () => {
    window.localStorage.clear();
    const { unmount } = render(<MemoryRouter><WeekSection /></MemoryRouter>);
    expect(screen.getByTestId("google-line").textContent).toContain("Guardiens est gratuit");
    unmount();
    window.localStorage.setItem("guardiens_keys_google_line_done", "1");
    render(<MemoryRouter><WeekSection /></MemoryRouter>);
    expect(screen.queryByTestId("rewards-week")).toBeNull();
  });
});
