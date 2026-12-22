// Lot SORT15 (22/12/2026) : lieu sur la carte, distances, portée, suivi admin.
import { readFileSync } from "node:fs";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { EMPTY_OUTING_DRAFT, draftFromOuting, outingInsertFromDraft, placeLabelWithNote, type OutingDraft, type PublicOuting } from "@/lib/outings";
import { directionsUrl, distanceLabel, isNearOuting, outingDistanceKm } from "@/lib/outingPlace";
import { placesFromResponse } from "@/lib/placeSearch";
import { reachPoint } from "@/hooks/useOutingReach";
import { outingAdminShareText, outingLine } from "@/lib/admin/outingBoard";
import type { AdminOutingRow } from "@/lib/admin/outingsAdmin";
import { elementLinkOf, WORK_COPY } from "../../../supabase/functions/_shared/admin-work-list";

vi.mock("@/components/outings/OutingMap", () => ({ default: ({ onPick, points }: any) => <button type="button" onClick={() => onPick?.(50.8, 2.49)}>carte {points.length}</button> }));
const search = vi.hoisted(() => vi.fn()); const at = vi.hoisted(() => vi.fn());
vi.mock("@/lib/placeSearch", async (o) => ({ ...(await o<any>()), searchPlaces: search, placeAtPoint: at }));
import OutingPlaceField from "@/components/outings/OutingPlaceField";

const CASSEL = { place_kind: "public", place_lat: 50.799862, place_lng: 2.486045, place_exact: true, postal_code: "59670" } as PublicOuting;
const HOME = { latitude: 50.75, longitude: 2.56 };

describe("SORT15, où c'est", () => {
  it("distance dite, plus floue pour un quartier", () => {
    expect(distanceLabel(outingDistanceKm(CASSEL, HOME), true)).toBe("à 8 km");
    expect(distanceLabel(0.31, true)).toBe("à 300 m");
    expect(distanceLabel(0.31, false)).toBe("à moins de 2 km");
    expect(distanceLabel(null, true)).toBeNull();
  });
  it("itinéraire vers un point exact seulement", () => {
    expect(directionsUrl(CASSEL)).toContain("destination=50.799862,2.486045");
    expect(directionsUrl({ ...CASSEL, place_exact: false })).toBeNull();
  });
  it("près de chez vous : 30 km, même par-dessus une limite de département", () => {
    expect(isNearOuting(CASSEL, HOME, "62500")).toBe(true);
    expect(isNearOuting(CASSEL, { latitude: 45.76, longitude: 4.82 }, "59000")).toBe(false);
    expect(isNearOuting({ ...CASSEL, place_lat: null }, HOME, "59000")).toBe(true);
    expect(isNearOuting({ ...CASSEL, place_kind: "online" }, HOME, "13001")).toBe(true);
  });
});

