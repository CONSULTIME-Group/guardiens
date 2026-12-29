/** Lot DEP7 : les liens vers les pages département. */
import { readFileSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import SitDepartmentLink from "@/components/seo/SitDepartmentLink";

const show = (code: string | null) => render(<MemoryRouter><SitDepartmentLink code={code} /></MemoryRouter>);

describe("DEP7", () => {
  it("une annonce mène à son département", () => {
    show("83");
    expect(screen.getByRole("link", { name: "Faire garder sa maison dans le Var" })).toHaveAttribute("href", "/departement/var");
  });
  it("rien sans code français", () => {
    expect(show(null).container).toBeEmptyDOMElement();
    expect(show("987").container).toBeEmptyDOMElement();
  });
  it("guides et fil d'Ariane reliés, phrase non établie retirée", () => {
    const read = (p: string) => readFileSync(p, "utf8");
    expect(read("src/pages/GuideDetail.tsx")).toContain('data-testid="guide-department-link"');
    expect(read("src/pages/DepartmentPage.tsx")).toContain('{ label: "Départements", href: "/departement" }');
    // Code ou nom en base : le guide est trouvé sous les deux formes.
    expect(read("src/pages/DepartmentPage.tsx")).toContain('.in("department", [page!.department, deptCode]');
    expect(read("src/pages/GuideDetail.tsx")).not.toContain("slugify(guide.department)");
    expect(read("src/pages/DepartmentsIndex.tsx")).not.toContain("gardes réelles");
  });
});
