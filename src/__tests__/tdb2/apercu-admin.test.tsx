/** Lot TDB2e : aperçu admin. Les vrais écrans, des exemples, et rien qui parte. */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const h = vi.hoisted(() => {
  const calls: string[] = [];
  const chain: any = new Proxy(() => undefined, {
    get: (_t, k: string) => {
      if (k === "then") return (ok: any) => Promise.resolve({ data: null, error: null }).then(ok);
      if (["insert", "update", "upsert", "delete", "invoke"].includes(k)) calls.push(k);
      return () => chain;
    },
  });
  return { calls, chain, admin: { isAdmin: true, loading: false }, toast: vi.fn() };
});
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: () => h.chain, rpc: () => h.chain, functions: { invoke: () => { h.calls.push("invoke"); return Promise.resolve({ data: null, error: null }); } }, auth: { getSession: async () => ({ data: { session: null } }) } } }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "me", role: "both", firstName: "Jeremie" }, activeRole: "owner" }) }));
vi.mock("@/hooks/useAdmin", () => ({ useAdmin: () => h.admin }));
vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));
vi.mock("sonner", () => ({ toast: Object.assign(h.toast, { success: vi.fn(), error: vi.fn() }) }));
vi.mock("@/hooks/useKeysGrades", async (orig) => ({ ...(await orig<any>()), useKeysEnabled: () => ({ enabled: true, loading: false, preview: false }) }));

import HomePreview from "@/components/home2/HomePreview";
import HomePreviewGate from "@/components/home2/HomePreviewGate";
import { SCENES, sceneData } from "@/lib/homePreviewScenes";
import { HOME_V2_KEY } from "@/lib/homeV2Switch";

const TODAY = "2026-12-26";
const mount = (ui: any) => render(<QueryClientProvider client={new QueryClient()}><MemoryRouter>{ui}</MemoryRouter></QueryClientProvider>);
const choose = (key: string) => fireEvent.change(screen.getByTestId("home-preview-select"), { target: { value: key } });
beforeEach(() => { h.calls.length = 0; h.toast.mockClear(); h.admin.isAdmin = true; sessionStorage.clear(); localStorage.clear(); });

describe("porte", () => {
  it("un membre garde son accueil, même avec ?accueil=2", () => {
    sessionStorage.setItem(HOME_V2_KEY, "on");
    h.admin.isAdmin = false;
    mount(<HomePreviewGate desktop today={TODAY}><p>vrai accueil</p></HomePreviewGate>);
    expect(screen.getByText("vrai accueil")).toBeTruthy();
    expect(screen.queryByTestId("home-preview-select")).toBeNull();
  });
  it("sans ?accueil=2, aucun sélecteur, même pour un admin", () => {
    mount(<HomePreviewGate desktop today={TODAY}><p>vrai accueil</p></HomePreviewGate>);
    expect(screen.queryByTestId("home-preview-select")).toBeNull();
  });
  it("un admin voit le sélecteur au-dessus de son vrai accueil", async () => {
    sessionStorage.setItem(HOME_V2_KEY, "on");
    mount(<HomePreviewGate desktop today={TODAY}><p>vrai accueil</p></HomePreviewGate>);
    await waitFor(() => expect(screen.getByTestId("home-preview-select")).toBeTruthy());
    expect(screen.getByText("vrai accueil")).toBeTruthy();
  });
});

describe("situations", () => {
  it.each(SCENES.map((s) => [s.key, s.space] as const))("%s s'affiche avec son bloc du jeu", (key, space) => {
    mount(<HomePreview desktop={false} today={TODAY}><p>vrai accueil</p></HomePreview>);
    choose(key);
    expect(screen.queryByText("vrai accueil")).toBeNull();
    expect(screen.getByTestId(space === "owner" ? "owner-home-v2" : "sitter-home-v2")).toBeTruthy();
    if (key === "cle") expect(screen.getByTestId("key-complete")).toBeTruthy();
    else if (!["echange", "postule", "loin"].includes(key)) expect(screen.getByTestId("week-gesture").getAttribute("data-first-key")).toBe(key === "profil" || key === "ruban" ? "ribbon" : "name");
    expect(h.calls).toEqual([]);
  });
  it("aucun tiret long, aucun « voisin » dans les exemples", () => {
    expect(JSON.stringify([SCENES, SCENES.map((s) => sceneData(s.key, TODAY))])).not.toMatch(/[—–]|voisin/i);
  });
});

describe("rien ne part", () => {
  it("les liens disent où ils mènent, les boutons d'action sont retenus", () => {
    mount(<HomePreview desktop={false} today={TODAY}><p /></HomePreview>);
    choose("en_ligne");
    fireEvent.click(screen.getAllByText("Proposer")[0]);
    expect(h.toast).toHaveBeenLastCalledWith(expect.stringContaining("ici rien ne part"));
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.click(screen.getAllByTestId("home2-cta")[0]);
    expect(h.toast).toHaveBeenLastCalledWith(expect.stringContaining("/search"));
  });
  it("« J'ai besoin de temps » s'ouvre, se règle, et l'envoi est retenu", async () => {
    mount(<HomePreview desktop={false} today={TODAY}><p /></HomePreview>);
    choose("candidats");
    fireEvent.click(screen.getByTestId("home2-time"));
    const sheet = await screen.findByTestId("time-sheet", {}, { timeout: 8000 });
    const before = h.toast.mock.calls.length;
    fireEvent.click(sheet.querySelector('button[aria-pressed="false"]')!);
    expect(h.toast.mock.calls.length).toBe(before);
    fireEvent.click(screen.getByText("Envoyer aux trois"));
    expect(h.toast).toHaveBeenLastCalledWith(expect.stringContaining("ici rien ne part"));
    expect(h.calls).toEqual([]);
  });
});
