import { describe, expect, it, vi, beforeEach } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const h = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: h.rpc } }));
import { postSitEvent } from "@/lib/sitEvents";

const files = (d: string): string[] => readdirSync(d).flatMap((n) => {
  const p = join(d, n);
  return statSync(p).isDirectory() ? (n === "__tests__" ? [] : files(p)) : /\.tsx?$/.test(n) ? [p] : [];
});

describe("SYS1 : messages système", () => {
  beforeEach(() => { h.rpc.mockReset(); });

  it("le site n'écrit jamais un message système lui-même", () => {
    const bad = files("src").filter((f) => /is_system:\s*true/.test(readFileSync(f, "utf8")));
    expect(bad).toEqual([]);
  });

  it("demande un événement à la base", async () => {
    h.rpc.mockResolvedValue({ data: "m1", error: null });
    expect(await postSitEvent("c1", "sit_confirmed")).toBe(true);
    expect(h.rpc).toHaveBeenCalledWith("post_sit_event", { p_conversation_id: "c1", p_event: "sit_confirmed" });
  });

  it("un refus ou une panne laisse aboutir le geste du membre", async () => {
    h.rpc.mockResolvedValue({ data: null, error: { message: "event_not_allowed" } });
    expect(await postSitEvent("c1", "review_left")).toBe(false);
    h.rpc.mockRejectedValue(new Error("réseau"));
    expect(await postSitEvent("c1", "review_left")).toBe(false);
  });
});
