/** Lot SSR (20/12/2026) : paramètres d'adresse sans JSON, comme sur l'ancien site. */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { parsePlainSearch, stringifyPlainSearch } from "@/router";

describe("paramètres d'adresse", () => {
  it("une valeur qui ressemble à un nombre reste écrite telle quelle", () => {
    expect(stringifyPlainSearch({ periode: "30" })).toBe("?periode=30");
    expect(stringifyPlainSearch({ page: 2, actif: true })).toBe("?page=2&actif=true");
    expect(stringifyPlainSearch({ ville: "Saint-Étienne", q: "a b" })).toBe("?ville=Saint-%C3%89tienne&q=a+b");
    expect(stringifyPlainSearch({})).toBe("");
    expect(stringifyPlainSearch({ vide: undefined, rien: null })).toBe("");
  });
  it("la lecture rend des chaînes, sans guillemets", () => {
    expect(parsePlainSearch("?periode=30&ville=Lyon")).toEqual({ periode: "30", ville: "Lyon" });
    expect(parsePlainSearch("page=2")).toEqual({ page: "2" });
    expect(parsePlainSearch("")).toEqual({});
  });
  it("aller-retour stable", () => {
    const s = "?periode=30&tab=interne&ref=abc";
    expect(stringifyPlainSearch(parsePlainSearch(s))).toBe(s);
  });
  it("le routeur est créé avec ces deux fonctions", () => {
    const src = readFileSync("src/router.tsx", "utf8");
    expect(src).toContain("parseSearch: parsePlainSearch,");
    expect(src).toContain("stringifySearch: stringifyPlainSearch,");
  });
});
