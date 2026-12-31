/** Lot DATA4 : sans compte, les coups de main envoient quatre personnes et des nombres. */
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const db = vi.hoisted(() => ({ helpers: [] as Record<string, unknown>[], fail: false, map: null as null | Record<string, unknown> }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (table: string) => {
      const q: Record<string, unknown> = {};
      let window: [number, number] = [0, 999];
      for (const m of ["select", "eq", "in", "order"]) q[m] = () => q;
      q.range = (a: number, b: number) => { window = [a, b]; return q; };
      q.then = (ok: (v: unknown) => void) => ok(table !== "public_helpers" ? { data: [], error: null }
        : db.fail ? { data: null, error: { message: "x" } } : { data: db.helpers.slice(window[0], Math.min(window[1], window[0] + 999) + 1), error: null });
      return q;
    },
  },
}));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: null, isAuthenticated: false }) }));
vi.mock("@/hooks/useAccessLevel", () => ({ useAccessLevel: () => ({ canApplyMissions: false }) }));
vi.mock("@/components/entraide/EntraideProofs", () => ({ default: () => null }));
vi.mock("@/components/missions/MissionBadgesReceived", () => ({ default: () => null }));
vi.mock("@/components/entraide/HelpCounts", () => ({ default: () => null }));
vi.mock("@/components/layout/PublicHeader", () => ({ default: () => null }));
vi.mock("@/components/layout/PublicFooter", () => ({ default: () => null }));
vi.mock("@/components/entraide/EntraideMap", () => ({ default: (p: Record<string, unknown>) => { db.map = p; return <div data-testid="carte" />; } }));
vi.mock("@/lib/analytics", () => ({ trackEvent: () => undefined }));

import EntraideHub from "@/pages/EntraideHub";
import MissionsCityPage from "@/pages/MissionsCityPage";
import { groupSectors, readHelpers } from "@/lib/entraideHelpers";
import { relayVisitorRead } from "@/lib/visitorReads.server";

const today = new Date().toISOString().slice(0, 10);
const person = (i: number, lat: number, lng: number) => ({
  id: `h${i}`, first_name: `Prenom${i}`, avatar_url: null, city: "Lyon", latitude_approx: lat, longitude_approx: lng,
  helps_with: "Arroser", competences: [], last_active_on: i % 2 ? today : null,
});
beforeEach(() => {
  db.fail = false;
  db.map = null;
  // 20 personnes à Lyon, 1 100 à Paris : plus que les mille lignes d'une lecture.
  db.helpers = [...Array.from({ length: 20 }, (_, i) => person(i, 45.761 + i / 1000, 4.842)), ...Array.from({ length: 1100 }, (_, i) => person(i + 20, 48.853, 2.351))];
});
afterEach(cleanup);

const ask = async (body: unknown, site = "same-origin") => (await relayVisitorRead(new Request("https://guardiens.fr/api/lecture/entraide", {
  method: "POST", headers: { "sec-fetch-site": site }, body: JSON.stringify(body),
})))!;
const wrap = (node: React.ReactNode) => render(
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter initialEntries={["/petites-missions"]}>{node}</MemoryRouter></QueryClientProvider>,
);

describe("le relais", () => {
  it("rend quatre personnes sans position, des nombres et des secteurs sans nom", async () => {
    const text = await (await ask({ lat: 45.76, lng: 4.84 })).text();
    const got = JSON.parse(text);
    expect(got).toMatchObject({ total: 1120, near: 20, active: 10 });
    expect(got.helpers).toHaveLength(4);
    for (const h of got.helpers) expect(h).toMatchObject({ latitude_approx: null, longitude_approx: null, distance: expect.any(Number) });
    expect(got.sectors.reduce((n: number, s: { count: number }) => n + s.count, 0)).toBe(1120);
    for (const s of got.sectors) expect(Object.keys(s).sort()).toEqual(["count", "lat", "lng"]);
    expect(text).not.toMatch(/45\.76|48\.853|4\.842/);
    expect(text.match(/Prenom/g)).toHaveLength(4);
  });
  it("sans lieu, toute la France ; lieu illisible ou autre site refusés ; une panne se dit", async () => {
    expect(await (await ask({})).json()).toMatchObject({ total: 1120, near: 1120, active: 560 });
    expect((await ask({ lat: "45", lng: 4 })).status).toBe(400);
    expect((await ask({}, "cross-site")).status).toBe(403);
    vi.spyOn(console, "error").mockImplementationOnce(() => undefined);
    db.fail = true;
    expect((await ask({})).status).toBe(502);
  });
  it("un membre lit toute la liste, au-delà de mille", async () => expect(await readHelpers()).toHaveLength(1120));
});

describe("la carte", () => {
  it("réunit les secteurs qui se toucheraient, sans perdre personne", () => {
    const sectors = [{ lat: 45.8, lng: 4.8, count: 60 }, { lat: 45.5, lng: 5, count: 10 }, { lat: 48.9, lng: 2.3, count: 99 }];
    expect(groupSectors(sectors, 6).map((g) => g.count)).toEqual([99, 70]);
    expect(groupSectors(sectors, 10).map((g) => g.count)).toEqual([99, 60, 10]);
    expect(sectors[0].count).toBe(60);
  });
});

describe("les pages sans compte", () => {
  it("coups de main : quatre personnes, l'inscription, et une carte sans personne", async () => {
    wrap(<EntraideHub />);
    expect(await screen.findByRole("heading", { name: /^Encore 1\s116 personnes prêtes à aider$/ })).toBeInTheDocument();
    expect(screen.getAllByTestId("helper-name")).toHaveLength(4);
    expect(screen.queryByRole("button", { name: /de plus$/ })).toBeNull();
    expect(screen.getByRole("link", { name: "Créer mon compte gratuitement" })).toHaveAttribute("href", "/inscription?redirect=%2Fpetites-missions");
    fireEvent.click(screen.getByRole("button", { name: "Carte" }));
    await waitFor(() => expect(db.map?.helpers).toEqual([]));
    expect(db.map?.sectors).toHaveLength(2);
  });
  it("page ville : quatre personnes proches, puis l'inscription", async () => {
    wrap(<MissionsCityPage citySlug="lyon" />);
    expect(await screen.findByText("20 personnes disponibles autour de Lyon")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: "Autour de vous" }));
    expect(await screen.findByRole("heading", { name: "Encore 16 personnes prêtes à aider à moins de 30 km de Lyon" })).toBeInTheDocument();
    expect(screen.getAllByTestId("helper-name")).toHaveLength(4);
    expect(screen.queryByRole("button", { name: "Voir plus" })).toBeNull();
  });
});
