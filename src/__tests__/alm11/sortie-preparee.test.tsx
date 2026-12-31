/** Lot ALM11 : la page /sorties/proposer, montée en entier, ouvre le texte montré au visiteur. */
import { render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import "@/i18n";
import { prepDestination, prepText, prepWhat } from "@/lib/visitorPrep";

(globalThis as any).ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} };
const USER = vi.hoisted(() => ({ id: "u1", role: "both", firstName: "Claire" }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: USER, isAuthenticated: true, loading: false, refreshProfile: vi.fn() }) }));
vi.mock("@/hooks/useOutingsEnabled", () => ({ useOutingsEnabled: () => ({ enabled: true, loading: false, preview: false }) }));
vi.mock("@/lib/analytics", async (o) => ({ ...(await o<object>()), trackEvent: vi.fn() }));
vi.mock("@/components/PageMeta", () => ({ default: () => null }));
vi.mock("@/integrations/supabase/client", () => {
  const ok = Promise.resolve({ data: null, error: null, count: 0 });
  const q: any = new Proxy({}, { get: (_t, k) => (k === "then" ? ok.then.bind(ok) : () => q) });
  return { supabase: { from: () => q, rpc: () => ok, functions: { invoke: () => ok }, auth: { getSession: () => Promise.resolve({ data: { session: null } }), getUser: () => Promise.resolve({ data: { user: null } }) } } };
});

import SortieCreate from "@/pages/SortieCreate";

describe("ALM11 : une sortie préparée avant l'inscription", () => {
  it("ouvre sur le rendez-vous, l'invitation porte déjà le titre (lot PUBL1)", async () => {
    const answers = { what: ["balade"], when: "weekend", city: "Annecy" };
    render(<QueryClientProvider client={new QueryClient()}><MemoryRouter initialEntries={[prepDestination("sortie", answers)]}><SortieCreate /></MemoryRouter></QueryClientProvider>);
    await waitFor(() => expect(screen.getByTestId("publish-shell").dataset.step).toBe("rdv"));
    expect(screen.getByTestId("invitation").textContent).toContain(prepText("sortie", answers).title);
  });

  it.each(prepWhat("sortie").map((o) => o.key))("%s : titre et texte sont dans la relecture", async (key) => {
    const answers = { what: [key], when: "weekend", city: "Annecy" };
    const { container, unmount } = render(<QueryClientProvider client={new QueryClient()}><MemoryRouter initialEntries={[`${prepDestination("sortie", answers)}&etape=relire`]}><SortieCreate /></MemoryRouter></QueryClientProvider>);
    const shown = prepText("sortie", answers);
    await waitFor(() => expect((container.querySelector("#outing-title") as HTMLInputElement).value).toBe(shown.title));
    expect((container.querySelector("#outing-description") as HTMLTextAreaElement).value).toBe(shown.text);
    unmount();
  });
});
