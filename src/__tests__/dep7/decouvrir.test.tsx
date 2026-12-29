import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import DepartmentDiscover from "@/components/seo/DepartmentDiscover";
import { DEPARTMENT_DISCOVER } from "@/data/departmentDiscover";

describe("DEP8, ce qui donne envie de venir garder", () => {
  it("affiche la fiche relue avec ses sources", () => {
    render(<DepartmentDiscover slug="dordogne" deptIn="en Dordogne" />);
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Ce qui donne envie de venir garder en Dordogne");
    expect(screen.getAllByRole("link").length).toBe(DEPARTMENT_DISCOVER.dordogne.sources.length);
  });
  it("reste absent sans fiche", () => {
    const { container } = render(<DepartmentDiscover slug="indre" deptIn="dans l'Indre" />);
    expect(container).toBeEmptyDOMElement();
  });
});
