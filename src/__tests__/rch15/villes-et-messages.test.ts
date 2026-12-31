/**
 * Lot RCH15 (13/12/2026) : place de la grille des gardiens tenue sur les
 * pages ville, photos de la liste des conversations chargées à l'approche.
 */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

describe("RCH15", () => {
  it("la grille des gardiens d'une page ville tient sa place pendant la lecture", () => {
    const src = readFileSync("src/components/city/CitySittersGrid.tsx", "utf8");
    expect(src).toContain('data-testid="city-sitters-pending"');
    expect(src).toContain("min-h-[560px] md:min-h-[420px]");
    expect(src).toContain("min-h-[1000px] md:min-h-[540px]");
    expect(src).not.toContain("if (isLoading) return null;");
  });
  it("les photos de la liste des conversations se chargent à l'approche", () => {
    const src = readFileSync("src/pages/Messages.tsx", "utf8");
    expect(src).toContain('width={44} height={44} loading="lazy" decoding="async" className="w-11 h-11 rounded-full object-cover"');
  });
});
