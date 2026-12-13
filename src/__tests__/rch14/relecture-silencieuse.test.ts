/**
 * Lot RCH14 (13/12/2026) : une relecture du tableau de bord propriétaire
 * (retour sur l'onglet, temps réel) garde la page affichée.
 */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

describe("RCH14 relecture silencieuse du tableau de bord propriétaire", () => {
  const src = readFileSync("src/hooks/useOwnerDashboardData.ts", "utf8");
  it("loading ne repasse à vrai qu'au premier chargement", () => {
    const start = src.indexOf("if (refreshTick === 0) {");
    const block = src.slice(start, src.indexOf("setError(null);", start));
    expect(start).toBeGreaterThan(0);
    expect(block.match(/setLoading\(true\)/g)?.length).toBe(1);
    expect(block).not.toContain("} else {");
  });
});
