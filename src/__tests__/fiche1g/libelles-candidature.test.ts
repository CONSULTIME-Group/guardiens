/**
 * Lot FICHE1g (16/12/2026, retour de Sylvie, Pierrelatte) : le bouton du bloc
 * « À voir avec {prénom} » ouvrait la candidature sous le libellé « Les ajouter
 * à ma candidature », et le formulaire du téléphone s'intitulait « Votre message
 * à {prénom} ». Sylvie a cru écrire un message et a postulé. Les libellés disent
 * désormais qu'il s'agit d'une candidature.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (p: string) => readFileSync(p, "utf8");

describe("FICHE1g : libellés de candidature", () => {
  it("le bouton des questions annonce une candidature", () => {
    const src = read("src/components/sits/PublicSitView.tsx");
    expect(src).toContain("Postuler avec ces questions");
    expect(src).not.toContain("Les ajouter à ma candidature");
  });
  it("le formulaire du téléphone s'intitule candidature", () => {
    const src = read("src/components/sits/ApplicationModal.tsx");
    expect(src).toContain("Votre candidature à {ownerName}");
    expect(src).not.toContain("Votre message à {ownerName}");
  });
});
