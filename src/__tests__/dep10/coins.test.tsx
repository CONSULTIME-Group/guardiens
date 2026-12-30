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
    <DepartmentCorners slug={slug} department="Rhône" deptIn="dans le Rhône" publishHref="/inscription" />
  </MemoryRouter></QueryClientProvider>);
const near = { of: "de Lyon", lat: 1, lng: 2 };

describe("DEP10, confier sa maison coin par coin", () => {
  beforeEach(() => rpc.mockReset().mockResolvedValue({ data: 130, error: null }));

  it("affiche les coins, l'effectif lu en base et le lien vers l'annonce", async () => {
    show("rhone");
    expect(await screen.findByText("130 gardiens inscrits à moins de 30 km de Lyon")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Écrire mon annonce" })).toHaveAttribute("href", "/inscription");
    for (const c of DEPARTMENT_CORNERS.rhone.corners) expect(screen.getByRole("heading", { level: 3, name: c.name })).toBeInTheDocument();
  });
  it("le premier coin est ouvert, les autres se déplient", () => {
    show("rhone");
    const second = screen.getByRole("button", { name: /Déplier : Le Beaujolais/ });
    expect(screen.getByRole("button", { name: /Replier : Lyon/ })).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(second);
    expect(second).toHaveAttribute("aria-expanded", "true");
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
      expect(DEPARTMENT_MAPS[slug]).toBeDefined();
      expect(d.corners.length).toBe(4);
      expect(d.dates.length).toBe(4);
      expect(d.sources.every((s) => s.url.startsWith("https://"))).toBe(true);
      expect(JSON.stringify(d)).not.toMatch(/[\u2013\u2014]|voisin|\d+ gardiens/i);
      for (const t of [d.lead, ...d.corners.flatMap((c) => [c.name, c.dog, c.enjoy, c.write]), ...d.dates.map((x) => x.text)]) { expect(seen.has(t)).toBe(false); seen.add(t); }
    }
  });
});
