import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const read = (p: string) => readFileSync(p, "utf8");

describe("Lot de nuit du 17/12/2026", () => {
  it("le tableau de bord du gardien ne lit plus geocode_cache (table réservée au service)", () => {
    const src = read("src/hooks/useSitterTopAffinitySits.ts");
    expect(src).not.toContain('from("geocode_cache")');
    expect(src).toContain("const alertCenter = sitterCoords;");
  });

  it("/gardiens/:id : aucune variable locale ne porte le nom de la fonction envLabel", () => {
    const src = read("src/pages/PublicSitterProfile.tsx");
    expect(src).not.toMatch(/const envLabel\b/);
    // Lot INF2 (20/12/2026) : la tuile du cadre passe par envPlaceLine.
    expect(src).toContain("const ownerEnvLine = envPlaceLine(ownerProfile?.environments ?? []);");
    expect(src).toContain('import { envLabel, envPlaceLine } from "@/lib/environments";');
  });

  it("récit du tableau de bord : avec l'allure au téléphone, le bouton suit le texte, avant la frise et le choix de période", () => {
    const src = read("src/components/dashboard/story/StoryHero.tsx");
    expect(src).toContain("const ctaFirst = lookPage && !compact;");
    expect(src.indexOf("{ctaFirst && actions}")).toBeGreaterThan(src.indexOf("story.lead"));
    expect(src.indexOf("{ctaFirst && actions}")).toBeLessThan(src.indexOf("<GardeFrise"));
    expect(src.indexOf("{ctaFirst && actions}")).toBeLessThan(src.indexOf('aria-label="Vous partez quand ?"'));
    expect(src).toContain("{!compact && !ctaFirst && (desktop");
  });

  it("/recompenses : la section « Cette semaine » tient sa place pendant la lecture des gestes", () => {
    const src = read("src/components/keys/Rewards.tsx");
    expect(src).toContain("const { quests, loading } = useMyQuests();");
    expect(src).toContain('data-testid="rewards-week-loading"');
    expect(src).toContain("min-h-[300px]");
  });

  it("les deux fonctions lues par la fiche publique du gardien restent ouvertes aux visiteurs", () => {
    const src = read("src/pages/PublicSitterProfile.tsx");
    expect(src).toContain('rpc("has_active_subscription"');
    expect(src).toContain('rpc("gallery_photo_count"');
  });
});
