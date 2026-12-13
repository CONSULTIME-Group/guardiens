/**
 * Lot CLE12 (13/12/2026, audit claude/lots/audit-centre-recompenses-13-decembre-2026.md,
 * maquettes « Proposition CLE12 » du canevas, « ok go » de Jérémie).
 */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  BAREME_FAMILIES,
  FIRST_GRADE_NOTE,
  GOOGLE_LINE,
  GRADE_RULE,
  REWARDS_LINKS,
  SOON,
  coinBonusLine,
  firstGesturePaths,
  nextGradeLine,
} from "@/lib/keysCarnet";
import { firstKeyLine, welcomeTitle, type KeysWelcomeData } from "@/lib/keysLaunch";
import type { MyGrade } from "@/lib/keysGrades";

const read = (p: string) => readFileSync(p, "utf8");
const grade = (over: Partial<MyGrade>): MyGrade => ({
  level: 1, sitter_level: 1, owner_level: 1, points: 0, facts: 0, families: 0, published: false,
  owner_sits: 0, returning_sitter: false, active_weeks: 0, commune: "Lyon", show_grade: true, ...over,
});
const welcome = (over: Partial<KeysWelcomeData>): KeysWelcomeData => ({
  seen_at: null, level: 1, gardes: 0, annonces: 0, coups_de_main: 0, sorties: 0, profil: false, identite: false, ...over,
});

describe("CLE12 : l'objectif du grade 1 suit la règle réelle", () => {
  it("dit les points et le geste confirmé, jamais « profil complet et identité vérifiée »", () => {
    expect(nextGradeLine(grade({ points: 20 }))).toBe("Encore 30 points et 1 geste confirmé de plus pour devenir Visage connu.");
    expect(nextGradeLine(grade({ points: 60 }))).toBe("Vos points sont là. Un geste confirmé, et vous devenez Visage connu.");
    for (const f of ["src/lib/keysCarnet.ts", "src/components/keys/KeysDashboardCard.tsx", "src/pages/GradesGuardiens.tsx"]) {
      expect(read(f)).not.toMatch(/Profil complet et identité vérifiée : vous devenez/);
      expect(read(f)).not.toMatch(/faites vérifier votre identité : vous devenez/);
    }
  });

  it("propose le premier geste confirmé selon le rôle", () => {
    const owner = firstGesturePaths("owner", true);
    expect(owner.map((p) => p.href)).toEqual(["/balades/partager", "/sits"]);
    expect(firstGesturePaths("owner", false)[1].href).toBe("/sits/create");
    expect(firstGesturePaths("sitter", false).map((p) => p.href)).toEqual(["/search", "/balades/partager"]);
    expect(read("src/components/keys/Rewards.tsx")).toContain('data-testid="first-gesture"');
    expect(FIRST_GRADE_NOTE).toMatch(/Visage connu/);
  });

  it("accueil du grade 1 : la première clé, les points déjà gagnés", () => {
    expect(welcomeTitle("Martine", 1)).toBe("Martine, votre première clé vous attend");
    expect(firstKeyLine(welcome({ annonces: 1, profil: true }), 60))
      .toBe("Votre annonce et votre profil complet vous donnent déjà 60 points. Un geste confirmé, et vous devenez Visage connu.");
    expect(firstKeyLine(welcome({ profil: true }), 20)).toMatch(/^Votre profil complet vous donne déjà 20 points\./);
    expect(firstKeyLine(welcome({}), 0)).toMatch(/Un geste confirmé, et vous devenez Visage connu\.$/);
  });
});

describe("CLE12 : page", () => {
  const r = read("src/components/keys/Rewards.tsx");
  it("en-tête court, trois liens", () => {
    expect(REWARDS_LINKS.map((l) => l.href)).toEqual(["#trousseau", "#guide-points", "#album"]);
  });

  it("« Cette semaine » sans titre orphelin, avec l'avis Google hors points", () => {
    expect(r).toMatch(/if \(list\.length === 0 && !coin && googleDone\) return null;/);
    expect(GOOGLE_LINE.text).toBe("Guardiens est gratuit. Votre avis Google aide la communauté à grandir.");
    expect(GOOGLE_LINE.tag).toBe("Geste libre");
    expect(BAREME_FAMILIES.flatMap((f) => f.rows).some((x) => /google/i.test(x.label))).toBe(false);
    expect(r).toContain('openGoogleReview("rewards")');
  });

  it("trousseau en liste au téléphone, suspendu à l'ordinateur", () => {
    expect(r).toContain('data-testid="grade-ladder-list"');
    expect(r).toContain('className="relative hidden lg:block"');
    expect(r).not.toContain("min-w-[680px]");
  });

  it("récompenses en préparation, geste confirmé et défi dits juste", () => {
    expect(SOON.text).toMatch(/Vos points comptent dès aujourd'hui/);
    expect(GRADE_RULE).toMatch(/balade publiée après relecture/);
    expect(coinBonusLine({ season_start: "2026-12-01", season_target: 6, season_done: 0, city: "Lyon" })).toMatch(/une balade ou une question/);
    const codes = BAREME_FAMILIES.flatMap((f) => f.rows).map((x) => x.code);
    expect(codes).toContain("merci_recu");
  });

  it("un seul nom : centre de récompenses", () => {
    expect(read("src/components/layout/Breadcrumbs.tsx")).toContain('recompenses: "Centre de récompenses"');
    expect(read("src/lib/keysLaunch.ts")).toContain("Nouveau : le centre de récompenses");
    expect(read("supabase/functions/_shared/transactional-email-templates/lancement-les-cles.tsx")).not.toContain("Ouvrir mon carnet");
  });

  it("textes sans tiret long ni « voisin »", () => {
    const all = read("src/lib/keysCarnet.ts") + read("src/lib/keysLaunch.ts") + read("src/pages/GradesGuardiens.tsx");
    expect(all).not.toMatch(/[—–]/);
    expect(all).not.toMatch(/voisin/i);
  });
});

describe("CLE12b : page /grades, après CLE12", () => {
  const g = read("src/pages/GradesGuardiens.tsx");
  it("dit « gestes confirmés », la relecture des balades et la règle commune", () => {
    expect(g).toContain("{GRADE_RULE}");
    expect(g).toContain("Une balade partagée est relue par l'équipe");
    expect(g).not.toContain("Confirmé par d'autres membres");
    expect(g).toContain("De la première clé à la clé de la ville");
  });
});