describe("SORT15, le lieu enregistré", () => {
  const draft: OutingDraft = { ...EMPTY_OUTING_DRAFT, title: "Balade", category: "balades", date: "2027-01-10", time: "10:00", placeKind: "public", placeLabel: "Grand Place", city: "Cassel", postalCode: "59670", placeLat: 50.8, placeLng: 2.48, placeNote: "devant la mairie" };
  it("point choisi et repère ; un domicile part sans position", () => {
    expect(outingInsertFromDraft(draft, "u")).toMatchObject({ place_label: "Grand Place, devant la mairie", latitude: 50.8, longitude: 2.48, place_exact: true });
    expect(outingInsertFromDraft({ ...draft, placeKind: "home" }, "u")).toMatchObject({ place_label: "Grand Place", latitude: null, longitude: null, place_exact: false });
    expect(placeLabelWithNote({ ...draft, placeLabel: "x".repeat(118) })).toHaveLength(120);
  });
  it("reprendre une sortie garde un point exact, jamais un point arrondi", () => {
    const o = { ...CASSEL, starts_at: "2027-01-10T09:00:00Z", place_label: "Grand Place", participation_eur: null } as PublicOuting;
    expect(draftFromOuting(o, { keepDate: true })).toMatchObject({ placeLat: 50.799862, placeLng: 2.486045 });
    expect(draftFromOuting({ ...o, place_exact: false }, { keepDate: true })).toMatchObject({ placeLat: null, placeLng: null });
  });
  it("la portée suit le lieu choisi, sinon le profil dans sa commune", () => {
    const me = { ...HOME, postal_code: "59190" };
    expect(reachPoint(draft, me)).toEqual({ lat: 50.8, lng: 2.48, postal: "59670" });
    expect(reachPoint({ ...draft, placeLat: null, placeLng: null }, me)).toEqual({ lat: null, lng: null, postal: "59670" });
    expect(reachPoint({ ...draft, placeKind: "home", postalCode: "59190" }, me)).toEqual({ lat: 50.75, lng: 2.56, postal: "59190" });
    expect(reachPoint({ ...draft, placeKind: "online" }, me)).toBeNull();
  });
  it("réponses du service IGN : adresses, lieux nommés, communes, sans doublon", () => {
    const f = (properties: object, coordinates = [2.48, 50.8]) => ({ geometry: { type: "Point", coordinates }, properties });
    expect(placesFromResponse({ features: [
      f({ name: ["Cassel"], toponym: "Cassel", postcode: ["59670"], city: null, category: ["administratif", "commune"] }),
      f({ name: "Cassel", postcode: "59670", city: "Cassel", type: "municipality" }),
      f({ name: "Grand Place", postcode: "59670", city: "Cassel", type: "street" }),
      f({ name: "Sans commune" }), { geometry: { type: "Polygon", coordinates: [] }, properties: {} },
    ] }).map((p) => `${p.name}, ${p.city}`)).toEqual(["Cassel, Cassel", "Grand Place, Cassel"]);
    expect(placesFromResponse(null)).toEqual([]);
  });
});

describe("SORT15, champ du lieu", () => {
  let last: OutingDraft;
  const Host = () => {
    const [d, setD] = useState<OutingDraft>({ ...EMPTY_OUTING_DRAFT, placeKind: "public", city: "Hazebrouck", postalCode: "59190" });
    last = d;
    return <OutingPlaceField draft={d} home={null} onChange={(p) => setD((x) => ({ ...x, ...p }))} />;
  };
  beforeEach(() => { search.mockReset(); at.mockReset(); });
  const type = (v: string) => fireEvent.change(screen.getByLabelText("Où se retrouve-t-on ?"), { target: { value: v } });

  it("choisir dans la liste pose le nom, la commune et le point ; un autre texte efface le point", async () => {
    search.mockResolvedValue([{ name: "Grand Place", city: "Cassel", postalCode: "59670", lat: 50.8, lng: 2.48 }]);
    render(<Host />);
    type("place de cassel");
    fireEvent.click(await screen.findByRole("button", { name: /Grand Place/ }));
    expect(last).toMatchObject({ placeLabel: "Grand Place", city: "Cassel", postalCode: "59670", placeLat: 50.8, placeLng: 2.48 });
    type("autre lieu");
    expect(last).toMatchObject({ placeLabel: "autre lieu", placeLat: null, placeLng: null });
  });
  it("un lieu absent de la liste garde son nom, la carte donne la commune", async () => {
    search.mockResolvedValue([]);
    at.mockResolvedValue({ name: "Rue X", city: "Cassel", postalCode: "59670", lat: 50.8, lng: 2.49 });
    render(<Host />);
    type("Café du commerce");
    await screen.findByText(/Gardez ce nom/);
    await act(async () => { fireEvent.click(screen.getByText(/^carte/)); });
    expect(last).toMatchObject({ placeLabel: "Café du commerce", city: "Cassel", placeLat: 50.8, placeLng: 2.49 });
  });
  it("service muet : la commune se saisit à la main", async () => {
    search.mockRejectedValue(new Error("x"));
    render(<Host />);
    type("place de cassel");
    await waitFor(() => expect(screen.getByLabelText("Commune")).toBeTruthy());
  });
});

