import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import DepartmentDiscover from "@/components/seo/DepartmentDiscover";
import { DEPARTMENT_DISCOVER } from "@/data/departmentDiscover";

const show = (slug: string) => render(<MemoryRouter><DepartmentDiscover slug={slug} deptIn="en Dordogne" publishHref="/inscription" /></MemoryRouter>);

describe("DEP8, passer une garde dans le département", () => {
  it("affiche la fiche relue avec ses sources et le lien vers l'annonce", () => {
    show("dordogne");
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Passer une garde en Dordogne");
    expect(screen.getByRole("link", { name: "Écrire mon annonce" })).toHaveAttribute("href", "/inscription");
    for (const s of DEPARTMENT_DISCOVER.dordogne.sources) expect(screen.getByRole("link", { name: s.label })).toHaveAttribute("href", s.url);
  });
  it("reste absent sans fiche", () => {
    expect(show("indre").container).toBeEmptyDOMElement();
  });
  it("chaque fiche est complète, propre à son département, et suit la charte", () => {
    const seen = new Set<string>();
    for (const d of Object.values(DEPARTMENT_DISCOVER)) {
      expect(d.dogs.walks.length).toBeGreaterThanOrEqual(4);
      expect(d.dogs.rules.length).toBeGreaterThanOrEqual(2);
      expect(d.see.length).toBe(6);
      expect(d.taste.length).toBe(6);
      expect(d.seasons.length).toBe(3);
      expect(d.sources.every((s) => s.url.startsWith("https://"))).toBe(true);
      expect(JSON.stringify(d)).not.toMatch(/[\u2013\u2014]|voisin/i);
      for (const i of [...d.dogs.walks, ...d.see, ...d.taste]) { expect(seen.has(i.name)).toBe(false); seen.add(i.name); }
      expect(seen.has(d.example)).toBe(false);
      seen.add(d.example);
    }
  });
});
