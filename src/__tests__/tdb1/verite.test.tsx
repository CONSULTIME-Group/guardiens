/** Lot TDB1 : l'accueil des membres dit vrai, et un compte « les deux » s'ouvre du bon côté. */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";

const h = vi.hoisted(() => ({ role: "both", active: "owner", sits: [] as any[], sent: [] as any[], received: [] as any[], intent: null as string | null, switched: [] as any[] }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "u1", role: h.role }, activeRole: h.active, switchRole: (r: string, s: string) => { h.switched.push([r, s]); h.active = r; } }) }));
vi.mock("@/lib/dashboardShared", () => ({ fetchMySitsFull: async () => h.sits, fetchMyApplicationsIndex: async () => h.sent, fetchApplicationsOnMySits: async () => h.received }));
vi.mock("@/lib/myProfile", () => ({ fetchMyProfile: async () => ({ data: { arrival_intent: h.intent }, error: null }) }));

import { pickFirstSpace, type FirstSpaceInput } from "@/lib/firstSpace";
import { useFirstSpace } from "@/hooks/useFirstSpace";
import { openingEyebrow } from "@/lib/dashboardStory";
import { nearestOpenKm } from "@/hooks/useSitterTopAffinitySits";
import { sitterLookRows } from "@/lib/lookDashboard";

const T = "2026-12-26";
const base: FirstSpaceInput = { today: T, sits: [], sent: [], received: [], fallback: "owner" };
const sent = (status: string, sit: any) => ({ status, sit: { end_date: "2027-02-01", ...sit } });

describe("côté ouvert pour un compte « les deux »", () => {
  it("garde confirmée côté gardien : passe devant une annonce jamais commencée, une annonce en ligne et un brouillon", () => {
    const s = [sent("accepted", { status: "confirmed", start_date: "2027-01-05" })];
    expect(pickFirstSpace({ ...base, sent: s })).toBe("sitter");
    expect(pickFirstSpace({ ...base, sent: s, sits: [{ id: "a", status: "published" }, { id: "b", status: "draft" }] })).toBe("sitter");
  });
  it("candidature reçue à lire : passe devant tout ; lue, elle passe après une garde proche", () => {
    const sits = [{ id: "a", status: "published" }];
    const s = [sent("accepted", { status: "confirmed", start_date: "2027-01-05" })];
    expect(pickFirstSpace({ ...base, sent: s, sits, received: [{ sit_id: "a", status: "pending" }] })).toBe("owner");
    expect(pickFirstSpace({ ...base, sent: s, sits, received: [{ sit_id: "a", status: "viewed" }] })).toBe("sitter");
  });
  it("une candidature reçue sur une annonce close ne compte pas", () => {
    expect(pickFirstSpace({ ...base, sent: [sent("pending", { status: "published" })], sits: [{ id: "a", status: "cancelled" }], received: [{ sit_id: "a", status: "pending" }] })).toBe("sitter");
  });
  it("rien de pressé : ce que la personne a déjà fait, puis son inscription, puis le dernier espace", () => {
    const old = [{ status: "rejected", sit: { status: "completed", end_date: "2026-10-01" } }];
    expect(pickFirstSpace({ ...base, sent: old })).toBe("sitter");
    expect(pickFirstSpace({ ...base, sits: [{ id: "a", status: "completed", end_date: "2026-10-01" }], fallback: "sitter" })).toBe("owner");
    expect(pickFirstSpace({ ...base, intent: "sitter" })).toBe("sitter");
    expect(pickFirstSpace({ ...base, intent: "owner", fallback: "sitter" })).toBe("owner");
    expect(pickFirstSpace({ ...base, intent: "entraide", fallback: "sitter" })).toBe("sitter");
  });
});

describe("une fois par visite", () => {
  beforeEach(() => { sessionStorage.clear(); Object.assign(h, { role: "both", active: "owner", sits: [], sent: [], received: [], intent: null, switched: [] }); window.history.replaceState({}, "", "/dashboard"); });
  it("bascule vers la garde confirmée, puis ne touche plus à rien", async () => {
    h.sent = [sent("accepted", { status: "confirmed", start_date: "2099-01-05", end_date: "2099-02-01" })];
    const first = renderHook(() => useFirstSpace());
    expect(first.result.current).toBe(false);
    await waitFor(() => expect(first.result.current).toBe(true));
    expect(h.switched).toEqual([["sitter", "plus_presse"]]);
    first.unmount();
    h.active = "owner";
    expect(renderHook(() => useFirstSpace()).result.current).toBe(true);
    expect(h.switched).toHaveLength(1);
  });
  it("un seul rôle : aucune attente ; un lien qui demande un espace est respecté", async () => {
    h.role = "sitter";
    expect(renderHook(() => useFirstSpace()).result.current).toBe(true);
    h.role = "both";
    h.sent = [sent("accepted", { status: "confirmed", start_date: "2099-01-05", end_date: "2099-02-01" })];
    window.history.replaceState({}, "", "/dashboard?espace=proprietaire");
    const r = renderHook(() => useFirstSpace());
    await waitFor(() => expect(r.result.current).toBe(true));
    expect(h.switched).toEqual([]);
  });
});

describe("mots et distances", () => {
  it("« nouvelle » dans la semaine seulement", () => {
    expect(openingEyebrow({ id: "a", distanceKm: 15.2, publishedAt: "2026-10-05T10:00:00Z" }, T)).toBe("Une garde à 15 km");
    expect(openingEyebrow({ id: "a", distanceKm: 15.2, publishedAt: "2026-12-20T10:00:00Z" }, T)).toBe("Nouvelle garde, à 15 km");
    expect(openingEyebrow({ id: "a" }, T)).toBe("Une garde pour vous");
  });
  it("la garde la plus proche, et sa ligne au téléphone", () => {
    const km = nearestOpenKm({ lat: 45.76, lng: 4.83 }, [{ owner: null }, { owner: { latitude_approx: 43.3, longitude_approx: 5.4 } }, { owner: { latitude_approx: 45.88, longitude_approx: 4.77 } }]);
    expect(Math.round(km!)).toBe(14);
    expect(nearestOpenKm(null, [])).toBeNull();
    const row = sitterLookRows({ todos: [], pendingApps: 0, openCount: 24, nearestKm: km, nearbyMissions: 0, outingsOpen: false, applicationsPath: "/x" }).find((r) => r.key === "gardes");
    expect(row?.sub?.replace(/\s/g, " ")).toBe("La plus proche à 14 km");
  });
});

describe("TDB1 : une annonce se voit partout en France", () => {
  it("aucun texte de l'accueil propriétaire ne limite la visibilité aux gardiens proches", async () => {
    const { readFileSync } = await import("node:fs");
    for (const f of ["src/lib/dashboardStory.ts", "src/components/dashboard/owner/OwnerStarSection.tsx"]) {
      const code = readFileSync(f, "utf8");
      expect(code).toContain("partout en France");
      expect(code).not.toMatch(/gardiens à proximité voient|prévient les gardiens à proximité/);
    }
  });
});