describe("SORT15, suivi admin", () => {
  const NOW = new Date("2026-12-22T12:00:00Z");
  const row = (o: Partial<AdminOutingRow> = {}): AdminOutingRow => ({
    id: "o", slug: "b", title: "Balade à Cassel", category: "chiens", city: "cassel", place_kind: "public", starts_at: "2026-12-20T13:00:00Z", created_at: "2026-12-10T09:00:00Z",
    status: "open", hidden_at: null, capacity: 3, reserved: 1, taken: 0, sources: {}, alerts_sent: 1, reports_open: 0, organizer_id: "u", organizer_first_name: "emeline", organizer_last_seen_at: "2026-12-16T09:00:00Z", ...o,
  });
  it("passée sans inscrit : un mot à l'organisateur, une seule fois, pendant 7 jours", () => {
    const l = outingLine(row({ last_left_name: "maria elisa", last_left_at: "2026-12-17T17:42:00Z", left_told: false }), NOW);
    expect(l).toMatchObject({ group: "todo", action: "write", chip: "Passée il y a 2 jours" });
    expect(l.detail).toBe("Sans inscrit. Maria Elisa a libéré sa place le 17/12 : Emeline attend encore de l'apprendre. 1 personne prévenue par email");
    expect(outingLine(row({ gesture_kind: "organizer_written", gesture_at: "2026-12-22T10:00:00Z", return_at: "2026-12-25T10:00:00Z" }), NOW).group).toBe("done");
    expect(outingLine(row({ starts_at: "2026-12-10T13:00:00Z" }), NOW).group).toBe("done");
    expect(outingLine(row({ taken: 1 }), NOW).group).toBe("done");
  });
  it("à venir : partager quand elle est vide et proche, attendre après un geste, suivre sinon", () => {
    const soon = { starts_at: "2026-12-24T13:00:00Z" };
    expect(outingLine(row(soon), NOW)).toMatchObject({ group: "todo", action: "share", strong: true, chip: "Dans 2 jours" });
    expect(outingLine(row({ ...soon, gesture_kind: "shared", gesture_at: "2026-12-22T10:00:00Z", return_at: "2026-12-23T07:00:00Z" }), NOW)).toMatchObject({ group: "waiting", returnLabel: "retour le 23/12" });
    expect(outingLine(row({ starts_at: "2027-01-10T13:00:00Z", created_at: "2026-12-22T08:00:00Z" }), NOW).group).toBe("moving");
    expect(outingLine(row({ starts_at: "2027-01-10T13:00:00Z" }), NOW).action).toBe("share");
    expect(outingLine(row({ ...soon, taken: 1 }), NOW).group).toBe("moving");
    expect(outingLine(row({ ...soon, taken: 1, organizer_last_seen_at: "2026-11-01T09:00:00Z" }), NOW).action).toBe("write");
    expect(outingLine(row({ ...soon, reports_open: 1 }), NOW).action).toBe("reports");
    expect(outingLine(row({ ...soon, hidden_at: "2026-12-20T10:00:00Z" }), NOW).group).toBe("done");
  });
  it("texte de partage et alerte de la Vue d'ensemble", () => {
    const t = outingAdminShareText(row({ starts_at: "2027-01-10T09:00:00Z" }));
    expect(t).toContain("Dimanche 10 janvier, 10 h, à Cassel : Emeline propose");
    expect(t).toContain("Il reste 2 places");
    expect(WORK_COPY.outing_alone.title(1)).toBe("Relayer 1 sortie proche qui attend son premier inscrit");
    expect(WORK_COPY.outing_alone.title(2)).toBe("Relayer 2 sorties proches qui attendent leur premier inscrit");
    expect(elementLinkOf({ signal_type: "outing_alone", entity_type: "outing", entity_id: "x", metadata: {} } as any)).toBe("/admin/small-missions?tab=sorties&sortie=x");
  });
  it("aucun tiret long dans les fichiers du lot", () => {
    for (const f of ["src/lib/outingPlace.ts", "src/lib/placeSearch.ts", "src/lib/admin/outingBoard.ts", "src/components/outings/OutingPlaceField.tsx", "src/pages/admin/_components/entraide/OutingsTab.tsx", "drizzle/migrations/0245_sort15_sorties.sql"]) {
      expect(readFileSync(f, "utf8"), f).not.toMatch(/[—–]/);
    }
  });
});
