/**
 * Lots DEP1 et DEP2 (16/12/2026, audit claude/lots/audit-depot-annonce-16-decembre-2026.md) :
 * titre de l'onglet de /sits/create ; au téléphone, la barre fixée de l'annonce
 * express ne garde que ce qui manque et le bouton (200 px avant), le bouton
 * mène au champ qui manque au lieu d'être désactivé et pâle.
 */
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { EXPRESS_BLOCKER_TARGET, expressMissingLine } from "@/components/sits/create/CreateSitExpress";

const read = (p: string) => readFileSync(p, "utf8");

describe("DEP1 · titre de l'onglet", () => {
  it("/sits/create pose son titre", () => {
    const src = read("src/pages/CreateSit.tsx");
    expect(src).toContain('export const CREATE_SIT_DOC_TITLE = "Publier une annonce de garde | Guardiens";');
    expect(src).toContain("document.title = CREATE_SIT_DOC_TITLE;");
  });
});

describe("DEP2 · barre de l'express", () => {
  it("une ligne pour ce qui manque", () => {
    expect(expressMissingLine(["Vos dates", "Une photo de chez vous"])).toBe("Il manque : vos dates, une photo de chez vous");
    expect(expressMissingLine([])).toBe("");
  });
  it("chaque bloquant connu vise un champ de l'écran", () => {
    const src = read("src/components/sits/create/CreateSitExpress.tsx") + read("src/components/sits/create/ExpressTextFields.tsx");
    for (const id of new Set(Object.values(EXPRESS_BLOCKER_TARGET))) {
      const present = src.includes(`id="${id}"`) || (id === "express-dates" && read("src/components/sits/create/ExpressDatesCard.tsx").includes('id="express-dates"'));
      expect(present, id).toBe(true);
    }
  });
  it("la barre ne porte plus le lien du formulaire détaillé ni la phrase de gratuité", () => {
    const src = read("src/components/sits/create/CreateSitExpress.tsx") + read("src/components/sits/create/ExpressTextFields.tsx");
    const footer = src.slice(src.indexOf("<footer"), src.indexOf("</footer>"));
    expect(footer).not.toContain("express-switch-to-steps");
    expect(footer).not.toContain("Publier est gratuit");
    expect(footer).toContain("goToFirstBlocker");
    expect(footer).not.toContain("disabled={p.blocking.length > 0");
  });
});
