import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

const h = vi.hoisted(() => ({ rows: [{ id: "s1" }] as any[], error: null as any, calls: [] as any[], toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {
  from: (t: string) => ({
    update: (v: any) => {
      const filters: any[] = [];
      const q: any = { eq: (c: string, x: unknown) => { filters.push([c, x]); return q; }, select: () => { h.calls.push(["update", t, v, filters]); return Promise.resolve({ data: h.error ? null : h.rows, error: h.error }); } };
      return q;
    },
    insert: (v: any) => { h.calls.push(["insert", t, v]); return Promise.resolve({ error: null }); },
  }),
  auth: { getUser: () => Promise.resolve({ data: { user: { id: "admin-1" } } }) },
} }));
vi.mock("sonner", () => ({ toast: h.toast }));
import { RepublishListingDialog } from "@/pages/admin/_components/listings/RepublishListingDialog";
import { canRepublishListing, republishBlockedByDates } from "@/lib/admin/listingRepublish";
import { withdrawListingUpdate } from "@/lib/admin/listingWithdraw";
import { TEAM_WITHDRAWN_REASON } from "@/lib/unpublishReason";

const TODAY = "2026-12-31";
const sit = { id: "s1", user_id: "o1", city: "Essaouira", start_date: "2027-01-01", end_date: "2027-06-30", ...withdrawListingUpdate("2026-12-31T07:08:00Z"), owner: { first_name: "aurelie", last_seen_at: "2026-12-17T08:24:00Z" } };
const onClose = vi.fn(); const onDone = vi.fn(); const onAskDates = vi.fn();
const show = (l: any = sit, applications: number | null = 0) => render(<RepublishListingDialog listing={l} applications={applications} today={TODAY} onClose={onClose} onDone={onDone} onAskDates={onAskDates} />);

beforeEach(() => { vi.clearAllMocks(); h.calls.length = 0; h.rows = [{ id: "s1" }]; h.error = null; });

describe("ANN11, quand le geste est proposé", () => {
  it("seulement sur un retrait fait par l'équipe", () => {
    expect(canRepublishListing(sit)).toBe(true);
    expect(canRepublishListing({ ...sit, last_unpublished_reason: "found_offline" })).toBe(false);
    expect(canRepublishListing({ ...sit, last_unpublished_reason: null })).toBe(false);
    expect(canRepublishListing({ ...sit, status: "published" })).toBe(false);
    expect(canRepublishListing({ status: "draft" })).toBe(false);
  });
  it("les dates suivent la règle d'expiration de la tâche horaire", () => {
    expect(republishBlockedByDates(sit, TODAY)).toBe(false);
    expect(republishBlockedByDates({ start_date: "2026-12-20", end_date: "2027-01-28" }, TODAY)).toBe(false);
    expect(republishBlockedByDates({ start_date: "2026-12-20", end_date: "2027-01-03" }, TODAY)).toBe(true);
    expect(republishBlockedByDates({ start_date: "2026-12-10", end_date: "2026-12-30" }, TODAY)).toBe(true);
  });
  it("la page Annonces le propose sur la ligne et dans le menu, et monte la fenêtre", () => {
    const page = readFileSync("src/pages/admin/AdminListings.tsx", "utf8");
    expect(page.match(/canRepublishListing\(listing\) &&/g)).toHaveLength(2);
    expect(page).toContain("<RepublishListingDialog");
  });
});

describe("ANN11, la fenêtre", () => {
  it("dit l'absence du propriétaire et les candidatures, puis republie et journalise", async () => {
    show(sit, 2);
    const text = screen.getByTestId("republish-effect").textContent;
    expect(text).toContain("Aucun message ne part à Aurelie");
    expect(text).toContain("17 décembre");
    expect(text).toContain("Les 2 candidatures conservées reprennent leur place");
    fireEvent.click(screen.getByTestId("republish-submit"));
    await waitFor(() => expect(onDone).toHaveBeenCalled());
    expect(h.calls[0]).toEqual(["update", "sits", { status: "published", unpublished_at: null, last_unpublished_reason: null },
      [["id", "s1"], ["status", "draft"], ["last_unpublished_reason", TEAM_WITHDRAWN_REASON]]]);
    expect(h.calls[1]).toEqual(["insert", "admin_action_logs", expect.objectContaining({ action: "restore_listing", target_id: "s1", admin_id: "admin-1" })]);
    expect(onClose).toHaveBeenCalled();
  });
  it("refus de la base : le motif s'affiche, la fenêtre reste ouverte", async () => {
    h.error = { message: "Ajoutez au moins une photo" };
    show();
    fireEvent.click(screen.getByTestId("republish-submit"));
    await waitFor(() => expect(h.toast.error).toHaveBeenCalledWith(expect.stringContaining("Ajoutez au moins une photo")));
    expect(onClose).not.toHaveBeenCalled();
    expect(h.calls).toHaveLength(1);
  });
  it("annonce changée entre-temps : rien au journal, liste rechargée", async () => {
    h.rows = [];
    show();
    fireEvent.click(screen.getByTestId("republish-submit"));
    await waitFor(() => expect(onDone).toHaveBeenCalled());
    expect(h.calls).toHaveLength(1);
    expect(h.toast.success).not.toHaveBeenCalled();
  });
  it("garde presque finie : seulement écrire au propriétaire", () => {
    const old = { ...sit, start_date: "2026-12-20", end_date: "2027-01-03" };
    show(old);
    expect(screen.queryByTestId("republish-submit")).toBeNull();
    fireEvent.click(screen.getByText("Écrire à Aurelie"));
    expect(onAskDates).toHaveBeenCalledWith(old);
  });
});
