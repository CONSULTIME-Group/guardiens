import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";

const iso = (d: number) => new Date(Date.now() + d * 86_400_000).toISOString();
const h = vi.hoisted(() => ({ sits: [] as any[], follow: [] as any[], followError: null as any, apps: [] as any[], failFor: "", calls: [] as any[] }));
vi.mock("@/integrations/supabase/client", () => {
  const chain = (t: string): any => new Proxy({}, { get: (_x, k: string) => k === "then"
    ? (ok: any) => Promise.resolve({ data: t === "sits" ? h.sits : [], error: null }).then(ok) : () => chain(t) });
  return { supabase: {
    from: chain,
    rpc: (n: string, a: any) => {
      h.calls.push([n, a]);
      if (n === "admin_listings_follow") return Promise.resolve({ data: h.followError ? null : h.follow, error: h.followError });
      if (n === "admin_get_listing_applications") return Promise.resolve({ data: h.apps, error: null });
      if (n === "admin_send_message_to_user" && a.p_target_user_id === h.failFor) return Promise.resolve({ data: null, error: { message: "non" } });
      return Promise.resolve({ data: [], error: null });
    },
    auth: { getUser: () => Promise.resolve({ data: { user: { id: "admin-1" } } }) },
    functions: { invoke: (n: string, a: any) => { h.calls.push([n, a.body]); return Promise.resolve({ data: { tiers: [30, 60, 100, 150, 200].map((km) => ({ km, count: km === 200 ? 7 : 0 })), national: null }, error: null }); } },
  } };
});
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "admin-1" }, logout: vi.fn(), isAuthenticated: true, loading: false }) }));
vi.mock("@/hooks/useAdmin", () => ({ useAdmin: () => ({ isAdmin: true, loading: false }) }));
vi.mock("@/hooks/useFeatureFlag", () => ({ useFeatureFlag: () => ({ enabled: true, loading: false }) }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn(), warning: vi.fn() } }));
import AdminListings from "@/pages/admin/AdminListings";

const sit = (id: string, city: string, start: number, seen: number) => ({
  id, user_id: `o-${id}`, title: "Garde", status: "published", city, country: "FR", start_date: iso(start).slice(0, 10), end_date: iso(start + 7).slice(0, 10),
  published_at: iso(-30), created_at: iso(-31), updated_at: iso(-30), cover_photo_url: null, owner: { first_name: "CLAUDIA", last_name: "D", last_seen_at: iso(seen) },
});
const fol = (sit_id: string, x = {}) => ({ sit_id, waiting_count: 0, discussing_count: 0, refused_count: 0, to_notify_ids: [], ...x });
const show = () => render(<QueryClientProvider client={new QueryClient()}><MemoryRouter initialEntries={["/admin/listings"]}><AdminListings /></MemoryRouter></QueryClientProvider>);

beforeEach(() => {
  h.calls.length = 0; h.failFor = ""; h.followError = null;
  h.sits = [sit("a", "Paris", 40, -20), sit("b", "CEZAC", 45, -1), sit("c", "Pabu", 50, -1)];
  h.follow = [
    fol("a", { waiting_count: 2, oldest_waiting_at: iso(-9), newest_waiting_at: iso(-8), to_notify_ids: ["g1", "g2"] }),
    fol("b"),
    fol("c", { gesture_kind: "shared", gesture_at: iso(-1), return_at: iso(2) }),
  ];
  h.apps = [{ sitter_id: "g1", first_name: "Fien", created_at: iso(-9) }, { sitter_id: "g2", first_name: "Bea", created_at: iso(-8) }];
});

describe("ANN8, rendu de la page", () => {
  it("range les annonces, propose le geste et montre « Changer » sur chaque photo", async () => {
    show();
    const todo = await screen.findByTestId("board-todo");
    expect(within(todo).getAllByTestId("board-row")).toHaveLength(2);
    expect(screen.getByTestId("board-waiting").textContent).toContain("Pabu");
    expect(await within(todo).findByText("Diffuser à 7 gardiens")).toBeTruthy();
    expect(todo.textContent).toContain("Cezac");
    expect(screen.getAllByTestId("cover-change")).toHaveLength(3);
    expect(h.calls.filter((c) => c[0] === "send-listing-proximity").every((c) => c[1].mode === "preview")).toBe(true);
  });
  it("prévient chacun une fois ; après un échec, seuls restent les non prévenus", async () => {
    h.failFor = "g2";
    show();
    fireEvent.click(await screen.findByText("Prévenir les 2 candidats"));
    const send = await screen.findByTestId("notify-send");
    await waitFor(() => expect(send.textContent).toBe("Envoyer à 2 candidats"));
    fireEvent.click(send);
    await waitFor(() => expect(screen.getByTestId("notify-send").textContent).toBe("Envoyer à 1 candidat"));
    const sent = h.calls.filter((c) => c[0] === "admin_send_message_to_user");
    expect(sent.map((c) => c[1].p_target_user_id)).toEqual(["g1", "g2"]);
    expect(sent[0][1].p_content).toMatch(/^Bonjour Fien,/);
    expect(h.calls.find((c) => c[0] === "admin_log_listing_gesture")[1]).toMatchObject({ p_kind: "candidates_notified", p_target_ids: ["g1"] });
  });
  it("fonction absente : l'ancienne liste reste ; lecture en échec : elle se dit", async () => {
    h.followError = { code: "PGRST202", message: "absente" };
    const a = show();
    expect(await screen.findByTestId("urgency-counters")).toBeTruthy();
    expect(screen.queryByText(/Suivi des gestes/)).toBeNull();
    a.unmount();
    h.followError = { code: "500", message: "panne" };
    show();
    expect(await screen.findByText(/Suivi des gestes et des attentes/)).toBeTruthy();
  });
});
