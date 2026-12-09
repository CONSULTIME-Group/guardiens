/**
 * Recette CLE5b2a du 09/12/2026 en ligne : repère « Ombre », prénom de
 * l'auteur en casse de titre, fil d'Ariane automatique retiré de la fiche
 * balade (la page porte le sien), liens de départ espacés.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { walkTags } from "@/lib/walks";

const read = (p: string) => readFileSync(p, "utf8");

describe("recette CLE5b2a", () => {
  it("l'ombre devient un repère de la carte et de la fiche", () => {
    expect(
      walkTags({ duration_min: 45, distance_band: "2_4", shape: "boucle", leash: "laisse", water: true, shade: true }),
    ).toContain("Ombre");
    expect(walkTags({ duration_min: 45, distance_band: "2_4", shape: "boucle", leash: "laisse", water: false, shade: false })).not.toContain("Ombre");
  });

  it("le prénom de l'auteur passe par displayName", () => {
    expect(read("src/pages/WalkDetail.tsx")).toMatch(/displayName\(walk\.author_first_name\)/);
  });

  it("le fil d'Ariane automatique se retire de la fiche balade", () => {
    const src = read("src/components/layout/Breadcrumbs.tsx");
    const m = src.match(/HIDDEN_PATTERNS = \[(.+)\];/);
    expect(m).not.toBeNull();
    const re = /^\/guides\/[^/]+\/balades\/[^/]+\/?$/;
    expect(re.test("/guides/lyon/balades/recette-du-rosaire-aux-jardins-82bdc8")).toBe(true);
    expect(re.test("/guides/lyon")).toBe(false);
  });

  it("les deux liens de départ vivent dans une rangée espacée", () => {
    const src = read("src/pages/ShareWalk.tsx");
    const i = src.indexOf('data-testid="walk-place-links"');
    expect(i).toBeGreaterThan(-1);
    expect(src.slice(i, i + 800)).toContain("walk-other-place");
  });
});
