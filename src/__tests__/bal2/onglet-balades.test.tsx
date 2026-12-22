/** Lot BAL2 (22/12/2026) : une balade reçue remonte, se relit sur un plan, et une balade publiée se retire. */
import { readFileSync } from "node:fs";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildGestures } from "@/lib/admin/gestures";
import { buildWorkList } from "../../../supabase/functions/_shared/admin-work-list.ts";
import { walkWait } from "@/lib/admin/walksAdmin";

const m = vi.hoisted(() => ({ data: null as unknown, review: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: async (f: string) => ({ data: f === "admin_walks_overview" ? m.data : null, error: null }) } }));
vi.mock("@/hooks/useAdminBadges", () => ({ refreshAdminBadges: vi.fn() }));
vi.mock("@/lib/admin/adminJournal", () => ({ logAdminAction: vi.fn(async () => ({ ok: true })) }));
vi.mock("@/components/outings/OutingMapSlot", () => ({ default: ({ label }: { label: string }) => <div data-testid="map">{label}</div> }));
vi.mock("@/lib/walks", async (o) => ({ ...(await o<typeof import("@/lib/walks")>()), reviewWalk: m.review }));
import { WalksTab } from "@/pages/admin/_components/entraide/WalksTab";

const NOW = Date.parse("2026-12-22T15:00:00Z");
const row = (oldest: string | null, count = 1) =>
  buildGestures(buildWorkList({ queues: [{ key: "walks", count, oldest }] }, NOW), NOW)[0];

describe("Vue d'ensemble", () => {
  it("une balade reçue attend dans la semaine, puis presse après 48 h", () => {
    expect(row("2026-12-22T08:00:00Z")).toMatchObject({ title: "Relire 1 balade", bucket: "week", chip: "Cette semaine", tone: "normal", actionLabel: "Relire", link: "/admin/small-missions?tab=balades" });
    expect(row("2026-12-20T08:00:00Z", 2)).toMatchObject({ title: "Relire 2 balades", bucket: "today", chip: "Attend depuis 2 jours", tone: "urgent" });
    expect(row(null, 0)).toBeUndefined();
  });
  it("les autres files gardent leur échéance", () => {
    const g = buildGestures(buildWorkList({ queues: [{ key: "reports", count: 1, oldest: "2026-12-01T08:00:00Z" }] }, NOW), NOW)[0];
    expect(g).toMatchObject({ bucket: "today", chip: "Aujourd'hui", tone: "normal" });
  });
  it("même seuil dans l'onglet", () => {
    expect(walkWait("2026-12-20T16:00:00Z", NOW)).toEqual({ label: "Reçue hier", urgent: false });
    expect(walkWait("2026-12-20T14:00:00Z", NOW)).toEqual({ label: "Attend depuis 2 jours", urgent: true });
  });
});

const walk = (x: object) => ({
  id: "w1", kind: "membre", status: "en_relecture", name: "Le tour du lac", city: "Lyon", guide_slug: "lyon", start_label: "Parc de la Tête d'Or", start_lat: 45.7774, start_lng: 4.8551,
  start_from_guide: true, duration_min: 60, distance_band: "2_4", shape: "boucle", leash: "inconnu", water: false, shade: false, body: "Le tour du lac le matin.", photos: [], auto_flags: [],
  review_note: null, created_at: "2026-12-20T08:00:00Z", updated_at: "2026-12-20T08:00:00Z", from_sit: false, author_id: "a1", author_first_name: "CLAIRE", home_km: null, ...x,
});
const show = () => render(<QueryClientProvider client={new QueryClient()}><MemoryRouter><WalksTab search="" /></MemoryRouter></QueryClientProvider>);

describe("onglet Balades", () => {
  beforeEach(() => {
    m.review.mockReset().mockResolvedValue({ slug: "s", guide_slug: "lyon" });
    m.data = {
      queue: [walk({}), walk({ id: "w2", status: "a_corriger", name: "Les quais", review_note: "Où se garer ?" })],
      published: [{ id: "w3", kind: "membre", name: "Le Rosaire", city: "Lyon", guide_slug: "lyon", slug: "rosaire-1", author_id: "a2", author_first_name: "Marc", published_at: "2026-12-10T08:00:00Z", thanks_count: 3 }],
      counters: { opened: 5, form_shown: 0, sent: 0, published: 1, guides: 146, guides_with_walk: 1, dog_sits: 14, dog_sits_with_walk: 0 },
    };
  });
  afterEach(cleanup);

  it("montre le départ sur un plan, sans coordonnées, et publie", async () => {
    show();
    expect(await screen.findByText("À relire · 1")).toBeTruthy();
    expect(screen.getByTestId("map").textContent).toBe("Départ : Parc de la Tête d'Or");
    expect(screen.getByTestId("walk-review").textContent).toContain("Claire");
    expect(screen.getByTestId("walk-review").textContent).not.toContain("45.77");
    expect(screen.getByTestId("walks-waiting").textContent).toContain("Où se garer ?");
    fireEvent.click(screen.getByTestId("walk-publish"));
    await waitFor(() => expect(m.review).toHaveBeenCalledWith("w1", "publiee", null));
  });
  it("demander une précision passe par un mot", async () => {
    show();
    fireEvent.click(await screen.findByRole("button", { name: "Demander une précision" }));
    const send = screen.getByRole("button", { name: "Envoyer la demande" }) as HTMLButtonElement;
    expect(send.disabled).toBe(true);
    fireEvent.change(screen.getByTestId("walk-note"), { target: { value: "Quelle entrée du parc ?" } });
    fireEvent.click(send);
    await waitFor(() => expect(m.review).toHaveBeenCalledWith("w1", "a_corriger", "Quelle entrée du parc ?"));
  });
  it("retirer une balade publiée se confirme", async () => {
    show();
    expect((await screen.findByRole("link", { name: "Voir" })).getAttribute("href")).toBe("/guides/lyon/balades/rosaire-1");
    fireEvent.click(screen.getByTestId("walk-withdraw"));
    expect(m.review).not.toHaveBeenCalled();
    const b = await screen.findAllByRole("button", { name: "Retirer" });
    fireEvent.click(b[b.length - 1]);
    await waitFor(() => expect(m.review).toHaveBeenCalledWith("w3", "retiree", null));
  });
  it("aucun tiret long", () => {
    for (const f of ["src/pages/admin/_components/entraide/WalksTab.tsx", "src/lib/admin/walksAdmin.ts", "src/components/walks/DogWalkQuestion.tsx"]) expect(readFileSync(f, "utf8")).not.toMatch(/[\u2013\u2014]/);
  });
});
