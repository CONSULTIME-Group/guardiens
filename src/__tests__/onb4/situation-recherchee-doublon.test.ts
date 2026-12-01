import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const src = readFileSync("src/pages/OnboardingAffinity.tsx", "utf-8");

describe("ONB4 : une seule question sur le gardien idéal à l'accueil", () => {
  it("garde « Le gardien idéal pour vous »", () => {
    expect(src).toContain("Le gardien idéal pour vous");
    expect(src).toContain("IDEAL_SITTER_SCORED_OPTIONS");
  });
  it("ne pose plus « Situation recherchée » à l'accueil", () => {
    expect(src).not.toContain("Situation recherchée");
    expect(src).not.toContain("IDEAL_SITTER_DESCRIPTIVE_OPTIONS");
  });
});
