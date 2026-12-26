import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { CITIES } from "@/data/cities";
import { staticRoutes as SITE_ROUTES } from "@/data/siteRoutes";
import { HUB_DESCRIPTION, HUB_FAQ, HUB_H1, HUB_TITLE, hubCities, hubJsonLd, hubSearchHref, hubTopCities, nearbyLabel, openSitsLabel, sittersLabel } from "@/lib/houseSittingHub";

let handler: (name: string, head: boolean) => { data?: unknown; count?: number | null; error: unknown };
vi.mock("@/integrations/supabase/client", () => {
  const query = (name: string) => {
    let head = false;
    const b: any = new Proxy({}, {
      get: (_t, k: string) => {
        if (k === "then") return (ok: any, ko: any) => Promise.resolve(handler(name, head)).then(ok, ko);
        return (...args: any[]) => { if (k === "select" && args[1]?.head) head = true; return b; };
      },
    });
    return b;
  };
  return { supabase: { from: query, rpc: (name: string) => query(`rpc:${name}`) } };
});
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: null }) }));
vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));
import HouseSittingHub from "@/pages/HouseSittingHub";

const row = (city: string, slug: string, sitter_count: number | null, nearby_sitter_count: number | null, department = "Rhône") => ({ city, slug, department, sitter_count, nearby_sitter_count });
const ROWS = [row("Lyon", "lyon", 71, 120), row("Petitville", "petitville", 1, 1, "Ain"), row("videbourg", "videbourg", 0, 4, "Ain")];
const sit = { id: "s1", slug: "garde-a-pabu", title: "Garde", city: "Pabu", country: "FR", departement_code: "22", start_date: "2027-01-23", end_date: "2027-01-30", created_at: "2026-12-20", user_id: "u1", property_id: null, cover_photo_url: "https://x.test/a.jpg", property: { photos: ["https://x.test/a.jpg"] } };

const show = () =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter initialEntries={["/house-sitting"]}><HouseSittingHub /></MemoryRouter>
    </QueryClientProvider>,
  );

beforeEach(() => {
  handler = (name, head) => {
    if (name === "seo_city_pages") return { data: ROWS, error: null };
    if (name === "rpc:search_sitter_country_counts") return { data: [{ country: "FR", sitters: 1900 }, { country: "BE", sitters: 20 }], error: null };
    if (name === "public_open_sits") return head ? { count: 31, error: null } : { data: [sit], error: null };
    return { data: [], error: null };
  };
});

describe("page /house-sitting : les chiffres viennent de la base", () => {
  it("affiche les comptes lus : villes, total des gardiens, gardes ouvertes", async () => {
    show();
    const cities = await waitFor(() => { const s = screen.getByTestId("hub-cities"); within(s).getByText("71 gardiens"); return s; });
    expect(within(cities).getByText("120 autres à proximité")).toBeTruthy();
    expect(within(cities).getByText("1 gardien")).toBeTruthy();
    expect(within(cities).queryByText("Videbourg")).toBeNull();
    await waitFor(() => expect(screen.getByTestId("hub-total").textContent?.replace(/\s/g, " ")).toContain("1 920 gardiens inscrits"));
    await waitFor(() => expect(screen.getAllByText("Voir les 31 gardes ouvertes")).toHaveLength(2));
    expect(within(await screen.findByTestId("hub-houses")).getByText("Pabu, Côtes-d'Armor")).toBeTruthy();
  });

  it("une lecture en échec retire le chiffre et garde les liens des villes", async () => {
    handler = () => ({ data: null, count: null, error: { message: "panne" } });
    show();
    await waitFor(() => expect(screen.queryByTestId("hub-houses")).toBeNull());
    expect(screen.queryByTestId("hub-total")).toBeNull();
    expect(screen.getByTestId("hub-hero").textContent).toContain("Voir les gardes ouvertes");
    expect(screen.getByTestId("hub-cities").textContent).not.toMatch(/\d/);
    expect(screen.getByTestId("hub-all-cities").querySelectorAll('a[href^="/house-sitting/"]')).toHaveLength(CITIES.length);
  });

  it("aucun compte écrit en dur dans la page ni dans ses règles", () => {
    const source = readFileSync("src/pages/HouseSittingHub.tsx", "utf8") + readFileSync("src/lib/houseSittingHub.ts", "utf8");
    const code = source.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");
    expect(code).not.toMatch(/\d[\d\s]*\s+(gardiens?|gardes?|membres?|villes?|maisons?)\b/i);
  });
});

describe("page /house-sitting : liens et recherche", () => {
  it("au téléphone la liste se replie par le style, les liens restent dans le HTML", async () => {
    show();
    const all = screen.getByTestId("hub-all-cities");
    await waitFor(() => expect(all.querySelector('a[href="/house-sitting/petitville"]')).toBeTruthy());
    const toggle = within(all).getByRole("button");
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
  });

  it("la recherche ouvre la page de la ville, sinon les gardiens autour d'elle", () => {
    const cities = hubCities([...ROWS, row("Saint-Denis", "saint-denis", 2, 1), row("Saint-Denis", "saint-denis-reunion", 3, 1)]);
    expect(hubSearchHref(" LYON ", cities)).toBe("/house-sitting/lyon");
    expect(hubSearchHref("Cahors", cities)).toBe("/recherche-gardiens?ville=Cahors");
    expect(hubSearchHref("St Denis", cities)).toBe("/recherche-gardiens?ville=St%20Denis");
  });

  it("l'ancien guide Auvergne-Rhône-Alpes n'est plus proposé par les articles", () => {
    expect(readFileSync("src/components/articles/ArticleRenderer.tsx", "utf8")).not.toContain('"href": "/actualites/house-sitting-auvergne-rhone-alpes"');
  });
});

describe("règles d'affichage et référencement", () => {
  it("classe les villes par nombre de gardiens et accorde les libellés", () => {
    expect(hubTopCities(hubCities(ROWS)).map((c) => c.slug)).toEqual(["lyon", "petitville"]);
    expect([sittersLabel(1), sittersLabel(2), nearbyLabel(1), nearbyLabel(0), nearbyLabel(null)]).toEqual(["1 gardien", "2 gardiens", "1 autre à proximité", null, null]);
    expect([openSitsLabel(null), openSitsLabel(0), openSitsLabel(12)]).toEqual(["Voir les gardes ouvertes", "Voir les gardes ouvertes", "Voir les 12 gardes ouvertes"]);
  });

  it("titre de 60 signes au plus, identique dans la table des routes", () => {
    const route = SITE_ROUTES.find((r) => r.path === "/house-sitting");
    expect(HUB_TITLE.length).toBeLessThanOrEqual(60);
    expect(HUB_DESCRIPTION.length).toBeLessThanOrEqual(160);
    expect([route?.title, route?.metaDescription, route?.h1]).toEqual([HUB_TITLE, HUB_DESCRIPTION, HUB_H1]);
  });

  it("données structurées : villes et questions affichées", () => {
    const [list, faq] = hubJsonLd(hubCities(ROWS)) as any[];
    expect(list.numberOfItems).toBe(list.itemListElement.length);
    expect(faq.mainEntity.map((q: any) => q.name)).toEqual(HUB_FAQ.map((f) => f.q));
  });
});
