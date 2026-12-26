import { describe, expect, it, vi } from "vitest";
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
import { pickNearOuting } from "@/hooks/useHomeV2Data";

const lyon = { lat: 45.76, lng: 4.84 };
const o = (id: string, extra = {}) => ({ id, organizer_id: "x", taken: 1, capacity: 5, place_lat: 45.8, place_lng: 4.8, ...extra }) as any;

describe("TDB2 : sortie proche", () => {
  it("écarte les siennes, les complètes, les lointaines et celles sans lieu", () => {
    const rows = [o("a", { organizer_id: "me" }), o("b", { taken: 5 }), o("c", { place_lat: 48.85, place_lng: 2.35 }), o("d", { place_lat: null }), o("e")];
    expect(pickNearOuting(rows, "me", lyon)?.outing.id).toBe("e");
    expect(pickNearOuting(rows, "me", null)).toBeNull();
  });
});
