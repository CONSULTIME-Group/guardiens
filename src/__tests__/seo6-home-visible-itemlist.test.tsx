import { cleanup, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactElement } from "react";
import LiveListingsStrip from "@/components/landing/LiveListingsStrip";

const fixture = vi.hoisted(() => ({ sits: [] as any[], missions: [] as any[], loading: false }));
vi.mock("@/hooks/useRecentPublishedSits", () => ({
  useRecentPublishedSits: () => ({ data: fixture.sits, isLoading: fixture.loading }),
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {
  from: () => {
    const chain: any = { select: () => chain, eq: () => chain, order: () => chain,
      limit: () => Promise.resolve({ data: fixture.missions }) };
    return chain;
  },
} }));

const sit = (id: string, latitude = 45.75) => ({
  id, slug: `garde-${id}`, title: `Garde ${id}`, city: "Lyon", start_date: null, end_date: null,
  cover_photo_url: null, daily_routine: "", owner: { latitude, longitude: 4.85 },
});
const mission = (id: string) => ({ id, slug: `besoin-${id}`, title: `Besoin ${id}`, city: "Lyon",
  date_needed: null, photos: [], latitude: 45.75, longitude: 4.85 });
const graph = (container: HTMLElement) => {
  const script = container.querySelector('script[type="application/ld+json"]');
  return script ? JSON.parse(script.textContent!) : null;
};
const visiblePaths = (container: HTMLElement) => Array.from(container.querySelectorAll('[data-testid="live-listings-list"] a:not([data-invitation])')).map((a) => a.getAttribute("href"));
const schemaPaths = (container: HTMLElement) => graph(container)?.itemListElement.map((item: any) => new URL(item.url).pathname);

// Lot SSR-D (20/12/2026) : sorties et coups de main lus par useQuery, un client neuf par test.
let client: QueryClient;
const ui = (el: ReactElement) => <QueryClientProvider client={client}><MemoryRouter>{el}</MemoryRouter></QueryClientProvider>;

beforeEach(() => {
  fixture.sits = []; fixture.missions = []; fixture.loading = false;
  client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
});
afterEach(cleanup);

describe("ItemList de l'accueil issu des vraies cartes", () => {
  it("déclare exactement les cartes visibles, dans leur ordre", async () => {
    fixture.sits = Array.from({ length: 7 }, (_, i) => sit(String(i)));
    fixture.missions = Array.from({ length: 3 }, (_, i) => mission(String(i)));
    const { container } = render(ui(<LiveListingsStrip />));
    // Lot VIT1 : la sixième carte invite à proposer une sortie, elle reste hors de la liste déclarée.
    await waitFor(() => expect(visiblePaths(container)).toHaveLength(5));
    expect(container.querySelectorAll('[data-testid="live-listings-list"] a[data-invitation]')).toHaveLength(1);
    expect(schemaPaths(container)).toEqual(visiblePaths(container));
    expect(graph(container).numberOfItems).toBe(5);
    expect(graph(container).itemListElement.map((item: any) => item.name)).toEqual(
      Array.from(container.querySelectorAll('[data-testid="live-listings-list"] a:not([data-invitation]) h3')).map((h) => h.textContent));
  });

  it("suit le tri par proximité après changement de ville", async () => {
    fixture.sits = [sit("loin", 48.85), sit("proche", 45.75), sit("autre", 47.5)];
    const { container, rerender } = render(ui(<LiveListingsStrip />));
    await waitFor(() => expect(visiblePaths(container)).toHaveLength(3));
    rerender(ui(<LiveListingsStrip origin={{ lat: 45.75, lng: 4.85, city: "lyon" }} />));
    expect(schemaPaths(container)).toEqual(visiblePaths(container));
    expect(schemaPaths(container)[0]).toBe("/annonces/garde-proche");
    expect(graph(container).name).toBe("En ce moment près de Lyon");
  });

  it("ne laisse aucun ItemList pendant le chargement ou après une liste vide", async () => {
    fixture.sits = [sit("1")]; fixture.loading = true;
    const { container, rerender } = render(ui(<LiveListingsStrip />));
    expect(graph(container)).toBeNull();
    fixture.loading = false;
    rerender(ui(<LiveListingsStrip />));
    await waitFor(() => expect(graph(container)?.numberOfItems).toBe(1));
    fixture.sits = [];
    rerender(ui(<LiveListingsStrip />));
    expect(graph(container)).toBeNull();
  });

  it("préserve les titres tout en neutralisant une fermeture de script dans le HTML sérialisé", async () => {
    fixture.sits = [{ ...sit("1"), title: '</script><img src=x onerror="alert(1)">' }];
    const { container } = render(ui(<LiveListingsStrip />));
    await waitFor(() => expect(graph(container)?.numberOfItems).toBe(1));
    expect(graph(container).itemListElement[0].name).toBe(fixture.sits[0].title);
    expect(container.querySelector('script[type="application/ld+json"]')!.innerHTML).not.toContain("</script>");
    expect(container.querySelector("img[onerror]")).toBeNull();
  });
});
