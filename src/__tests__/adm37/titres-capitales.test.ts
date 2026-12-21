/** Lot ADM37 (21/12/2026) : un mot crié dans un titre d'annonce prend ses majuscules. */
import { describe, expect, it } from "vitest";
import { softenShouting } from "@/lib/admin/gestures";

describe("ADM37, titres en capitales", () => {
  it("un nom de ville en capitales prend ses majuscules", () => {
    expect(softenShouting("Une présence à la maison pendant les fêtes, à BIDART")).toBe("Une présence à la maison pendant les fêtes, à Bidart");
    expect(softenShouting("Garde à SAINT-CYR")).toBe("Garde à Saint-Cyr");
  });
  it("les sigles courts et les mots déjà mêlés restent", () => {
    expect(softenShouting("Garde près de la SPA, Lyon")).toBe("Garde près de la SPA, Lyon");
    expect(softenShouting("Garde de Moustik, Lizy")).toBe("Garde de Moustik, Lizy");
  });
});
