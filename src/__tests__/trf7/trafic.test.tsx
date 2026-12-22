/** Lot TRF-7 (22/12/2026) : ce qui a changé, ce qu'il y a à faire, les mêmes personnes du début à la fin. */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { readFileSync } from "node:fs";

const h = vi.hoisted(() => ({ rpc: vi.fn(), board: null as any }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: h.rpc, from: () => { const p: any = new Proxy(() => {}, { get: (_, k) => (k === "then" ? (r: any) => r({ data: [], error: null, count: 0 }) : () => p) }); return p; } } }));

import AdminTraffic from "@/pages/admin/AdminTraffic";
import { enginesLine, isDown, normalizeTrafficBoard, sourceRows, trafficHeadline, trafficTodos, visitsPerSignup } from "@/lib/admin/trafficBoard";

const now = Date.parse("2026-12-22T22:00:00Z");
const ch = (channel: string, signups: number, prev_signups: number, visits: number, prev_visits: number, owners = 0, published = 0, last_visit = "2026-12-22T20:00:00Z", tracked_signups = signups + prev_signups) => ({ channel, signups, prev_signups, visits, prev_visits, owners, published, last_visit, tracked_signups, paused_at: null });
const RAW = {
  days: 14, read_at: "2026-12-22T22:00:00Z", compare_sources: true, signups: 65, prev_signups: 124,
  channels: [ch("ia", 29, 37, 214, 298, 27, 9), ch("direct", 16, 21, 1369, 1234, 10, 2), ch("recherche_naturelle", 10, 18, 361, 414, 21, 6), ch("facebook", 8, 33, 291, 727, 19, 1),
    ch("google_ads", 0, 14, 0, 161, 11, 2, "2026-12-08T10:00:00Z", 21), ch("autre_site", 2, 0, 27, 63, 1, 1), ch("email", 0, 1, 181, 214), ch("instagram", 0, 0, 3, 5), ch("retour_membre", 0, 0, 863, 1027)],
  weeks: [["2026-11-16", 49], ["2026-11-23", 48], ["2026-11-30", 68], ["2026-12-07", 37], ["2026-12-14", 39]].map(([monday, signups]) => ({ monday, signups })),
  people: { created: 274, confirmed: 260, acted: 59, owners: 89, started: 38, published: 21 }, left_sits: 60,
  arrivals: { ia: { visits: 512, signups: 66, from: [{ name: "chatgpt.com", visits: 512 }], pages: [{ path: "/", visits: 245, signups: 50 }] }, recherche_naturelle: { visits: 775, signups: 28, from: [], pages: [] } },
};
const board = (over = {}) => normalizeTrafficBoard({ ...RAW, ...over });

describe("TRF-7, règles", () => {
  it("dit la baisse et d'où elle vient", () => {
    const head = trafficHeadline(board());
    expect(head.title).toBe("65 inscrits en 14 jours, contre 124 les 14 jours d'avant");
    expect(head.text).toBe("Facebook et Google Ads : 39 inscrits de moins. Première source : Assistants IA, 29 inscrits.");
  });
  it("aucune comparaison par source avant le début du suivi", () => {
    expect(trafficHeadline(board({ compare_sources: false })).text).toBe("Première source : Assistants IA, 29 inscrits.");
    expect(trafficHeadline(board({ days: null, prev_signups: null, compare_sources: false })).title).toBe("65 inscrits depuis le 12 novembre");
    expect(trafficTodos(board({ compare_sources: false }), now).some((t) => t.kind === "publication")).toBe(false);
  });
  it("trois gestes : publier, trancher l'arrêt, regarder la meilleure source", () => {
    const t = trafficTodos(board(), now);
    expect(t.map((x) => x.key)).toEqual(["down-facebook", "stop-google_ads", "best"]);
    expect(t[1].title).toBe("Google Ads : dernière visite le 8 décembre");
    expect(t[2].title).toContain("9 propriétaires sur 27");
  });
  it("un arrêt voulu se tait, jusqu'à la visite suivante", () => {
    const ads = (over: object) => board({ channels: RAW.channels.map((c) => (c.channel === "google_ads" ? { ...c, ...over } : c)) });
    expect(trafficTodos(ads({ paused_at: "2026-12-20T00:00:00Z" }), now).some((t) => t.kind === "stopped")).toBe(false);
    expect(trafficTodos(ads({ paused_at: "2026-12-01T00:00:00Z" }), now).some((t) => t.kind === "stopped")).toBe(true);
  });
  it("le tableau retombe sur le total, retours de membres à part", () => {
    const rows = sourceRows(board(), now);
    expect(rows.reduce((s, r) => s + r.signups, 0)).toBe(65);
    expect(rows.reduce((s, r) => s + r.prev, 0)).toBe(124);
    expect(rows.reduce((s, r) => s + r.owners, 0)).toBe(89);
    const by = (k: string) => visitsPerSignup(rows.find((r) => r.key === k)!);
    expect([by("ia"), by("google_ads"), by("reseaux")]).toEqual(["7", "à l'arrêt", "3 visites"]);
    expect(isDown({ signups: 29, prev_signups: 37 })).toBe(false);
    expect(isDown({ signups: 1, prev_signups: 3 })).toBe(false);
  });
  it("nomme les assistants", () => {
    expect(enginesLine(board().arrivals.ia)).toBe("Toutes viennent de ChatGPT.");
    expect(enginesLine({ visits: 3, signups: 0, pages: [], from: [{ name: "chatgpt.com", visits: 1 }, { name: "chatgpt", visits: 1 }, { name: "perplexity.ai", visits: 1 }] })).toBe("ChatGPT 2, Perplexity 1.");
  });
  it("une réponse illisible donne un tableau vide", () => { expect(normalizeTrafficBoard(null).signups).toBe(0); });
});

