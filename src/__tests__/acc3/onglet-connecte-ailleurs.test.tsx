/**
 * Lot ACC7 : le vrai enchaînement de l'onglet resté sur /inscription. L'email est confirmé ailleurs :
 * la session arrive d'abord (isAuthenticated vrai), le profil ensuite (user encore nul). Le garde de
 * route partait au tableau de bord dans cet intervalle.
 */
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, useLocation } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const USER = { id: "00000000-0000-4000-8000-000000000001", email: "essai@example.test", created_at: "2026-12-31T18:17:35Z", app_metadata: { provider: "email" }, user_metadata: {} };
const h = vi.hoisted(() => ({
  signIn: null as null | ((event: string, session: unknown) => void),
  profile: null as Record<string, unknown> | null,
  release: () => {},
  gate: Promise.resolve() as Promise<void>,
}));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: {
      getSession: async () => ({ data: { session: null } }),
      onAuthStateChange: (cb: (event: string, session: unknown) => void) => { h.signIn = cb; return { data: { subscription: { unsubscribe: () => {} } } }; },
      signOut: async () => ({}),
    },
  },
}));
vi.mock("@/lib/myProfile", () => ({
  fetchMyProfile: async () => { await h.gate; return h.profile ? { data: h.profile, error: null } : { data: null, error: new Error("lecture") }; },
}));
vi.mock("@/hooks/useNouvelAccueil", () => ({ useNouvelAccueil: () => ({ on: true, ready: true }) }));
vi.mock("@/lib/pushSession", () => ({ cleanupPushOnLogoutLazy: () => {}, reconcilePushSessionLazy: () => {} }));
vi.mock("@/lib/signupRole", () => ({ applyPendingSignupRole: async () => {} }));
vi.mock("@/lib/signupSource", () => ({ getSignupSource: () => null, recordPendingSignupSource: async () => {} }));
vi.mock("@/lib/legalAcceptance", () => ({ applyPendingLegalAcceptance: async () => {}, LEGAL_ACCEPTED_SIGNUP: {} }));
vi.mock("@/lib/ownerSignupConversion", () => ({ reportConfirmedOwnerSignup: () => {} }));

import { AuthProvider } from "@/contexts/AuthContext";
import { PublicOnlyRoute } from "@/app/route-kit";

const seen: string[] = [];
function Page() {
  const l = useLocation();
  const ici = l.pathname + l.search;
  if (seen[seen.length - 1] !== ici) seen.push(ici);
  return l.pathname === "/inscription" ? <PublicOnlyRoute accueil><p>formulaire</p></PublicOnlyRoute> : <p>arrivé</p>;
}
async function ouvreEtConfirmeAilleurs(url: string) {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={[url]}><AuthProvider><Page /></AuthProvider></MemoryRouter>
    </QueryClientProvider>,
  );
  await waitFor(() => expect(screen.getByText("formulaire")).toBeTruthy());
  await act(async () => { h.signIn?.("SIGNED_IN", { user: USER }); await new Promise((r) => setTimeout(r, 30)); });
  // La session est connue, le profil se lit encore : on ne part nulle part.
  expect(seen).toEqual([url]);
  await act(async () => { h.release(); });
  await waitFor(() => expect(screen.getByText("arrivé")).toBeTruthy());
}

describe("ACC7 : email confirmé dans un autre onglet", () => {
  beforeEach(() => {
    cleanup(); localStorage.clear(); sessionStorage.clear(); seen.length = 0;
    h.gate = new Promise<void>((r) => { h.release = r; });
    h.profile = { id: USER.id, role: "both", first_name: "Essai", created_at: USER.created_at, arrival_welcome_seen_at: null };
  });

  it("l'onglet d'origine ouvre l'accueil, sans passer par le tableau de bord", async () => {
    await ouvreEtConfirmeAilleurs("/inscription");
    expect(seen).toEqual(["/inscription", "/bienvenue?next=%2Fdashboard"]);
  });
  it("il garde la page demandée", async () => {
    await ouvreEtConfirmeAilleurs("/inscription?redirect=%2Fannonces%3Falerte%3D1");
    expect(seen[1]).toBe("/bienvenue?next=%2Fannonces%3Falerte%3D1");
  });
  it("profil illisible : la personne entre quand même", async () => {
    h.profile = null;
    await ouvreEtConfirmeAilleurs("/inscription");
    expect(seen).toEqual(["/inscription", "/dashboard"]);
  });
});
