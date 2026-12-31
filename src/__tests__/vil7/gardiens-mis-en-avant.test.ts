/** Lot VIL7 : l'ordre des gardiens montrés sur une page ville. */
import { describe, expect, it, vi } from "vitest";
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
import { compareSitters } from "@/lib/citySitters";

const g = (id: string, km: number | null, completion: number | null, photo = true, verified = false) =>
  ({ km, row: { id, first_name: id, avatar_url: photo ? "x" : null, city: null, postal_code: null, identity_verified: verified, profile_completion: completion } });
const order = (...list: ReturnType<typeof g>[]) => list.sort(compareSitters).map((x) => x.row.id);

describe("gardiens mis en avant", () => {
  it("photo et profil rempli, puis photo seule, puis sans photo", () => {
    expect(order(g("sans", null, 95, false), g("vide", null, null), g("photo", null, 59), g("rempli", 90, 60))).toEqual(["rempli", "photo", "vide", "sans"]);
  });
  it("à rang égal : la commune, 30 km au plus, puis plus loin", () => {
    expect(order(g("loin", 31, 100), g("proche", 30, 70), g("ici", null, 60))).toEqual(["ici", "proche", "loin"]);
  });
  it("puis le plus rempli, l'identité vérifiée, le plus proche", () => {
    expect(order(g("a", 5, 70), g("b", 20, 80), g("c", 9, 80), g("d", 25, 80, true, true))).toEqual(["d", "c", "b", "a"]);
  });
});
