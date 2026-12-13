import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (p: string) => readFileSync(p, "utf8");

describe("CLE12 : page /grades et bloc propriétaire des guides", () => {
  it("les seuils se lisent sans clic, la règle obligatoire en colonne", () => {
    const s = read("src/pages/GradesGuardiens.tsx");
    expect(s).toContain('data-testid="grades-thresholds"');
    expect(s).not.toContain("Voir les seuils de chaque grade");
    expect(s).toContain("Obligatoire, en plus des points");
  });

  it("un membre connecté va vers son centre de récompenses, un visiteur vers l'inscription", () => {
    const s = read("src/pages/GradesGuardiens.tsx");
    expect(s).toContain('to={user ? "/recompenses" : "/inscription"}');
    expect(s).toContain("Voir mon centre de récompenses");
    expect(s).toContain("faites un premier geste avec un autre membre");
    expect(s).not.toContain("faites vérifier votre identité : vous devenez Visage connu");
  });

  it("le bloc propriétaire du guide passe en bandeau vert pin", () => {
    const s = read("src/components/guides/GuideOwnerBlock.tsx");
    expect(s).toContain("#1E4635");
    expect(s).not.toContain("bg-pastel-peach");
    expect(s).toContain('data-testid="guide-owner-publish"');
  });
});
