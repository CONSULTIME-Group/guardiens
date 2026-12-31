/** Lot VIL4 (27/12/2026) : les pages villes ouvrent une porte à qui veut garder, aider ou sortir. */
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";

const track = vi.hoisted(() => vi.fn());
vi.mock("@/lib/analytics", () => ({ trackEvent: track }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
vi.mock("@/hooks/useRecentPublishedSits", () => ({ useRecentPublishedSits: () => ({ data: [{ owner: { latitude: 45.86, longitude: 4.94 } }, { owner: null }] }) }));

import CityOtherWays, { otherWayTarget } from "@/components/city/CityOtherWays";
import { otherWayTexts, type CityAnswer } from "@/lib/cityAnswer";

const lyon: CityAnswer = { city: "Lyon", radius: 30, members: 147, sitters: 128, helpers: 91, owners: 47, interests: [{ label: "la randonnée", count: 51 }, { label: "la cuisine", count: 49 }] };

describe("VIL4 · textes", () => {
  it("dit les nombres quand ils sont lus", () => {
    expect(otherWayTexts(lyon, { open: 19, nearestKm: 14 })).toEqual({
      garder: "19 maisons cherchent un gardien, la plus proche est à 14 km.",
      aide: "91 personnes en proposent à moins de 30 km.",
      sortie: "51 personnes aiment la randonnée, 49 la cuisine.",
    });
  });
  it("reste sans nombre avant la lecture, en échec, et sous 5 membres", () => {
    for (const a of [null, { ...lyon, members: 3, helpers: 2 }]) expect(Object.values(otherWayTexts(a, { open: 0, nearestKm: null })).join(" ")).not.toMatch(/\d/);
  });
  it("tait un compte trop petit", () => {
    const t = otherWayTexts({ ...lyon, members: 16, helpers: 4, interests: [{ label: "la randonnée", count: 3 }] }, { open: 0, nearestKm: null });
    expect(`${t.aide} ${t.sortie}`).not.toMatch(/\d/);
  });
  it("tait une distance d'outre-mer", () => {
    expect(otherWayTexts(null, { open: 19, nearestKm: 15900 }).garder).toBe("19 maisons cherchent un gardien, en France et ailleurs.");
  });
});

describe("VIL4 · liens", () => {
  it("un visiteur passe par l'inscription, sauf pour voir les maisons", () => {
    expect(otherWayTarget("garder", "Le Havre", false)).toBe("/annonces?ville=Le%20Havre");
    expect(otherWayTarget("aide", "Lyon", false)).toBe("/inscription?redirect=%2Fpetites-missions%2Fcreer");
    expect(otherWayTarget("sortie", "Lyon", true)).toBe("/sorties/proposer");
  });
  it("deux liens sur la page ville (la sortie a son bloc, lot VIL8), sans position la page reste lisible, et le choix se mesure", () => {
    render(<QueryClientProvider client={new QueryClient()}><MemoryRouter><CityOtherWays slug="lyon" city="Lyon" lat={null} lng={null} isMember={false} /></MemoryRouter></QueryClientProvider>);
    expect(screen.getAllByRole("link")).toHaveLength(2);
    fireEvent.click(screen.getByRole("link", { name: /Garder une maison.*2 maisons cherchent un gardien, en France et ailleurs/ }));
    expect(track).toHaveBeenCalledWith("city_other_way_clicked", expect.objectContaining({ metadata: { city: "lyon", way: "garder" } }));
  });
});
