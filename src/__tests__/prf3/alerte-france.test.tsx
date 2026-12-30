import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const h = vi.hoisted(() => ({ state: "immediate", zones: {} as Record<string, unknown>, rpc: vi.fn(), del: vi.fn(), fail: false }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "u1" } }) }));
vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    rpc: (name: string, args: unknown) => {
      h.rpc(name, args);
      if (name === "get_alert_zone_options") return Promise.resolve({ data: h.zones, error: null });
      if (name === "my_alert_email_state") return Promise.resolve({ data: h.state, error: null });
      return Promise.resolve(h.fail ? { data: null, error: { message: "panne" } } : { data: "al1", error: null });
    },
    from: () => ({
      upsert: () => Promise.resolve({ error: null }),
      delete: () => ({ eq: (_: string, id: string) => ({ eq: () => ({ select: () => { h.del(id); return Promise.resolve({ data: [{ id }], error: null }); } }) }) }),
    }),
  },
}));

import AlerteFrance from "@/components/ma-page/AlerteFrance";
import { goesAllOverFrance } from "@/lib/maPage";

const zones = (alerts: unknown[] = [], active = 0) => ({ located: true, city: "Lyon", postal_code: "69005", departement: null, departement_name: null, open_sits: { r100: 2, departement: null, france: 12 }, alerts, active_alerts: active });
const open = (offer = true) => render(<QueryClientProvider client={new QueryClient()}><MemoryRouter><AlerteFrance offer={offer} /></MemoryRouter></QueryClientProvider>);
const created = () => h.rpc.mock.calls.filter((c) => c[0] === "create_alert_preference");
const CTA = "Recevoir aussi ces annonces";

describe("PRF3 · recevoir aussi ces annonces", () => {
  beforeEach(() => { h.state = "immediate"; h.zones = zones(); h.fail = false; h.rpc.mockClear(); h.del.mockClear(); });

  it("se propose quand la réponse couvre la France entière", () => {
    expect([["local"], ["region:FR-BRE"], ["country:ES"], ["country:FR"], ["continent:EU"], ["world"]].map(goesAllOverFrance)).toEqual([false, false, false, true, true, true]);
  });
  it("ne crée rien sans le geste, puis une seule alerte, et « Annuler » la retire", async () => {
    open();
    const cta = await screen.findByRole("button", { name: CTA });
    expect(screen.getByText(/12 gardes ouvertes aujourd'hui/)).toBeTruthy();
    expect(created()).toHaveLength(0);
    fireEvent.click(cta);
    expect(await screen.findByText(/C'est noté/)).toBeTruthy();
    expect(created()).toHaveLength(1);
    expect(created()[0][1]).toMatchObject({ p_zone_type: "france", p_alert_types: ["gardes", "new_sit"] });
    fireEvent.click(screen.getByRole("button", { name: "Annuler" }));
    expect(await screen.findByRole("button", { name: CTA })).toBeTruthy();
    expect(h.del).toHaveBeenCalledWith("al1");
  });
  it("dit l'échec et garde le bouton", async () => {
    h.fail = true;
    open();
    fireEvent.click(await screen.findByRole("button", { name: CTA }));
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.getByRole("button", { name: CTA })).toBeTruthy();
  });
  it("déjà abonné à la France entière : le dit, sans bouton", async () => {
    h.zones = zones([{ zone_type: "region", radius_km: null, departement: null, region_code: "FR" }], 1);
    open();
    expect(await screen.findByText(/Vous recevez les nouvelles gardes de toute la France/)).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });
  it.each([["emails coupés", () => { h.state = "off"; }, true], ["un email par semaine", () => { h.state = "digest"; }, true], ["cinq zones", () => { h.zones = zones([], 5); }, true], ["une région seulement", () => {}, false]])("%s : mène au réglage", async (_, set, offer) => {
    set();
    open(offer);
    const link = await screen.findByRole("link", { name: "choisir mes alertes" });
    expect(link.getAttribute("href")).toContain("/settings?section=alerts");
    await waitFor(() => expect(screen.queryByRole("button")).toBeNull());
  });
});
