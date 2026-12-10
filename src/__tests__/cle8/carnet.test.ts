/**
 * Lot CLE8 (10/12/2026) : le carnet des clés. Pastille de l'en-tête, bandeau
 * unique du tableau de bord, une idée de la semaine, page /recompenses en
 * sections (ménagerie, carte de France, cartes, semaine), barème court.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  CARNET_LABEL,
  coinExplain,
  gradeProgress,
  gradeTitleParts,
  nextGradeLine,
  nextGradeShort,
  seasonEndMonth,
} from "@/lib/keysCarnet";
import type { MyGrade } from "@/lib/keysGrades";

const read = (p: string) => readFileSync(p, "utf8");
const g = (over: Partial<MyGrade> = {}): MyGrade => ({
  level: 2, sitter_level: 2, owner_level: 1, points: 127, facts: 1, families: 1, published: false,
  owner_sits: 0, returning_sitter: false, active_weeks: 3, commune: "LYON 5EME", show_grade: true, ...over,
});

describe("textes du carnet", () => {
  it("progression et palier suivant", () => {
    expect(gradeProgress(g())).toBeGreaterThan(0);
    expect(gradeProgress(g({ level: 6, points: 9000 }))).toBe(100);
    expect(nextGradeShort(g())).toBe("73 points avant Figure du quartier");
    expect(nextGradeLine(g())).toBe("Encore 73 points et 1 semaine active de plus pour devenir Figure du quartier.");
    expect(nextGradeLine(g({ level: 6 }))).toContain("clé de la ville");
  });

  it("titre coupé : nom puis lieu", () => {
    const parts = gradeTitleParts(3, "Lyon 5eme");
    expect(parts.name).toBe("Figure du quartier");
    expect(gradeTitleParts(2, null).place).toBeNull();
  });

  it("le coin en une phrase claire, saison et fin de saison", () => {
    expect(seasonEndMonth("2026-12-01")).toBe("février");
    expect(coinExplain({ season_start: "2026-12-01", season_target: 6, season_done: 0 }))
      .toBe("6 gestes à faire ensemble à moins de 15 km d'ici fin février. Quand le coin y arrive, chacun reçoit le timbre de l'hiver.");
    expect(coinExplain({ season_start: "2026-12-01", season_target: 6, season_done: 2 })).toContain("2 gestes sur 6, encore 4");
    expect(coinExplain({ season_start: "2027-03-01", season_target: 4, season_done: 4 })).toContain("timbre du printemps");
  });

  it("aucun tiret ni « voisin » dans les textes", () => {
    for (const f of ["src/lib/keysCarnet.ts", "src/components/keys/Carnet.tsx", "src/components/keys/Rewards.tsx"]) {
      const src = read(f);
      expect(src).not.toMatch(/[—–]/);
      expect(src.replace(/\/\/.*$|\/\*[\s\S]*?\*\//gm, "")).not.toMatch(/voisin/i);
    }
  });
});

describe("branchements", () => {
  it("pastille dans l'en-tête téléphone, carte d'identité dans la barre de l'ordinateur, menu « Mes récompenses » (lot CLE9)", () => {
    expect(read("src/components/layout/AppTopBar.tsx")).toContain('<KeysIdentityBits part="badge" />');
    expect(read("src/components/layout/Navigation.tsx")).toContain('<KeysIdentityBits part="line" />');
    expect(read("src/lib/userMenuModel.ts")).toContain(`label: "${CARNET_LABEL}"`);
  });

  it("tableau de bord : un bandeau et une idée, plus de blocs Vos clés, Votre coin, Vos quêtes", () => {
    for (const f of ["src/components/dashboard/OwnerDashboard.tsx", "src/components/dashboard/SitterDashboard.tsx"]) {
      const s = read(f);
      expect(s).toContain("<KeysCarnetBand />");
      expect(s).toMatch(/<KeysWeekIdea role=/);
      expect(s).not.toContain("<KeysDashboardCard");
      expect(s).not.toContain("<KeysCoinCard");
      expect(s).not.toContain("<KeysQuestsCard");
    }
  });

  it("page : en-tête puis trois temps (lot CLE9), sections ancrées", () => {
    const s = read("src/pages/Recompenses.tsx");
    const order = ["<RewardsHeader />", '<RewardsStep id="grade">', "<GradeCard />", "<ProfilePreviewCard", '<RewardsStep id="gagner">', "<BaremeGrid />", "<IdeasCard />", "<CoinCard />", '<RewardsStep id="collection">', "<MenagerieSection", "<StampsSection", "<CardsSection"];
    const idx = order.map((t) => s.indexOf(t));
    expect(idx.every((i) => i > 0)).toBe(true);
    expect([...idx].sort((a, b) => a - b)).toEqual(idx);
    for (const id of ["menagerie", "carte", "cartes"]) expect(s).toContain(`id="${id}"`);
    expect(read("src/components/keys/Rewards.tsx")).toContain('id="semaine"');
  });
});

describe("hooks avant tout retour (erreur React 310 du 10/12)", () => {
  it("aucun hook appelé après un « return null » dans les composants du carnet", () => {
    const src = read("src/components/keys/Carnet.tsx") + read("src/components/keys/Rewards.tsx");
    for (const fn of src.split(/\nexport function /).slice(1)) {
      const body = fn.slice(0, fn.indexOf("\n}\n") > 0 ? fn.indexOf("\n}\n") : undefined);
      const ret = body.indexOf("return null");
      if (ret < 0) continue;
      expect(body.slice(ret)).not.toMatch(/\buse[A-Z]\w*\(/);
    }
  });
});
