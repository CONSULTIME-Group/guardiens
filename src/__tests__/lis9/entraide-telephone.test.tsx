import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

/** Lot LIS9 (14/12/2026, maquettes « v7 · Entraide au téléphone ») : verrous de mise en page. */
const read = (p: string) => readFileSync(p, "utf8");

describe("LIS9 · Entraide au téléphone", () => {
  const hub = read("src/pages/EntraideHub.tsx");
  it("une ligne par besoin, touchée en entier, cinq besoins proches puis « Voir les N suivants »", () => {
    const cards = read("src/components/entraide/EntraideCards.tsx");
    expect(cards).toContain('look?: "help" | "detail" | null;');
    expect(cards).toContain('data-look-row={look}');
    expect(cards).toContain("min-h-[84px]");
    expect(hub).toContain("const LOOK_NEEDS_PAGE = 5;");
    expect(hub).toContain('data-testid="entraide-look-more"');
    expect(hub).toContain('look={lookPhone ? lookRow(need) : null}');
  });
  it("membre qui peut répondre : la ligne ouvre « Je peux aider » ; sinon la demande", () => {
    expect(hub).toContain('isAuthenticated && canApplyMissions && needState(need) === "default" ? "help" : "detail"');
  });
  it("le reste replié sur une ligne qui dit ce qu'elle contient", () => {
    for (const id of ["ailleurs", "personnes", "comment", "idees", "loin", "villes", "faq"]) {
      expect(hub).toContain(`id="${id}"`);
    }
    expect(read("src/components/entraide/EntraideProofs.tsx")).toContain('<LookFold id="preuves"');
  });
  it("« Je peux aider » : un seul bouton peint au téléphone", () => {
    const dlg = read("src/components/entraide/CanHelpDialog.tsx");
    expect(dlg).toContain("{!lookPhone && <Button");
    expect(dlg).toContain("pinceauProps(firstName ?");
  });
});
