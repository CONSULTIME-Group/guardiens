/**
 * Lot ACC3 : l'espace affiché suit le rôle quand il change en cours de session.
 * Compte neuf « both », puis « Garder une maison » : le tableau de bord doit être celui du gardien sans recharger.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";

const h = vi.hoisted(() => ({ role: "both" }));
const USER = { id: "00000000-0000-4000-8000-000000000001", email: "essai@example.test", created_at: "2026-01-01T00:00:00Z", app_metadata: { provider: "email" }, user_metadata: {} };

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: {
      getSession: async () => ({ data: { session: { user: USER } } }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
      signOut: async () => ({}),
    },
  },
}));
vi.mock("@/lib/myProfile", () => ({ fetchMyProfile: async () => ({ data: { id: USER.id, role: h.role, first_name: "Essai" }, error: null }) }));
vi.mock("@/lib/pushSession", () => ({ cleanupPushOnLogoutLazy: () => {}, reconcilePushSessionLazy: () => {} }));
vi.mock("@/lib/signupRole", () => ({ applyPendingSignupRole: async () => {} }));
vi.mock("@/lib/signupSource", () => ({ getSignupSource: () => null, recordPendingSignupSource: async () => {} }));
vi.mock("@/lib/legalAcceptance", () => ({ applyPendingLegalAcceptance: async () => {}, LEGAL_ACCEPTED_SIGNUP: {} }));
vi.mock("@/lib/ownerSignupConversion", () => ({ reportConfirmedOwnerSignup: () => {} }));

import { AuthProvider, useAuth } from "@/contexts/AuthContext";

let refresh: () => Promise<void> = async () => {};
let pick: (r: "owner" | "sitter") => void = () => {};
function Probe() {
  const a = useAuth();
  refresh = a.refreshProfile;
  pick = a.switchRole;
  return <p data-testid="espace">{a.user ? a.activeRole : "attente"}</p>;
}
const espace = () => screen.getByTestId("espace").textContent;

describe("ACC3 : l'espace suit le rôle", () => {
  beforeEach(() => { cleanup(); localStorage.clear(); sessionStorage.clear(); h.role = "both"; });

  it("« Garder une maison » en cours de session ouvre l'espace gardien", async () => {
    render(<AuthProvider><Probe /></AuthProvider>);
    await waitFor(() => expect(espace()).toBe("owner"));
    h.role = "sitter";
    await act(async () => { await refresh(); });
    expect(espace()).toBe("sitter");
    expect(localStorage.getItem("guardiens_active_role")).toBe("sitter");
  });

  it("un double rôle garde l'espace que la personne a choisi", async () => {
    render(<AuthProvider><Probe /></AuthProvider>);
    await waitFor(() => expect(espace()).toBe("owner"));
    act(() => pick("sitter"));
    await act(async () => { await refresh(); });
    expect(espace()).toBe("sitter");
  });
});
