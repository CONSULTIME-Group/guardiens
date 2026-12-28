/** Lot DIFF1 (28/12/2026) : diffuser quand tous les propriétaires sont absents, réaffichages expliqués. */
import { act } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { rpc } = vi.hoisted(() => ({ rpc: vi.fn(async (_n: string, _a: Record<string, unknown>) => ({ data: null, error: null })) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { rpc, functions: { invoke: vi.fn() }, auth: { getSession: async () => ({ data: { session: null } }) } },
}));

vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: null, isAuthenticated: false, activeRole: null, hasSession: false }) }));

import type { Gesture } from "@/lib/admin/gestures";
import { errorFamilyKey } from "@/lib/admin/errorPresentation";
import { installGlobalErrorLogger, redrawKey } from "@/lib/errorLogger";
import SearchListingCard from "@/components/search/listing/SearchListingCard";
import { GroupBroadcastDialog } from "@/pages/admin/_components/dashboard/GroupBroadcast";

const wrap = (node: React.ReactNode) => <QueryClientProvider client={new QueryClient()}><MemoryRouter>{node}</MemoryRouter></QueryClientProvider>;

describe("diffusion groupée", () => {
  const line = (id: string, days?: number) => ({
    key: `sit:${id}`, bucket: "later", family: "depart", title: `Garde ${id} : aucune candidature`, detail: "", chip: "Départ dans 26 jours", tone: "normal",
    kind: "broadcast", actionLabel: "", links: [], sort: 1, sitId: id, ownerAbsentDays: days,
    signals: [{ id: `s-${id}`, signal_type: "no_applications", metadata: { eligible_radius_km: 30 } }],
  }) as unknown as Gesture;

  it("tous absents : les annonces sont listées, décochées, et se cochent", () => {
    render(wrap(<GroupBroadcastDialog open onOpenChange={() => {}} lines={[line("a", 53), line("b", 17), line("c", 23)]} />));
    expect(screen.getAllByRole("checkbox")).toHaveLength(3);
    expect(screen.getByText(/Propriétaire absent depuis 53 jours/)).toBeTruthy();
    expect((screen.getByRole("button", { name: "Diffuser la sélection (0)" }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getAllByRole("checkbox")[1]);
    expect((screen.getByRole("button", { name: "Diffuser la sélection (1)" }) as HTMLButtonElement).disabled).toBe(false);
  });
  it("une relecture de la page garde les cases cochées", () => {
    const view = () => wrap(<GroupBroadcastDialog open onOpenChange={() => {}} lines={[line("a", 53), line("b", 17)]} />);
    const { rerender } = render(view());
    fireEvent.click(screen.getAllByRole("checkbox")[0]);
    rerender(view());
    expect(screen.getByRole("button", { name: "Diffuser la sélection (1)" })).toBeTruthy();
  });
  it("propriétaire présent : coché d'office", () => {
    render(wrap(<GroupBroadcastDialog open onOpenChange={() => {}} lines={[line("a", 53), line("b")]} />));
    expect(screen.getByRole("button", { name: "Diffuser la sélection (1)" })).toBeTruthy();
  });
});

describe("carte d'annonce servie depuis une copie gardée", () => {
  afterEach(() => { vi.useRealTimers(); document.body.innerHTML = ""; });
  it("l'heure qui tourne ne fait plus refaire la page", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const item = { id: "s1", type: "sit", title: "Garde de la maison, à Mezos", city: "Mezos", status: "published", published_at: "2026-12-27T08:30:00Z", start_date: "2027-03-12", end_date: "2027-03-16", pets: [] };
    const card = wrap(<SearchListingCard {...({ item, variant: "sit", index: 0 } as any)} />);
    vi.setSystemTime(new Date("2026-12-27T19:00:00Z"));
    const host = document.createElement("div");
    host.innerHTML = renderToString(card);
    document.body.append(host);
    expect(host.textContent).toContain("Publiée il y a 10 heures");
    vi.setSystemTime(new Date("2026-12-27T19:40:00Z"));
    const onRecoverableError = vi.fn();
    await act(async () => { hydrateRoot(host, card, { onRecoverableError }); });
    expect(onRecoverableError.mock.calls.map((c) => String(c[0]))).toEqual([]);
  });
});

describe("journal des réaffichages", () => {
  const M520 = "Uncaught Error: Minified React error #520; visit https://react.dev/errors/520 for the full message";
  beforeEach(() => { rpc.mockClear(); installGlobalErrorLogger(); });
  const fire = (cause: unknown, file: string) => window.dispatchEvent(new ErrorEvent("error", {
    message: M520, filename: `${window.location.origin}/assets/${file}`, lineno: 9, error: Object.assign(new Error("Minified React error #520"), { cause }),
  }));

  it("garde la vraie erreur, une seule empreinte d'une mise en ligne à l'autre", async () => {
    fire(new TypeError("x is not iterable"), "index-80gBSIdM.js");
    await vi.waitFor(() => expect(rpc).toHaveBeenCalledTimes(1));
    const sent = rpc.mock.calls[0][1] as { _stack: string; _context: { cause: string } };
    expect(sent._context.cause).toBe("x is not iterable");
    expect(sent._stack.startsWith("Cause : x is not iterable")).toBe(true);
    fire(new TypeError("x is not iterable"), "index-BT3BmIF2.js");
    await new Promise((r) => setTimeout(r, 20));
    expect(rpc).toHaveBeenCalledTimes(1);
  });
  it("un fichier coupé par le réseau n'ouvre pas de dossier", async () => {
    fire(new TypeError("Failed to fetch dynamically imported module: https://guardiens.fr/assets/a.js"), "index-80gBSIdM.js");
    await new Promise((r) => setTimeout(r, 20));
    expect(rpc).not.toHaveBeenCalled();
  });
  it("récidive : même famille de pages seulement", () => {
    const row = (pathname: string) => ({ message: M520, source: null, context: { pathname } });
    expect(errorFamilyKey(row("/contact"))).not.toBe(errorFamilyKey(row("/departement/paris")));
    expect(errorFamilyKey(row("/actualites/a"))).toBe(errorFamilyKey(row("/actualites/b")));
    expect(redrawKey("TypeError: x", null, "/")).toBeNull();
  });
});
