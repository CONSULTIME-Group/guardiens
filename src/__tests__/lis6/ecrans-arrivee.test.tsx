import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: null, activeRole: "sitter", refreshProfile: async () => {} }) }));
vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));
vi.mock("@/components/ai/alma/AlmaAvatar", () => ({ default: () => null }));

import { OwnerProfileSummary, summarySub, PROFILE_SECTION_TITLES } from "@/components/look/OwnerProfileSummary";
import HelpsWithLineForm, { LOOK_LINE_CTA, LOOK_LINE_TITLE } from "@/components/entraide/HelpsWithLineForm";
import { OWNER_ANIMALS_PATH, OWNER_PROFILE_PATH } from "@/lib/lookDashboard";

const read = (p: string) => readFileSync(p, "utf8");

describe("LIS6 · liens du tableau de bord", () => {
  it("animaux et profil mènent à deux écrans différents", () => {
    expect(OWNER_ANIMALS_PATH).toBe("/owner-profile?section=animals");
    expect(OWNER_PROFILE_PATH).toBe("/owner-profile");
    expect(OWNER_ANIMALS_PATH).not.toBe(OWNER_PROFILE_PATH);
  });
  it("le score du tableau de bord reprend les savoir-faire du profil gardien, comme la page", () => {
    const src = read("src/hooks/useProfileCompletionMissing.ts");
    expect(src).toContain("sitterForSkills");
    expect(src).toMatch(/op\?\.competences\?\.length \? op\.competences : \(sitterForSkills as any\)\?\.competences/);
  });
});

describe("LIS6 · profil en sommaire", () => {
  const sections = [
    { id: "identity", complete: true, missingLabels: [] },
    { id: "housing", complete: false, missingLabels: ["Type de logement"] },
    { id: "animals", complete: true, missingLabels: [] },
    { id: "rules", complete: false, optional: true, missingLabels: [] },
    { id: "gallery", complete: true, missingLabels: [] },
  ];
  it("une ligne par rubrique, ce qui manque écrit en clair, une rubrique ouverte au toucher", () => {
    const onOpen = vi.fn();
    render(
      <MemoryRouter>
        <OwnerProfileSummary firstName="Jérémie" city="Lyon" score={90} sections={sections} petNames={["Rex", "Resa"]} galleryCount={4} publicUrl="/gardiens/u1" onSavePhoto={async () => null} onOpen={onOpen} />
      </MemoryRouter>,
    );
    expect(screen.getByText("Lyon · 1 rubrique à compléter")).toBeTruthy();
    expect(screen.getByText("À compléter : type de logement")).toBeTruthy();
    expect(screen.getByText("4 photos")).toBeTruthy();
    fireEvent.click(screen.getByTestId("profile-summary-animals"));
    expect(onOpen).toHaveBeenCalledWith("animals");
  });
  it("recette : prénom mis en forme, une rubrique sans manque compte comme faite", () => {
    render(
      <MemoryRouter>
        <OwnerProfileSummary firstName="jeremie" city="Lyon" score={100} sections={[{ id: "skills", complete: false, missingLabels: [] }]} petNames={[]} galleryCount={0} publicUrl="/gardiens/u1" onSavePhoto={async () => null} onOpen={() => {}} />
      </MemoryRouter>,
    );
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Jeremie");
    expect(screen.getByText("Lyon · profil complet")).toBeTruthy();
  });
  it("chaque rubrique du profil a son titre de tâche", () => {
    for (const id of ["identity", "housing", "animals", "rules", "communication", "skills", "gallery"]) {
      expect(PROFILE_SECTION_TITLES[id]).toBeTruthy();
    }
    expect(summarySub("skills", [], { petNames: [], galleryCount: 0 })).toBe("Ce que vous proposez aux gens du coin");
  });
  it("la page passe en sommaire au téléphone avec l'allure, une rubrique par écran ensuite", () => {
    const src = read("src/pages/OwnerProfile.tsx");
    expect(src).toContain("const lookPhone = isMobile && isLookOn();");
    expect(src).toContain("const summaryMode = lookPhone && !sectionParam && !focusParam;");
    expect(src).toContain("<ProfileSectionHeader");
    expect(src).toContain("{nextSection && !lookPhone && (");
    expect(src).toContain("if (dirty && !(await handleSave())) return;");
  });
});

describe("LIS6 · carte d'entraide", () => {
  const renderLook = () =>
    render(
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter>
          <HelpsWithLineForm firstName="jeremie" city="LYON" look onSave={async () => ({ ok: true })} source="session" />
        </MemoryRouter>
      </QueryClientProvider>,
    );
  it("dit à quoi sert la phrase avant le champ, montre la carte en direct, un seul bouton peint", () => {
    renderLook();
    expect(screen.getByText(LOOK_LINE_TITLE)).toBeTruthy();
    expect(screen.getByText(/Les membres près de chez vous vous écrivent/)).toBeTruthy();
    const field = screen.getByRole("textbox");
    fireEvent.change(field, { target: { value: "Une partie de belote" } });
    expect(screen.getByTestId("helps-line-preview").textContent).toContain("Une partie de belote");
    const cta = screen.getByRole("button", { name: LOOK_LINE_CTA });
    expect(cta.getAttribute("data-look-btn")).toBe("pinceau");
    expect(screen.getByRole("link", { name: /Entraide/ }).getAttribute("href")).toBe("/petites-missions");
    expect(read("src/components/entraide/HelpsWithLineForm.tsx")).toContain("bottom-[calc(var(--bottom-nav-h,0px)+var(--cookie-banner-h,0px))]");
  });
});

describe("LIS6 · coup de main, étape 1", () => {
  it("une question, un champ, des sujets, Alma derrière un lien, sans barre d'étapes au-dessus", () => {
    const src = read("src/pages/CreateSmallMission.tsx");
    // Lot PUBL2 : la même page au téléphone et à l'ordinateur, le sujet se lit dans la phrase.
    expect(src).toContain('data-testid="need-ideas"');
    expect(src).toContain("{almaOpen ? (");
    // Lot DEP-E1 : plus aucune barre collante en haut ; l'avancement vit dans la page.
    expect(src).toContain("step={{ at: step, of: LAST_STEP");
    expect(src).toContain("|| inferMissionCategory(title, description)");
  });
});
