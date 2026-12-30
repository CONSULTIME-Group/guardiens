/** Lot ACC5 : l'annonce des clés ne s'ouvre que pour les membres d'avant leur lancement. */
import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const s = vi.hoisted(() => ({ createdAt: "" as string, rpc: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: { getSession: async () => ({ data: { session: { user: { id: "u1", created_at: s.createdAt } } } }) },
    rpc: s.rpc,
  },
}));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "u1" } }) }));
vi.mock("@/hooks/useKeysGrades", () => ({ useKeysEnabled: () => ({ enabled: true }) }));

import { useKeysWelcome } from "@/hooks/useKeysWelcome";
import { joinedAfterKeysLaunch } from "@/lib/keysLaunch";

function mount() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={qc}>{children}</QueryClientProvider>;
  return { qc, ...renderHook(() => useKeysWelcome(), { wrapper }) };
}

describe("annonce des clés", () => {
  beforeEach(() => {
    s.rpc.mockReset();
    s.rpc.mockResolvedValue({ data: { seen_at: null, level: 1 }, error: null });
  });

  it("un membre d'avant le lancement la reçoit", async () => {
    s.createdAt = "2026-11-01T07:48:43Z";
    const { result } = mount();
    await waitFor(() => expect(result.current.data?.level).toBe(1));
  });

  it("un compte neuf ne la reçoit pas", async () => {
    s.createdAt = "2026-12-30T23:13:08Z";
    const { result, qc } = mount();
    await waitFor(() => expect(qc.getQueryState(["keys-welcome", "u1"])?.status).toBe("success"));
    expect(result.current.data).toBeNull();
    expect(s.rpc).not.toHaveBeenCalled();
  });

  it("sans date de création lisible, l'annonce reste possible", () => {
    expect(joinedAfterKeysLaunch(undefined)).toBe(false);
    expect(joinedAfterKeysLaunch("")).toBe(false);
  });
});
