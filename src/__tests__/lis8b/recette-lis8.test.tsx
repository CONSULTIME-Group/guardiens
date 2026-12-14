import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { queElide } from "@/lib/elision";

/** Lot LIS8b (14/12/2026) : corrections relevées à la recette en ligne de LIS6b, LIS7 et LIS8. */
const read = (p: string) => readFileSync(p, "utf8");

describe("LIS8b · recette", () => {
  it("élision devant une voyelle : « Ce qu'Aurélie », « Ce que Pascal »", () => {
    expect(queElide("Aurélie")).toBe("qu'Aurélie");
    expect(queElide("Yann")).toBe("qu'Yann");
    expect(queElide("Pascal")).toBe("que Pascal");
    expect(read("src/components/sits/ApplicationModal.tsx")).toContain("Ce ${queElide(ownerName)} verra");
    expect(read("src/components/sits/PublicSitView.tsx")).toContain("Ce ${queElide(ownerName)} attend");
  });
  it("au téléphone, la candidature ne repose pas la question des trajets", () => {
    expect(read("src/components/sits/ApplicationModal.tsx")).toContain("{user && tripsCtx && !lookPhone && (");
  });
  it("mes annonces vides : ni recherche ni tri", () => {
    expect(read("src/pages/Sits.tsx")).toContain('sits.length > 1 && !lookEmpty && (');
  });
  it("fiche vue par un membre : mot du propriétaire et animaux en haut, un seul retour", () => {
    const v = read("src/components/sits/views/SitterSitView.tsx");
    expect(v).toContain("<SitLookOwnerPets");
    expect(v.indexOf("<SitLookOwnerPets")).toBeLessThan(v.indexOf('lookFold("affinite"') === -1 ? v.length : v.indexOf('lookFold("affinite"'));
    expect(read("src/components/sits/views/SitDetailHeader.tsx")).toContain('${lookPhone ? "hidden" : "inline-flex"}');
  });
});
