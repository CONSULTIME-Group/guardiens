/** Lot DEP7 : les liens vers les pages département. */
import { readFileSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import SitDepartmentLink from "@/components/seo/SitDepartmentLink";
import { hasStarted, monthLabel } from "@/components/seo/DepartmentOpenSits";
import { pickPastSits } from "@/components/seo/DepartmentPastSits";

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
  it("gardes passées : aucun lien vers une annonce terminée, titre juste sans garde sur place", () => {
    const src = readFileSync("src/components/seo/DepartmentPastSits.tsx", "utf8");
    expect(src).not.toContain("/annonces/");
    expect(src).toContain('here === 0 ? "Des gardes ont eu lieu tout près"');
  });
  it("gardes passées : le département d'abord, trois au plus, au mois près", () => {
    const g = (id: string, departement_code: string) => ({ id, departement_code, city: null, country: "FR", cover_photo_url: null, month: "2026-08" });
    expect(pickPastSits([g("a", "33"), g("b", "24"), g("c", "33"), g("d", "33"), g("e", "13")], "24", ["33"]).map((s) => s.id)).toEqual(["b", "a", "c"]);
    expect(pickPastSits([g("a", "33")], null, [])).toEqual([]);
    expect(monthLabel("2026-08")).toBe("Août 2026");
    expect(hasStarted({ start_date: "2026-12-20" }, "2026-12-30")).toBe(true);
    expect(hasStarted({ start_date: null }, "2026-12-30")).toBe(false);
  });
});
