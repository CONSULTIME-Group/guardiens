/**
 * Lot ANN-7 (29/11/2026, maquette Claude Design « Admin Annonces : avant /
 * après », « ok parfait go » de Jérémie) : rendu réel de la page Annonces.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";

const DAY = 86_400_000;
const iso = (offsetDays: number) => new Date(Date.now() + offsetDays * DAY).toISOString();
const ymd = (offsetDays: number) => iso(offsetDays).slice(0, 10);

const { rows, stats, waiting } = vi.hoisted(() => ({
  rows: { sits: [] as Array<Record<string, unknown>> },
  stats: [] as Array<Record<string, unknown>>,
  waiting: [] as Array<Record<string, unknown>>,
}));

vi.mock("@/integrations/supabase/client", () => {
  const chain = (table: string): Record<string, unknown> => new Proxy({}, {
    get: (_t, k: string) => {
      if (k === "then") {
        return (ok: (v: unknown) => unknown) =>
          Promise.resolve({ data: table === "sits" ? rows.sits : [], error: null, count: table === "sits" ? rows.sits.length : 0 }).then(ok);
      }
      return () => chain(table);
    },
  });
  return {
    supabase: {
      from: (table: string) => chain(table),
      rpc: (name: string) => Promise.resolve({ data: name === "admin_get_listings_stats" ? stats : name === "admin_get_listings_waiting" ? waiting : [], error: null }),
      auth: { getUser: () => Promise.resolve({ data: { user: { id: "admin-1" } } }) },
      functions: { invoke: () => Promise.resolve({ data: {}, error: null }) },
    },
  };
});
vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({ user: { id: "admin-1" }, logout: vi.fn(), isAuthenticated: true, loading: false }),
}));
vi.mock("@/hooks/useAdmin", () => ({ useAdmin: () => ({ isAdmin: true, loading: false }) }));
vi.mock("@/hooks/useFeatureFlag", () => ({ useFeatureFlag: () => ({ enabled: true, loading: false }) }));
vi.mock("@/lib/admin/readError", async (orig) => ({ ...(await orig<Record<string, unknown>>()), reportAdminReadError: vi.fn() }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn(), warning: vi.fn() } }));

import AdminListings from "@/pages/admin/AdminListings";

const MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const present = { first_name: "Camille", last_name: "Durand", city: "Lyon", avatar_url: null, last_seen_at: iso(-1) };
const absent = { ...present, first_name: "Paola", last_seen_at: iso(-39) };
const published = (id: string, title: string, owner: Record<string, unknown>, extra: Record<string, unknown> = {}) => ({
  id, user_id: `owner-${id}`, title, status: "published", city: "Clarensac", country: "FR",
  start_date: ymd(20), end_date: ymd(27), published_at: iso(-30), created_at: iso(-31), updated_at: iso(-30),
  unpublished_at: null, hidden_by: null, cover_photo_url: null, owner, ...extra,
});
const stat = (id: string, applications: number) => ({
  sit_id: id, view_count: 40, unique_view_count: 9, public_view_count: 30, member_view_count: 10, unique_member_view_count: 9,
  message_count: 3, conversation_count: 2, application_count: applications, last_view_at: iso(-1),
});

const renderAt = (url: string) => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={[url]}><AdminListings /></MemoryRouter>
    </QueryClientProvider>,
  );
};

beforeEach(() => {
  try { localStorage.clear(); } catch { /* stockage indisponible */ }
  stats.length = 0;
  waiting.length = 0;
});

describe("ANN-7, la page Annonces montre la photo et choisit le geste utile", () => {
  it("chaque ligne porte sa vignette de couverture, ou dit qu'il n'y en a pas", async () => {
    rows.sits = [
      published("c1", "Garde avec photo", present, { cover_photo_url: "https://exemple.test/maison.jpg" }),
      published("c2", "Garde sans photo", present),
    ];
    stats.push(stat("c1", 0), stat("c2", 0));
    renderAt("/admin/listings");
    const r1 = (await screen.findByText("Garde avec photo")).closest("tr")!;
    const thumb = within(r1).getByTestId("row-cover-thumb");
    expect(thumb.querySelector("img")?.getAttribute("src")).toBe("https://exemple.test/maison.jpg");
    const r2 = screen.getByText("Garde sans photo").closest("tr")!;
    expect(within(r2).getByTestId("row-cover-thumb").textContent).toContain("Pas de couverture");
    expect(screen.getByRole("columnheader", { name: "Photo" })).toBeTruthy();
  });

  it("propriétaire absent et candidats qui attendent : « Prévenir les candidats » passe devant « Écrire »", async () => {
    rows.sits = [published("a1", "Garde de deux chattes", absent)];
    stats.push(stat("a1", 3));
    waiting.push({ sit_id: "a1", waiting_count: 3, oldest_waiting_at: iso(-20) });
    renderAt("/admin/listings");
    const row = (await screen.findByText("Garde de deux chattes")).closest("tr")!;
    const notify = await within(row).findByTestId("row-notify-candidates");
    expect(notify.textContent).toContain("Prévenir les 3 candidats");
    const write = within(row).getByTestId("row-write-owner");
    expect(write.className).not.toMatch(/bg-primary/);
    expect(within(row).getByTestId("owner-absence-badge").textContent).toContain("39 jours");
  });

  it("propriétaire présent : le geste reste « Écrire à {prénom} »", async () => {
    rows.sits = [published("p1", "Garde de Lady", present)];
    stats.push(stat("p1", 2));
    waiting.push({ sit_id: "p1", waiting_count: 2, oldest_waiting_at: iso(-20) });
    renderAt("/admin/listings");
    const row = (await screen.findByText("Garde de Lady")).closest("tr")!;
    expect(await within(row).findByTestId("row-write-owner")).toBeTruthy();
    expect(within(row).queryByTestId("row-notify-candidates")).toBeNull();
  });

  it("titre et dates en désaccord : badge, puis « Demander les bonnes dates » avant toute diffusion", async () => {
    const startMonth = new Date(`${ymd(20)}T12:00:00`).getMonth();
    const other = MONTHS[(startMonth + 6) % 12];
    rows.sits = [published("d1", `Garde de 2 chats, 1 semaine en ${other}`, present)];
    stats.push(stat("d1", 0));
    renderAt("/admin/listings");
    const row = (await screen.findByText(`Garde de 2 chats, 1 semaine en ${other}`)).closest("tr")!;
    expect(within(row).getByTestId("row-dates-warn").textContent).toBe(`Titre en ${other}, dates en ${MONTHS[startMonth]}`);
    expect(await within(row).findByTestId("row-ask-dates")).toBeTruthy();
    expect(within(row).queryByTestId("row-write-owner")).toBeNull();
    const broadcast = within(row).queryByTestId("row-broadcast");
    if (broadcast) expect(broadcast.textContent).toContain("Diffuser quand même");
  });
});
