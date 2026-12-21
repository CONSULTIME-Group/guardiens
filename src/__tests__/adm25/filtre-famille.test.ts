/** Lot ADM25 (21/12/2026) : filtre par famille de la liste « Ce qui vous attend ». */
import { describe, it, expect } from "vitest";
import { familyCounts, filterGestures, FAMILY_SHORT } from "@/lib/admin/gestures";

const g = (key: string, family: string) => ({ key, family }) as never;
const list = [g("a", "membres"), g("b", "site"), g("c", "membres"), g("d", "relances")];

describe("ADM25, filtre par famille", () => {
  it("null garde toutes les lignes", () => expect(filterGestures(list, null)).toHaveLength(4));
  it("une famille ne garde que ses lignes", () => {
    expect(filterGestures(list, "membres").map((x) => x.key)).toEqual(["a", "c"]);
  });
  it("les familles absentes n'apparaissent pas et l'ordre suit l'affichage", () => {
    expect(familyCounts(list)).toEqual([
      { family: "site", count: 1 },
      { family: "membres", count: 2 },
      { family: "relances", count: 1 },
    ]);
  });
  it("chaque famille a un nom court", () => {
    for (const f of ["site", "depart", "membres", "vous", "relances"] as const) expect(FAMILY_SHORT[f].length).toBeGreaterThan(0);
  });
});
