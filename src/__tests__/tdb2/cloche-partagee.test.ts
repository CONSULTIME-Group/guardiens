import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ result: { data: [], error: null } as any }));
vi.mock("@/integrations/supabase/client", () => {
  const chain = (): any => new Proxy({}, {
    get: (_t, k: string) => k === "then" ? (ok: any, ko: any) => Promise.resolve(h.result).then(ok, ko) : () => chain(),
  });
  return { supabase: { from: () => chain() } };
});

const row = (type: string) => ({ type });
let lib: typeof import("@/lib/recentNotifications");
beforeEach(async () => { vi.resetModules(); lib = await import("@/lib/recentNotifications"); });

describe("la lecture de la cloche sert aussi à Alma", () => {
  it("ne sait rien tant que la cloche n'a pas lu, ni pour un autre membre", async () => {
    expect(await lib.receivedAccordingToBell("u1", "x")).toBeNull();
    h.result = { data: [], error: null };
    await lib.readRecentNotifications("u1");
    expect(await lib.receivedAccordingToBell("u2", "x")).toBeNull();
  });
  it("répond oui si elle la contient, non si elle a tout chargé", async () => {
    h.result = { data: [row("x")], error: null };
    await lib.readRecentNotifications("u1");
    expect(await lib.receivedAccordingToBell("u1", "x")).toBe(true);
    expect(await lib.receivedAccordingToBell("u1", "y")).toBe(false);
  });
  it("laisse lire la base quand la liste est pleine ou la lecture en échec", async () => {
    h.result = { data: Array.from({ length: 20 }, () => row("y")), error: null };
    await lib.readRecentNotifications("u1");
    expect(await lib.receivedAccordingToBell("u1", "x")).toBeNull();
    h.result = { data: null, error: { message: "panne" } };
    expect(await lib.readRecentNotifications("u1")).toBeNull();
    expect(await lib.receivedAccordingToBell("u1", "x")).toBeNull();
  });
});
