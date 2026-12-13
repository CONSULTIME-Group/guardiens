/**
 * Lot RT1 (13/12/2026) : un visiteur non connecté n'ouvre aucune connexion
 * temps réel. Les fiches gardien publiques, les coups de main, les questions
 * et les annonces s'abonnaient pour chaque visite, alors que les visiteurs ne
 * peuvent lire aucune de ces tables (RLS) : connexions et évaluations RLS
 * payées pour rien côté base.
 */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const read = (p: string) => readFileSync(p, "utf8");

describe("RT1, temps réel réservé aux membres", () => {
  it("les poids du hero ne s'abonnent que sur l'écran admin", () => {
    const hook = read("src/hooks/useHeroWeights.ts");
    expect(hook).toMatch(/if \(live\) ensureRealtimeChannel\(\);/);
    expect(read("src/pages/AdminHeroWeights.tsx")).toContain("useHeroWeights({ live: true })");
    expect(read("src/pages/PublicSitterProfile.tsx")).toMatch(/useHeroWeights\(\);/);
  });

  it("la fiche d'un coup de main ne s'abonne que pour un membre connecté", () => {
    expect(read("src/pages/SmallMissionDetail.tsx")).toContain("if (!missionUuid || !user) return;");
  });

  it("les réponses d'une question ne s'abonnent que pour un membre connecté", () => {
    expect(read("src/hooks/useQuestionDetail.ts")).toContain("if (!questionId || !live) return;");
    expect(read("src/components/community/QuestionAccordionItem.tsx")).toContain("useQuestionDetail(question.id, { live: !!user })");
  });

  it("la fiche annonce ne s'abonne que pour un membre connecté", () => {
    expect(read("src/components/sits/views/useSitRealtime.ts")).toContain("if (!sitId || !enabled) return;");
    expect(read("src/pages/SitDetail.tsx")).toContain("enabled: !!user,");
  });
});
