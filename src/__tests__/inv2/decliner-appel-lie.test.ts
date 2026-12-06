/**
 * Lot INV2 (05/12/2026) : « Indisponible à ces dates » échouait sans requête.
 * respond_sit_invitation était appelée par une méthode détachée du client
 * Supabase (this perdu : « Cannot read properties of undefined (reading
 * 'rest') »). Le test INV1 simulait rpc par une fonction fléchée et ne le
 * voyait pas.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const calls: unknown[][] = [];
class FakeClient {
  rest = { rpc: (...args: unknown[]) => { calls.push(args); return Promise.resolve({ data: { result: "declined", conversation_id: "c1", sit_id: "s1" }, error: null }); } };
  rpc(fn: string, args: Record<string, unknown>) {
    return this.rest.rpc(fn, args);
  }
}
vi.mock("@/integrations/supabase/client", () => ({ supabase: new FakeClient() }));

beforeEach(() => { calls.length = 0; });

describe("INV2, l'appel du déclin reste lié au client", () => {
  it("respondSitInvitation fonctionne avec un client dont rpc lit this", async () => {
    const { respondSitInvitation } = await import("@/lib/sitInvitation");
    const res = await respondSitInvitation("inv1", "  Bonjour  ");
    expect(res.conversation_id).toBe("c1");
    expect(calls[0]).toEqual(["respond_sit_invitation", { p_invitation_id: "inv1", p_message: "Bonjour" }]);
  });
  it("le motif d'échec retire les identifiants et tient en 120 signes", async () => {
    const { invitationFailureReason } = await import("@/lib/sitInvitation");
    const r = invitationFailureReason(new Error("boom 744dad15-d256-4915-9f61-19b43fa01951 " + "x".repeat(200)));
    expect(r).toContain("<id>");
    expect(r).not.toContain("744dad15");
    expect(r.length).toBeLessThanOrEqual(120);
  });
  it("un échec du déclin émet sit_invitation_decline_failed", () => {
    const banner = readFileSync("src/components/sits/InvitationBanner.tsx", "utf8");
    expect(banner).toContain('trackEvent("sit_invitation_decline_failed"');
  });
  it("aucun fichier du site ne détache supabase.rpc sans bind ni call", () => {
    const offenders: string[] = [];
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const p = join(dir, name);
        if (statSync(p).isDirectory()) { if (!/__tests__|test$/.test(name)) walk(p); continue; }
        if (!/\.(ts|tsx)$/.test(name)) continue;
        const src = readFileSync(p, "utf8");
        const re = /=\s*\(?\s*supabase\.rpc\s+as\b/g;
        let m: RegExpExecArray | null;
        while ((m = re.exec(src))) {
          const statement = src.slice(m.index, src.indexOf(";", m.index) + 1);
          if (/\.bind\(supabase\)/.test(statement)) continue;
          const varName = /const\s+(\w+)\s*$/.exec(src.slice(Math.max(0, m.index - 40), m.index))?.[1];
          if (varName && !new RegExp(`\\b${varName}\\.call\\(`).test(src.slice(m.index))) offenders.push(p);
        }
      }
    };
    walk("src");
    expect(offenders).toEqual([]);
  });
});
