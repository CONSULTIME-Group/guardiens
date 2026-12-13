import { describe, it, expect, vi } from "vitest";
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

vi.mock("@/components/keys/Carnet", () => ({
  useCarnet: () => ({ enabled: true, grade: { level: 2, commune: "Lyon" }, user: { id: "u1" } }),
}));
vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));

import { AussiPourVous, aussiRows, AUSSI_TITLE } from "@/components/look/AussiPourVous";
import { gradeTitle } from "@/lib/keysGrades";
import { existsSync } from "node:fs";

/**
 * Lot LIS2 (13/12/2026, « Ok go » de Jérémie) : derrière l'aperçu ?pinceau=1,
 * tableau de bord « une carte, une action », /annonces « le contenu d'abord »,
 * et les liens d'action ronds écrits à la main passés au coup de pinceau.
 */
const root = resolve(__dirname, "../../..");
const read = (p: string) => readFileSync(resolve(root, p), "utf8");

describe("LIS2 · Aussi pour vous", () => {
  const todos = [
    { key: "messages", label: "Messages à lire", to: "/messages", count: 3 },
    { key: "helps", label: "Votre phrase d'entraide", to: "/ma-ligne" },
  ];

  it("les tâches d'abord, puis le coup de main avec les personnes prêtes à aider", () => {
    const rows = aussiRows({ todos, helpersCount: 12, radiusKm: 30, hasActiveMission: false });
    expect(rows.map((r) => r.key)).toEqual(["messages", "helps", "coup-de-main"]);
    expect(rows[2].sub).toBe("12 personnes prêtes à aider à moins de 30 km");
    expect(rows[2].to).toBe("/petites-missions/creer");
    expect(aussiRows({ todos: [], helpersCount: 1, radiusKm: 10, hasActiveMission: false })[0].sub).toBe("1 personne prête à aider à moins de 10 km");
  });

  it("un coup de main en cours garde sa carte : la ligne ne se répète pas", () => {
    expect(aussiRows({ todos, helpersCount: 12, radiusKm: 30, hasActiveMission: true }).map((r) => r.key)).toEqual(["messages", "helps"]);
  });

  it("rend le titre, les lignes et le centre de récompenses avec le grade", () => {
    const rows = aussiRows({ todos, helpersCount: 0, radiusKm: 30, hasActiveMission: false });
    const { getByText, getByTestId } = render(<MemoryRouter><AussiPourVous rows={rows} /></MemoryRouter>);
    expect(getByText(AUSSI_TITLE)).toBeTruthy();
    expect(getByTestId("aussi-messages").getAttribute("href")).toBe("/messages");
    expect(getByText("3")).toBeTruthy();
    expect(getByTestId("aussi-recompenses").getAttribute("href")).toBe("/recompenses");
    expect(getByText(gradeTitle(2, "Lyon"))).toBeTruthy();
  });

  it("branché au téléphone des deux tableaux de bord, seulement avec l'allure", () => {
    for (const f of ["src/components/dashboard/OwnerDashboard.tsx", "src/components/dashboard/SitterDashboard.tsx"]) {
      const s = read(f);
      expect(s).toContain("const lookPhone = !isDesktopRail && isLookOn();");
      expect(s).toContain("{!lookPhone && storyTodos.length > 0 && (");
      expect(s).toContain("{(!lookPhone || !!myActiveMission) && (");
      expect(s).toContain("{!isDesktopRail && (lookPhone ? (");
      expect(s).toContain(") : keysBlock)}");
    }
  });
});

describe("LIS2 · /annonces, le contenu d'abord", () => {
  const s = read("src/components/search/SearchSitter.tsx");

  it("au téléphone : la ville et « Filtres » en tête, le reste replié", () => {
    expect(s).toContain('const lookBar = isMobile && tab === "sits" && isLookOn();');
    expect(s).toContain('data-testid="look-search-bar"');
    expect(s).toContain('emptyLabel="Choisir ma ville"');
    expect(s).toContain("(lookBar && !mobileFiltersOpen) ? \"hidden\" : \"\"");
    // Un seul sélecteur de lieu monté (le portail du popover s'ouvrait en double).
    expect(s).toContain("{isMobile && !lookBar && (");
  });

  it("« Carte » quitte la photo de la première annonce pour la ligne du compte", () => {
    expect(s).toContain('data-testid="look-view-toggle"');
    expect(s).toContain("availableSitsCount > 0 && !lookBar && (");
  });

  it("l'en-tête se resserre au téléphone, le titre et la phrase restent", () => {
    const p = read("src/pages/PublicListings.tsx");
    expect(p).toContain("data-look-listings-head");
    expect(p.match(/data-look-hide-phone/g)?.length).toBe(3);
    expect(p).toContain('{t("public_listings.h1")}');
    expect(p).toContain('{t("public_listings.subtitle_short")}');
    const css = read("src/index.css");
    expect(css).toMatch(/@media \(max-width: 767px\) \{\s*html\[data-look="pinceau"\] \[data-look-hide-phone\]/);
  });
});

describe("LIS2b · une seule star par écran", () => {
  it("aucun repérage automatique : le pinceau va à l'action principale désignée à la main", () => {
    expect(existsSync(resolve(root, "src/lib/lookAutoTag.ts"))).toBe(false);
    expect(read("src/main.tsx")).not.toContain("lookAutoTag");
  });
});
