import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Exécute la vraie fonction, avec une base et un service d'envoi simulés.
const state = vi.hoisted(() => ({ candidates: [] as unknown[], logUpdates: [] as Record<string, unknown>[] }));

vi.mock("https://esm.sh/@supabase/supabase-js@2.49.1", () => ({
  createClient: () => ({
    rpc: async () => ({ data: state.candidates, error: null }),
    from: () => {
      const q: Record<string, unknown> = {};
      for (const m of ["select", "eq", "in", "insert"]) q[m] = () => q;
      q.update = (fields: Record<string, unknown>) => { state.logUpdates.push(fields); return q; };
      q.maybeSingle = async () => ({ data: { id: "run" }, error: null });
      q.then = (ok: (v: unknown) => unknown) => Promise.resolve({ data: [], error: null }).then(ok);
      return q;
    },
  }),
}));

// Le contrôle d'accès a ses propres tests ; ici l'appel est admis.
vi.mock("../../../supabase/functions/_shared/require-cron-caller.ts", () => ({ requireCronCaller: async () => null }));

// Chemin en variable : le contrôle des types du site ne lit pas les fonctions Deno.
const EDGE_FUNCTION: string = "../../../supabase/functions/nudge-sitter-gallery-photo/index.ts";

const LIMIT = 30;
let handler: (req: Request) => Promise<Response>;
let calls: number[];
let accepted: string[];

/** Fenêtre d'une minute, 30 appels, refus levé par fetch comme en production. */
function limitedFetch(_url: string, init: RequestInit) {
  const now = Date.now();
  calls = calls.filter((t) => now - t < 60_000);
  if (calls.length >= LIMIT) {
    const err = new Error(`Rate limit exceeded for trace x. Retry after ${60_000 - (now - calls[0])}ms.`);
    err.name = "RateLimitError";
    return Promise.reject(err);
  }
  calls.push(now);
  accepted.push(JSON.parse(String(init.body)).idempotencyKey);
  return Promise.resolve(new Response("{}", { status: 200 }));
}

async function run(n: number, fetchImpl: unknown = limitedFetch) {
  state.candidates = Array.from({ length: n }, (_, i) => ({ id: `s${i}`, email: `s${i}@exemple.test`, first_name: "Ana" }));
  vi.stubGlobal("fetch", fetchImpl);
  const pending = handler(new Request("https://x.test", {
    method: "POST", headers: { Authorization: "Bearer cle" }, body: "{}",
  }));
  await vi.runAllTimersAsync();
  return (await pending).json();
}

beforeEach(async () => {
  vi.useFakeTimers();
  vi.resetModules();
  calls = [];
  accepted = [];
  state.logUpdates = [];
  vi.stubGlobal("Deno", {
    env: { get: (k: string) => (k === "SUPABASE_URL" ? "https://base.test" : "cle") },
    serve: (h: typeof handler) => { handler = h; },
  });
  await import(/* @vite-ignore */ EDGE_FUNCTION);
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe("GAL1, relance galerie", () => {
  it("57 gardiens, le cas du 25/12 : tous servis, une seule fois, passage réussi", async () => {
    const out = await run(57);
    expect(out).toMatchObject({ total: 57, sent: 57, errors: 0, deferred: 0 });
    expect(new Set(accepted).size).toBe(57);
    expect(state.logUpdates.at(-1)).toMatchObject({ status: "success" });
  });

  it("au-delà du budget, le reste est reporté et le passage est noté partiel", async () => {
    const out = await run(131);
    expect(out.errors).toBe(0);
    expect(out.sent).toBeGreaterThanOrEqual(60);
    expect(out.sent + out.deferred).toBe(131);
    expect(state.logUpdates.at(-1)).toMatchObject({ status: "partial" });
  });

  it("un vrai refus reste un échec, noté partiel, et n'arrête pas les autres", async () => {
    let n = 0;
    vi.spyOn(console, "error").mockImplementation(() => {});
    const out = await run(3, async () => new Response("refus", { status: n++ === 0 ? 422 : 200 }));
    expect(out).toMatchObject({ sent: 2, errors: 1, deferred: 0 });
    expect(state.logUpdates.at(-1)).toMatchObject({ status: "partial" });
  });
});