const open = (url: string) => render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter initialEntries={[url]}><AdminTraffic /></MemoryRouter></QueryClientProvider>);

describe("TRF-7, écrans", () => {
  beforeEach(() => {
    h.rpc.mockReset();
    h.rpc.mockImplementation(async (name: string) => ({ error: null, data: name === "admin_traffic_board" ? RAW : name === "get_signup_funnel_metrics" ? { blocked_reasons: [{ reason: "terms_not_accepted", volume: 44 }], failed_by_code: [{ code: "weak_password", volume: 24 }] } : null }));
  });
  it("sources : la tendance, puis le geste ; le détail se lit une fois ouvert", async () => {
    open("/admin/traffic");
    expect((await screen.findByTestId("traffic-headline")).textContent).toContain("contre 124");
    expect(h.rpc).toHaveBeenCalledWith("admin_traffic_board", { p_days: 14 });
    expect(h.rpc.mock.calls.some(([n]) => n === "admin_channel_leads")).toBe(false);
    fireEvent.click(within(screen.getByTestId("leads-detail")).getByRole("button"));
    await waitFor(() => expect(h.rpc.mock.calls.some(([n]) => n === "admin_channel_leads")).toBe(true));
    fireEvent.click(screen.getByRole("button", { name: "Arrêt voulu" }));
    await waitFor(() => expect(h.rpc).toHaveBeenCalledWith("admin_pause_traffic_source", { p_channel: "google_ads", p_paused: true }));
  }, 20000);
  it("où ça bloque : tout le suivi par défaut, des personnes, un geste par frein", async () => {
    open("/admin/traffic?tab=interne");
    expect((await screen.findByTestId("people-headline")).textContent).toBe("59 nouveaux inscrits sur 274 ont agi");
    expect(h.rpc).toHaveBeenCalledWith("admin_traffic_board", { p_days: null });
    expect(await screen.findByText("51 propriétaires inscrits ont encore leur annonce à commencer")).toBeTruthy();
    expect(await screen.findByText(/44 envois arrêtés : conditions à cocher/)).toBeTruthy();
    expect(h.rpc.mock.calls.some(([n]) => n === "admin_analytics_event_counts")).toBe(false);
  }, 20000);
  it("aucun mot de métier à l'écran, aucun tiret long", () => {
    for (const f of ["src/pages/admin/AdminTraffic.tsx", "src/components/admin/traffic/SourcesTab.tsx", "src/components/admin/traffic/PeopleTab.tsx", "src/components/admin/traffic/ArrivalsCards.tsx", "src/lib/admin/trafficBoard.ts"]) {
      const s = readFileSync(f, "utf8");
      expect(s).not.toMatch(/[\u2013\u2014]/);
      expect(s).not.toMatch(/>\s*(Leads|Entonnoir|SEO et IA)\s*</);
    }
  });
});
