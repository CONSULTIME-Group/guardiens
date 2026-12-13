import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { menagerieProfileLine } from "@/lib/keysMenagerie";
import { nextGradeLine } from "@/lib/keysCarnet";

describe("CLE13 : ménagerie datée et objectif du grade 1", () => {
  it("date la ménagerie quand la première garde précède l'inscription", () => {
    expect(menagerieProfileLine(238, 36, "2019-06-01", "2026-03-10T09:00:00Z")).toBe("238 animaux gardés depuis 2019 · 36 races");
  });
  it("garde la ligne courte pour un membre dont les gardes suivent l'inscription", () => {
    expect(menagerieProfileLine(3, 2, "2026-07-01", "2026-05-20T09:00:00Z")).toBe("3 animaux gardés · 2 races");
    expect(menagerieProfileLine(3, 0)).toBe("3 animaux gardés");
  });
  it("le grade 1 annonce la vraie règle : points et geste confirmé", () => {
    const line = nextGradeLine({ level: 1, points: 30, commune: null } as never) ?? "";
    expect(line).not.toMatch(/identité vérifiée/);
    expect(line).toMatch(/Visage connu/);
  });
  it("la carte du tableau de bord nomme le premier geste confirmé", () => {
    const src = readFileSync("src/components/keys/KeysDashboardCard.tsx", "utf8");
    expect(src).not.toMatch(/Profil complet et identité vérifiée/);
    expect(src).toMatch(/premier geste confirmé/);
  });
  it("migration 0229 : since en dernière colonne, vue en lecture seule", () => {
    const sql = readFileSync("drizzle/migrations/0229_cle13_menagerie_depuis.sql", "utf8");
    expect(sql).toMatch(/x\.since\s+FROM/);
    expect(sql).toMatch(/REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON TABLE public\.member_menagerie_public FROM anon, authenticated/);
  });
});

describe("CLE13b : repère d'expérience (décision du 13/12)", () => {
  it("le jeu parle d'expérience, jamais de confiance garantie", () => {
    for (const f of ["src/pages/GradesGuardiens.tsx", "src/lib/keysCarnet.ts", "src/components/keys/Rewards.tsx", "src/lib/keysLaunch.ts"]) {
      expect(readFileSync(f, "utf8")).not.toMatch(/repère de confiance|portent la confiance/);
    }
  });
});
