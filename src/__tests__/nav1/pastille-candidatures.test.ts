// Lot NAV1 : la pastille du gardien annonce une décision non lue, jamais une attente.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";

const h = vi.hoisted(() => ({ calls: [] as any[], result: { count: 2, error: null } as any }));
vi.mock("@/integrations/supabase/client", () => {
  const chain = (): any => new Proxy({}, {
    get: (_t, k: string) => k === "then" ? (ok: any, ko: any) => Promise.resolve(h.result).then(ok, ko) : (...a: any[]) => { h.calls.push([k, ...a]); return chain(); },
  });
  return { supabase: { from: (t: string) => { h.calls.push(["from", t]); return chain(); } } };
});
vi.mock("@/lib/errorLogger", () => ({ reportError: vi.fn() }));
import { APPLICATION_NEWS_TYPES, countApplicationNews, markApplicationNewsRead } from "@/lib/applicationNews";

beforeEach(() => { h.calls = []; h.result = { count: 2, error: null }; });

describe("pastille « Mes candidatures »", () => {
  it("compte les décisions non lues du membre, sur 14 jours", async () => {
    expect(await countApplicationNews("u1", new Date("2026-12-27T12:00:00Z"))).toBe(2);
    expect(h.calls).toContainEqual(["from", "notifications"]);
    expect(h.calls).toContainEqual(["eq", "user_id", "u1"]);
    expect(h.calls).toContainEqual(["in", "type", APPLICATION_NEWS_TYPES]);
    expect(h.calls).toContainEqual(["is", "read_at", null]);
    expect(h.calls).toContainEqual(["gte", "created_at", "2026-12-13T12:00:00.000Z"]);
  });

  it("une lecture en échec n'invente pas de compte", async () => {
    h.result = { count: null, error: { message: "panne" } };
    await expect(countApplicationNews("u1")).rejects.toBeTruthy();
  });

  it("ouvrir la page marque ces seules notifications comme lues", async () => {
    h.result = { error: null };
    expect(await markApplicationNewsRead("u1")).toBe(true);
    expect(h.calls.some((c) => c[0] === "update" && typeof c[1].read_at === "string")).toBe(true);
    expect(h.calls).toContainEqual(["eq", "user_id", "u1"]);
    expect(h.calls).toContainEqual(["in", "type", APPLICATION_NEWS_TYPES]);
  });

  it("câblage : l'attente ne compte plus, la page éteint la pastille", () => {
    const hook = readFileSync("src/hooks/useNavBadgeCounts.ts", "utf8");
    expect(hook).toContain("countApplicationNews(userId)");
    expect(hook).not.toContain('"pending"');
    const page = readFileSync("src/pages/MesCandidatures.tsx", "utf8");
    expect(page.indexOf("markApplicationNewsRead(user.id)")).toBeGreaterThan(page.indexOf("setApps(rows)"));
  });
});
