import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { EMPTY_CIRCLE } from "@/components/keys/CoinCarnet";

const read = (p: string) => readFileSync(p, "utf8");

describe("CLE10b : affichage du centre de récompenses et des tableaux de bord", () => {
  it("place le bloc du jeu juste après le récit au téléphone, une seule fois par écran", () => {
    for (const [file, anchor] of [
      ["src/components/dashboard/SitterDashboard.tsx", "{/* Lot D7 (état G3) : loin de toute garde"],
      ["src/components/dashboard/OwnerDashboard.tsx", "{/* Plafond de candidatures, seulement quand il s'applique */}"],
    ] as const) {
      const s = read(file);
      expect(s).toContain("{isDesktopRail && keysBlock}");
      // Lot LIS2 : avec l'allure « pinceau », « Aussi pour vous » prend la même place (le jeu y est une ligne).
      const phone = s.indexOf("{!isDesktopRail && (lookPhone ? (");
      expect(s).toContain(") : keysBlock)}");
      expect(phone).toBeGreaterThan(0);
      expect(phone).toBeLessThan(s.indexOf(anchor));
      expect(s.match(/block="keys"/g)?.length).toBe(1);
    }
  });

  it("garde le titre d'un geste sur sa propre colonne, points et bouton à droite", () => {
    const s = read("src/components/keys/Rewards.tsx");
    expect(s).toContain("sm:grid-cols-[minmax(0,1fr)_auto]");
    expect(s).not.toContain("basis-[240px]");
  });

  it("titre de page en grand, trois repères pour gagner des points et comprendre le grade, carte gagnée avec sa condition", () => {
    const r = read("src/components/keys/Rewards.tsx");
    // Lot CLE12 : trois liens courts à la place des trois blocs de texte.
    expect(r).toMatch(/<h1 className="font-heading text-\[28px\]/);
    expect(r).toContain('data-testid="rewards-links"');
    expect(r).not.toContain('data-testid="rewards-how"');
    expect(read("src/pages/Recompenses.tsx")).toContain("reward-card-how-");
  });

  it("dessine les cercles vides du défi assez foncés pour être vus", () => {
    expect(EMPTY_CIRCLE).toBe("#8F7D66");
    expect(read("src/components/keys/CoinCarnet.tsx")).toContain("2px dashed");
  });
});
