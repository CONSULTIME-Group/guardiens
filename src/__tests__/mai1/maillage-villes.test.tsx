import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { readFileSync } from "node:fs";

vi.mock("@/components/city/CitySittersGrid", () => ({ default: () => null }));
vi.mock("@/hooks/useCitySitters", () => ({ useCitySitters: () => ({ data: [] }) }));
vi.mock("@/components/city/CityOtherWays", () => ({ default: () => null }));
vi.mock("@/components/city/CityGroups", () => ({ default: () => null }));
vi.mock("@/components/seo/NearbyCityLinks", () => ({ default: () => null }));
vi.mock("@/components/seo/PageBreadcrumb", () => ({ default: () => null }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: null }) }));
vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));

import CityPilotV2Body from "@/components/city/CityPilotV2Body";
import { DEPARTMENT_BREEDS, breedsForDepartment, pickCityArticles } from "@/data/cityLinks";
import { breedFicheHref, fichesForArticle } from "@/data/breedLinks";
import { mergedBreedTarget } from "@/lib/breedFicheMerges.js";

const show = (departmentCode: string | null, articles: { slug: string; title: string }[] = []) =>
  render(
    <MemoryRouter>
      <CityPilotV2Body
        page={{ slug: "lyon", city: "Lyon", department: "Rhône", h1_title: "Lyon" }}
        intro="Le home sitting à Lyon"
        guide={null}
        faq={[]}
        editorial={null}
        departmentCode={departmentCode}
        departmentPage={null}
        cityGuide={null}
        articles={articles}
      />
    </MemoryRouter>,
  );

describe("MAI1 : maillage des pages villes", () => {
  it("relie les articles de la ville et les fiches du département", () => {
    show("69", [{ slug: "pet-sitting-lyon-guide-complet", title: "Pet-sitting à Lyon" }]);
    expect(within(screen.getByTestId("city-v2-articles")).getByRole("link").getAttribute("href")).toBe(
      "/actualites/pet-sitting-lyon-guide-complet",
    );
    const breeds = screen.getByTestId("city-v2-breeds");
    expect(within(breeds).getByRole("heading").textContent).toBe("Les animaux des annonces dans le Rhône");
    expect(within(breeds).getByText("Chat européen")).toBeTruthy();
    const hrefs = within(breeds).getAllByRole("link").map((a) => a.getAttribute("href"));
    for (const b of breedsForDepartment("69")) expect(hrefs).toContain(breedFicheHref(b));
  });

  it("ne montre aucun bloc vide", () => {
    show("10");
    expect(screen.queryByTestId("city-v2-articles")).toBeNull();
    expect(screen.queryByTestId("city-v2-breeds")).toBeNull();
    expect(breedsForDepartment(null)).toEqual([]);
  });

  it("six fiches au plus, sans doublon ni fiche redirigée", () => {
    for (const refs of Object.values(DEPARTMENT_BREEDS)) {
      expect(refs.length).toBeGreaterThan(0);
      expect(refs.length).toBeLessThanOrEqual(6);
      expect(new Set(refs.map(breedFicheHref)).size).toBe(refs.length);
      for (const r of refs) if (r.species !== "bird") expect(mergedBreedTarget(r.species, r.breed)).toBeNull();
    }
  });

  it("trois articles, le guide de la ville d'abord", () => {
    const rows = [
      { slug: "a", title: "a", category: "vie_locale", published_at: "2026-06-01" },
      { slug: "b", title: "b", category: "guide_local", published_at: "2026-03-01" },
      { slug: "c", title: "c", category: "guide_ville", published_at: "2026-01-01" },
      { slug: "d", title: "d", category: "conseil_proprio", published_at: "2026-02-01" },
    ];
    expect(pickCityArticles(rows).map((r) => r.slug)).toEqual(["c", "d", "b"]);
  });

  it("CityPage transmet les articles aux deux chemins, sans noindex", () => {
    const src = readFileSync("src/pages/CityPage.tsx", "utf8");
    expect(src.match(/articles=\{relatedArticles\}/g)).toHaveLength(2);
    expect(src).toContain('.not("noindex", "is", true)');
    // Un article redirigé reste publié en base : il ne reçoit aucun lien.
    expect(src).toMatch(/pickCityArticles\(rows\.filter\(\(a\) => !moved\.has\(a\.slug\)\)\)/);
  });

  it("le jardin des Chartreux ne mène pas au chat chartreux", () => {
    expect(fichesForArticle("garde-animaux-croix-rousse-lyon")).toEqual([]);
  });
});
