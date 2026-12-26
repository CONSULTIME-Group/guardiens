/** Lot RGPD5 : l'effacement vide le compte de connexion après l'anonymisation, et dit quand il échoue. */
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { PERSONAL_BUCKETS, anonymizeAccount } from "../../../supabase/functions/_shared/account-erasure.ts";

const journal: string[] = [];
const client = (panne: string | null) => {
  const table: any = { select: () => table, eq: () => table, maybeSingle: async () => ({ data: { email: "a@x.fr", first_name: "Anne" } }), upsert: async () => ({ error: null }) };
  return {
    from: () => table,
    storage: { from: () => ({ list: async () => ({ data: [], error: null }) }) },
    rpc: async (n: string) => { journal.push(n); return { data: {}, error: panne === n ? { message: "refus" } : null }; },
    auth: { admin: { updateUserById: async () => { journal.push("auth"); return { error: null }; } } },
  };
};
beforeEach(() => {
  journal.length = 0;
  vi.stubGlobal("Deno", { env: { get: () => "https://x.test" } });
  vi.stubGlobal("fetch", vi.fn(async () => new Response("{}")));
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

it("base, puis connexion, puis restes", async () => {
  const out = await anonymizeAccount(client(null), "u1", { source: "test" });
  expect(journal).toEqual(["anonymize_user_account", "auth", "erase_account_leftovers"]);
  expect(out.authNeutralized).toBe(true);
});
it("un échec est signalé", async () => {
  expect((await anonymizeAccount(client("erase_account_leftovers"), "u1", { source: "test" })).authNeutralized).toBe(false);
});
it("les photos des besoins d'entraide partent aussi", () => { expect(PERSONAL_BUCKETS).toContain("mission-photos"); });
