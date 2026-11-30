import { describe, it, expect, vi, beforeAll } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

/**
 * Lot GAR1 : rendu téléphone de la page Gardes (lot GAR1b) sur un relevé simulé, calqué sur la base
 * du 30/11/2026 (Le Val terminée, Reims archivée, Taravao en Polynésie,
 * Santeny annulée après confirmation, Puycelsi retirée sans gardien).
 */
const iso = (d: Date) => d.toISOString().slice(0, 10);
const day = (offset: number) => { const d = new Date(); d.setDate(d.getDate() + offset); return iso(d); };

const SITS = [
  { id: "puycelsi", title: "Garde à Puycelsi", status: "cancelled", city: "Puycelsi", user_id: "o-helen", start_date: day(-2), end_date: day(4), created_at: "2026-11-01T00:00:00Z", updated_at: "2026-11-25T00:00:00Z", owner: { first_name: "Helen" } },
  { id: "santeny", title: "Garde à Santeny", status: "cancelled", city: "Santeny", user_id: "o-sophie", start_date: day(23), end_date: day(30), cancelled_at: "2026-11-22T00:00:00Z", cancellation_reason: "Annulée à la demande de la propriétaire", cancelled_by: "o-sophie", created_at: "2026-11-02T00:00:00Z", owner: { first_name: "SOPHIE" } },
  { id: "reims", title: "Garde de chat à Reims", status: "archived", city: "Reims", user_id: "o-reims", start_date: day(-100), end_date: day(-77), review_j1_sent: true, review_j5_sent: true, review_j10_sent: true, review_j20_sent: true, created_at: "2026-08-01T00:00:00Z", owner: { first_name: "Claire" } },
  { id: "leval", title: "Cherche couple de gardien animaux", status: "completed", city: "Le val", user_id: "o-virginie", start_date: day(-19), end_date: day(-14), review_j1_sent: true, review_j5_sent: true, review_j10_sent: true, review_j20_sent: false, created_at: "2026-10-30T00:00:00Z", owner: { first_name: "Virginie" } },
  { id: "taravao", title: "Garde à Taravao, Tahiti", status: "confirmed", city: "Hauteur de Taravao", country: "PF", user_id: "o-karine", start_date: day(4), end_date: day(44), created_at: "2026-11-05T00:00:00Z", owner: { first_name: "Karine" } },
];
const ACCEPTED = [
  { sit_id: "reims", sitter_id: "s-reims", first_name: "Julie", last_name: "" },
  { sit_id: "leval", sitter_id: "s-magalie", first_name: "Magalie", last_name: "" },
  { sit_id: "taravao", sitter_id: "s-axelle", first_name: "Axelle", last_name: "" },
];
const TRAIL = [{ sit_id: "santeny" }, { sit_id: "reims" }];

const rowsFor = (table: string) =>
  table === "sits" ? SITS : table === "sit_status_history" ? TRAIL : [];

const chain = (table: string) => {
  const q: any = {};
  for (const k of ["select", "in", "eq", "order", "limit", "range", "insert", "update"]) q[k] = () => q;
  q.then = (res: any, rej: any) => Promise.resolve({ data: rowsFor(table), error: null }).then(res, rej);
  return q;
};
const rpc = (name: string) => {
  const data = name === "admin_get_accepted_sitters" ? ACCEPTED : [];
  const p: any = Promise.resolve({ data, error: null });
  return p;
};
vi.mock("@/hooks/use-mobile", () => ({ useIsMobile: () => true }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (t: string) => chain(t),
    rpc: (n: string) => rpc(n),
    auth: { getUser: () => Promise.resolve({ data: { user: { id: "admin" } } }) },
  },
}));

import AdminSitsManagement from "@/pages/admin/AdminSitsManagement";

beforeAll(() => {
  (globalThis as any).ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} };
});

describe("page Gardes au téléphone", () => {
  it("une carte par garde, sans tableau, avec le dossier à portée de pouce", async () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter><AdminSitsManagement /></MemoryRouter>
      </QueryClientProvider>,
    );
    const cards = await screen.findAllByTestId("garde-card");
    expect(cards).toHaveLength(4);
    expect(document.querySelector("table")).toBeNull();
    expect(cards[1].textContent).toContain("Virginie avec Magalie · Le Val");
    expect(cards[1].textContent).toContain("Prochaine relance J+20");
    expect(cards[3].textContent).toContain("gardien retiré");
    expect(within(cards[0]).getByRole("button", { name: "Voir le dossier" }).className).toContain("min-h-11");
  });
});
