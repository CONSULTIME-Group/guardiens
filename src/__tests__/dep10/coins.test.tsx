import { fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const rpc = vi.hoisted(() => vi.fn());
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc } }));

import DepartmentCorners from "@/components/seo/DepartmentCorners";
import { DEPARTMENT_CORNERS } from "@/data/departmentCorners";
import { DEPARTMENT_DISCOVER } from "@/data/departmentDiscover";
import { DEPARTMENT_MAPS } from "@/data/departmentMaps";
import { countAround } from "@/hooks/useCornerSitters";

const show = (slug: string) => render(
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter>
    <DepartmentCorners slug={slug} deptIn="dans le Rhône" publishHref="/inscription" />
  </MemoryRouter></QueryClientProvider>);
const near = { of: "de Lyon", lat: 1, lng: 2 };

describe("DEP10, confier sa maison coin par coin", () => {
  beforeEach(() => rpc.mockReset().mockResolvedValue({ data: 130, error: null }));

  it("garde les quatre coins dans la page, l'effectif lu en base et le lien vers l'annonce", async () => {
    const { container } = show("rhone");
    expect(await screen.findByText("130 gardiens inscrits à moins de 30 km de Lyon")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Écrire mon annonce" })).toHaveAttribute("href", "/inscription");
    for (const c of DEPARTMENT_CORNERS.rhone.corners) expect(container.querySelector(`[data-corner="${c.id}"] h3`)).toHaveTextContent(c.name);
    expect(container.querySelectorAll("[data-corner]:not([hidden])")).toHaveLength(1);
  });
  it("change de coin à la souris et au clavier", () => {
    show("rhone");
    fireEvent.click(screen.getByRole("button", { name: /Le Beaujolais/ }));
    expect(screen.getByRole("heading", { level: 3, name: /Le Beaujolais/ })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { level: 3, name: "Lyon et sa couronne" })).toBeNull();
    expect(screen.getByText("S'il faut une voiture")).toBeInTheDocument();
    fireEvent.keyDown(screen.getByRole("button", { name: /Givors/ }), { key: "Enter" });
    expect(screen.getByRole("button", { name: /Givors/ })).toHaveAttribute("aria-pressed", "true");
  });
  it("les vacances passées disparaissent", () => {
    vi.useFakeTimers({ toFake: ["Date"] }).setSystemTime(new Date("2027-03-10"));
    show("rhone");
    expect(screen.getByText(/^10 au 26 avril 2027/)).toBeInTheDocument();
    vi.setSystemTime(new Date("2027-05-10"));
    show("gironde");
    expect(screen.queryAllByText("Les vacances scolaires")).toHaveLength(1);
    vi.useRealTimers();
  });
  it("élargit à 60 km sous dix gardiens, et se tait si l'effectif reste faible", async () => {
    rpc.mockResolvedValueOnce({ data: 5, error: null }).mockResolvedValueOnce({ data: 24, error: null });
    expect(await countAround(near)).toBe("24 gardiens inscrits à moins de 60 km de Lyon");
    rpc.mockResolvedValue({ data: 2, error: null });
    expect(await countAround(near)).toBeNull();
  });
  it("reste absent sans fiche", () => { expect(show("indre").container).toBeEmptyDOMElement(); });
  it("chaque fiche est complète, unique et suit la charte", () => {
    const seen = new Set<string>();
    for (const [slug, d] of Object.entries(DEPARTMENT_CORNERS)) {
      expect(DEPARTMENT_DISCOVER[slug]).toBeUndefined();
      expect(d.corners.map((c) => c.id).sort()).toEqual(Object.keys(DEPARTMENT_MAPS[slug].zones).sort());
      expect(d.sources.every((s) => s.url.startsWith("https://"))).toBe(true);
      expect(JSON.stringify(d)).not.toMatch(/[\u2013\u2014]|voisin|\d+ gardiens/i);
      for (const c of d.corners) {
        expect([c.see.length, c.table.length, c.write.length]).toEqual([3, 3, 3]);
        expect(c.dog.length).toBeGreaterThan(1);
        // Une information, une seule place : la saison vit dans la frise.
        expect(c.write.join(" ")).not.toMatch(/gel|canicule|volets fermés/i);
        for (const [, t] of [...c.see, ...c.table]) expect(t.length).toBeGreaterThan(20);
        for (const l of c.links) expect(l.to).toMatch(/^\/(guides|house-sitting|actualites)\/[a-z0-9-]+$/);
        for (const t of [c.name, c.intro, c.dogTitle, c.example, ...c.see.flat(), ...c.table.flat()]) { expect(seen.has(t)).toBe(false); seen.add(t); }
      }
    }
  });
});
