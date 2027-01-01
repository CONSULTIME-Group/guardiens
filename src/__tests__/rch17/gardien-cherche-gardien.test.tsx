/** Lot RCH17 : chaque espace mène aussi à l'autre recherche, sans changer d'espace. */
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

vi.mock("react-leaflet", () => ({
  MapContainer: ({ children }: any) => <div>{children}</div>,
  TileLayer: () => null,
  Marker: ({ eventHandlers }: any) => <button onClick={() => eventHandlers?.click?.()}>point</button>,
  useMap: () => new Proxy({}, { get: () => () => undefined }),
}));

import SearchOwnerMapView from "@/components/search/SearchOwnerMapView";
import { buildSidebar, isEntryActive } from "@/lib/sidebarModel";
import { buildLookMenu } from "@/lib/lookMenu";
import { buildNavGroups, flattenNavGroups } from "@/lib/navModel";

const pin = { id: "g1", user_id: "g1", firstName: "Léa", city: "Lyon", avatar: null, avgRating: null, dist: 2, coords: { lat: 45.76, lng: 4.83 } };
const viewport = { center: { lat: 45.76, lng: 4.83 }, zoom: 11 } as any;
const menu = (role: "owner" | "sitter") => buildLookMenu({ role, userId: "u1", outingsOpen: true, rewardsOpen: true, isAdmin: false });

describe("RCH17, menus", () => {
  it("les trois menus du gardien mènent aux gardiens, ceux du propriétaire aux annonces", () => {
    const paths = (role: "owner" | "sitter", to: string) => [buildSidebar(role).main, menu(role), flattenNavGroups(buildNavGroups(role, false))].map((m) => (m as { to?: string }[]).filter((e) => e.to === to).length);
    expect(paths("sitter", "/recherche-gardiens")).toEqual([1, 1, 1]);
    expect(paths("owner", "/search/annonces")).toEqual([1, 1, 1]);
    expect(menu("sitter")).toHaveLength(7);
    expect(menu("owner")).toHaveLength(7);
  });
  it("sur /search/annonces, « Trouver une garde » s'allume seule", () => {
    const lit = (path: string) => buildSidebar("owner").main.filter((e) => isEntryActive(path, e)).map((e) => e.label);
    expect(lit("/search/annonces")).toEqual(["Trouver une garde"]);
    expect(lit("/search")).toEqual(["Trouver un gardien"]);
  });
});

describe("RCH17, carte", () => {
  it.each([[true, "Voir le profil"], [false, "Contacter Léa"]])("espace gardien %s : « %s »", (opensProfile, label) => {
    const onContact = vi.fn();
    render(<MemoryRouter><SearchOwnerMapView sitters={[pin]} viewport={viewport} onContact={onContact} contactingId={null} opensProfile={opensProfile} /></MemoryRouter>);
    fireEvent.click(screen.getByText("point"));
    fireEvent.click(screen.getByRole("button", { name: label }));
    expect(onContact).toHaveBeenCalledWith("g1");
  });
});
