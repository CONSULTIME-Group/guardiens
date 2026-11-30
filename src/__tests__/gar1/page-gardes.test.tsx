import { describe, it, expect, vi, beforeAll } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

/**
 * Lot GAR1 : rendu de la page Gardes sur un relevé simulé, calqué sur la base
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
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (t: string) => chain(t),
    rpc: (n: string) => rpc(n),
    auth: { getUser: () => Promise.resolve({ data: { user: { id: "admin" } } }) },
  },
}));

import AdminSitsManagement from "@/pages/admin/AdminSitsManagement";

beforeAll(() => {
  // Sheet (Radix) lit ces API absentes de jsdom.
  (globalThis as any).ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} };
});

const mount = () => render(
  <QueryClientProvider client={new QueryClient()}>
    <MemoryRouter><AdminSitsManagement /></MemoryRouter>
  </QueryClientProvider>,
);

describe("page Gardes, rendu", () => {
  it("montre les gardes avec gardien accepté, archivées comprises, et écarte le retrait sans gardien", async () => {
    mount();
    expect(await screen.findByText("Garde de chat à Reims")).toBeTruthy();
    expect(screen.getByText("Cherche couple de gardien animaux")).toBeTruthy();
    expect(screen.getByText("Garde à Santeny")).toBeTruthy();
    expect(screen.queryByText("Garde à Puycelsi")).toBeNull();
    const titles = screen.getAllByTestId("garde-title-link").map((a) => a.textContent);
    expect(titles).toEqual(["Garde à Taravao, Tahiti", "Cherche couple de gardien animaux", "Garde de chat à Reims", "Garde à Santeny"]);
    // Ville remise en forme, outre-mer sans badge de pays étranger.
    expect(screen.getByText("Le Val")).toBeTruthy();
    expect(screen.queryByText("Polynésie française")).toBeNull();
    // Alerte des 14 jours : Le Val et Reims.
    expect(screen.getByText(/2 gardes avec un avis manquant 14 jours après la fin/)).toBeTruthy();
  });

  it("le dossier du Val propose d'écrire aux deux parties", async () => {
    mount();
    const row = (await screen.findByText("Cherche couple de gardien animaux")).closest("tr")!;
    expect(within(row).getByTestId("garde-reviews-cell").textContent).toContain("Prochaine relance J+20");
    fireEvent.click(within(row).getByRole("button", { name: "Voir le dossier" }));
    const actions = await screen.findByTestId("garde-reviews-actions");
    expect(actions.textContent).toContain("Les deux avis restent à déposer.");
    expect(within(actions).getByTestId("garde-write-owner-review").textContent).toBe("Écrire à Virginie");
    expect(within(actions).getByTestId("garde-write-sitter-review").textContent).toBe("Écrire à Magalie");
    expect(screen.queryByText("Cette garde ne demande aucune action.")).toBeNull();
    // Le message prêt part vers le formulaire d'avis, rien n'est envoyé sans clic.
    fireEvent.click(within(actions).getByTestId("garde-write-owner-review"));
    expect(await screen.findByDisplayValue("Un mot sur votre garde")).toBeTruthy();
    expect(screen.getByDisplayValue("Déposer mon avis")).toBeTruthy();
    expect(screen.getByDisplayValue("https://guardiens.fr/review/leval")).toBeTruthy();
  });
});
