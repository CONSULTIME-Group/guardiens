/**
 * Lot BAL1 (22/12/2026) : « Partager une balade » du centre de récompenses
 * ouvre le formulaire. Avant, la page demandait de passer par un guide ou une
 * garde : cinq membres arrêtés du 13 au 22 décembre.
 */
import { readFileSync } from "node:fs";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { communeKey, guideForHome, guidesByDistance, searchGuides } from "@/lib/walkGuide";

const guides = [
  { slug: "lyon", city: "Lyon", latitude: 45.76, longitude: 4.84 },
  { slug: "mirepoix", city: "MIREPOIX", latitude: 43.09, longitude: 1.87 },
  { slug: "perpignan", city: "Perpignan", latitude: 42.7, longitude: 2.9 },
];
const LIMOUX = { city: "Limoux", latitude: 43.053, longitude: 2.218 };

const state = vi.hoisted(() => ({ home: null as unknown }));
const saved = vi.hoisted(() => vi.fn());
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "u1" } }) }));
vi.mock("@/hooks/useKeysGrades", () => ({ useKeysEnabled: () => ({ enabled: true }) }));
vi.mock("@/components/PageMeta", () => ({ default: () => null }));
vi.mock("@/components/missions/MissionPhotoUpload", () => ({ default: () => null }));
vi.mock("@/components/walks/WalkStartMap", () => ({ default: () => <div data-testid="map" /> }));
vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));
vi.mock("@/lib/walkGuide", async (orig) => ({
  ...(await orig<typeof import("@/lib/walkGuide")>()),
  fetchWalkGuides: async () => guides,
  fetchWalkHome: async () => state.home,
}));
vi.mock("@/lib/walks", async (orig) => ({
  ...(await orig<typeof import("@/lib/walks")>()),
  fetchStartPlaces: async () => [{ id: "p1", name: "Chemin du Rosaire", category: "walk_trail", latitude: 45.76, longitude: 4.82 }],
  saveMemberWalk: saved,
}));

import ShareWalk from "@/pages/ShareWalk";

const show = () => render(<MemoryRouter initialEntries={["/balades/partager"]}><ShareWalk /></MemoryRouter>);

describe("le guide d'une balade", () => {
  it("prend la commune, sinon le guide à 25 km, sinon rien", () => {
    expect(guideForHome(guides, { city: "lyon ", latitude: null, longitude: null })?.slug).toBe("lyon");
    expect(guideForHome(guides, { city: "Écully", latitude: 45.77, longitude: 4.77 })?.slug).toBe("lyon");
    expect(guideForHome(guides, LIMOUX)).toBeNull();
    expect(guideForHome(guides, { city: null, latitude: null, longitude: null })).toBeNull();
    expect(guideForHome(guides, null)).toBeNull();
  });
  it("range et cherche les villes comme la base", () => {
    expect(communeKey("Saint-Étienne")).toBe("saint etienne");
    expect(guidesByDistance(guides, LIMOUX).map((c) => c.guide.slug)).toEqual(["mirepoix", "perpignan", "lyon"]);
    expect(searchGuides(guidesByDistance(guides, null), "mirep").map((c) => c.guide.slug)).toEqual(["mirepoix"]);
  });
});

describe("la page sans ville", () => {
  beforeEach(() => { state.home = { city: "Lyon", latitude: 45.76, longitude: 4.84 }; saved.mockReset().mockResolvedValue({}); });
  afterEach(cleanup);

  it("ouvre le formulaire sur la commune du membre et envoie dans son guide", async () => {
    show();
    fireEvent.click(await screen.findByRole("button", { name: "Chemin du Rosaire" }));
    // Lot PUBL3 : quatre écrans, chaque manque se corrige sur le sien.
    fireEvent.click(screen.getByTestId("walk-next"));
    fireEvent.click(screen.getByTestId("walk-next"));
    expect(screen.getByText("Choisissez une durée.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "1 h" }));
    fireEvent.click(screen.getByRole("button", { name: "2 à 4 km" }));
    fireEvent.click(screen.getByRole("button", { name: "Boucle" }));
    fireEvent.click(screen.getByTestId("walk-next"));
    fireEvent.change(screen.getByTestId("walk-moment-leave"), { target: { value: "Le chemin monte doucement entre les arbres, avec une belle vue sur la ville" } });
    fireEvent.change(screen.getByTestId("walk-moment-pause"), { target: { value: "Les bancs du haut valent la pause" } });
    fireEvent.click(screen.getByTestId("walk-next"));
    expect(screen.queryByTestId("walk-name")).toBeNull();
    fireEvent.change(screen.getByTestId("walk-moment-back"), { target: { value: "Vers les quais, et le chien renifle tous les murets." } });
    fireEvent.click(screen.getByTestId("walk-next"));
    expect((screen.getByTestId("walk-name") as HTMLInputElement).value).toBe("Chemin du Rosaire");
    expect(saved).not.toHaveBeenCalled();
    fireEvent.click(screen.getByTestId("walk-submit"));
    await waitFor(() => expect(saved).toHaveBeenCalledTimes(1));
    expect(saved.mock.calls[0][0]).toMatchObject({ city: "Lyon", guide_slug: "lyon", start_label: "Chemin du Rosaire" });
    expect(saved.mock.calls[0][0].body).toBe("On part : Le chemin monte doucement entre les arbres, avec une belle vue sur la ville. On s'arrête : Les bancs du haut valent la pause. On rentre : Vers les quais, et le chien renifle tous les murets.");
    expect(await screen.findByTestId("walk-share-sent")).toBeTruthy();
  });

  it("propose les villes voisines quand la commune attend son guide, puis en changer", async () => {
    state.home = LIMOUX;
    show();
    expect(await screen.findByText(/Le guide de Limoux est à venir/)).toBeTruthy();
    const choices = screen.getAllByTestId("walk-guide-choice");
    expect(choices[0].textContent).toBe("Mirepoixà 29 km");
    fireEvent.click(choices[0]);
    expect(await screen.findByTestId("walk-share-form")).toBeTruthy();
    fireEvent.click(screen.getByTestId("walk-change-city"));
    expect(await screen.findByTestId("walk-guide-picker")).toBeTruthy();
  });

  it("garde sa règle d'écriture", () => {
    for (const f of ["src/lib/walkGuide.ts", "src/components/walks/WalkGuidePicker.tsx", "src/pages/ShareWalk.tsx"]) {
      const src = readFileSync(f, "utf8");
      expect(src).not.toMatch(/[\u2013\u2014]/);
      expect(src).not.toContain("Ouvrez ce formulaire depuis");
    }
  });
});
