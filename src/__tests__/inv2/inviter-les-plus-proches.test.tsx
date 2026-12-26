/** Lot INV2 : la fenêtre « Inviter les plus proches » lit la vue publique, trie par distance et invite sur le site, sans email. */
import { it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
const st = vi.hoisted(() => ({ mails: [] as any[], inserts: [] as any[] }));
vi.mock("@/lib/sendTransactionalEmail", () => ({ sendTransactionalEmail: async (p: any) => { st.mails.push(p); return { success: true }; } }));
vi.mock("@/lib/geocode", async () => ({ geocodeCity: async () => null, haversineDistance: (a: number, _b: number, c: number) => Math.abs(a - c) * 111 }));
vi.mock("@/integrations/supabase/client", () => {
  const rows: any = {
    sitter_profiles: [{ user_id: "owner" }], // RLS : sa propre ligne
    public_sitter_profiles: [{ user_id: "s1" }, { user_id: "s2" }, { user_id: "owner" }],
    public_profiles: [{ id: "s1", first_name: "Loin", latitude_approx: 47, longitude_approx: 5 }, { id: "s2", first_name: "Proche", latitude_approx: 45.1, longitude_approx: 5 }],
  };
  return { supabase: { from: (t: string) => { const q: any = { insert: async (r: any) => { st.inserts.push(r); return { error: null }; }, then: (ok: any) => Promise.resolve({ data: rows[t], error: null }).then(ok) };
    for (const m of ["select", "eq", "neq", "in", "order", "range"]) q[m] = () => q; return q; } } };
});
import D from "@/components/sits/owner/BulkInviteNearestDialog";
it("trouve, trie et invite sur le site, sans email", async () => {
  render(<QueryClientProvider client={new QueryClient()}><D open onOpenChange={() => {}} sitId="sit" ownerId="owner" sitTitle="t" sitCity="Lyon" startDate={null} endDate={null} ownerCoords={{ lat: 45, lng: 5 }} alreadyInvitedIds={[]} remainingQuota={20} /></QueryClientProvider>);
  await screen.findByText("Proche");
  const t = document.body.textContent!; expect(t.indexOf("Proche")).toBeLessThan(t.indexOf("Loin"));
  const b = [...document.querySelectorAll("button")].find((x) => /envoyer|inviter/i.test(x.textContent || ""))!; fireEvent.click(b);
  await waitFor(() => expect(st.inserts.length).toBe(2)); expect(st.mails).toHaveLength(0);
});
