import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

/**
 * Lot ABOUT1 (29/11/2026, « n'importe quoi la page à propos », puis « ok go »
 * de Jérémie) : la page /a-propos raconte l'histoire des fondateurs au positif,
 * sans comparaison avec d'autres acteurs, explique par cette histoire pourquoi
 * le score d'affinité existe, et finit sur deux gestes (publier, devenir gardien).
 * L'ancre #affinite reste, la carte de la home y mène (AffinityDemoCard).
 */

const SRC = "src/pages/About.tsx";

function prose(): string {
  const src = readFileSync(SRC, "utf8");
  const main = src.slice(src.indexOf("<main"), src.indexOf("</main>"));
  return main.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

describe("ABOUT1, page À propos", () => {
  it("le texte se dit au positif : aucune négation, aucun tiret long", () => {
    const text = prose();
    expect(text).not.toMatch(/(^|[^\p{L}])(ne|n'|pas|jamais|aucun|aucune|sans|ni|rien)(?![\p{L}])/u);
    expect(text).not.toMatch(/[–—]/);
  });

  it("aucune comparaison avec d'autres acteurs", () => {
    const text = prose().toLowerCase();
    expect(text).not.toContain("plateformes internationales");
    expect(text).not.toContain("marketplace");
  });

  it("l'histoire garde ses temps forts", () => {
    const text = prose();
    expect(text).toContain("Le retour d'Argentine");
    // Lot IA1 (30/12/2026, accord de Jérémie) : la situation personnelle d'Elisa sort de la page publique.
    expect(text).not.toMatch(/régularisation|visas/);
    expect(text).toContain("Ce qu'on fait sur Guardiens");
    expect(text).toContain("Du quartier à toute la France");
  });

  it("le score d'affinité s'explique par l'expérience des fondateurs et garde son ancre", () => {
    const src = readFileSync(SRC, "utf8");
    expect(src).toContain('id="affinite"');
    expect(prose()).toContain("Nos gardes nous ont appris l'essentiel");
  });

  it("la phrase du seuil ne double pas « de » (criteriaPhrase porte déjà « de »)", () => {
    const src = readFileSync(SRC, "utf8");
    expect(src).toContain("à partir {criteriaPhrase}");
    expect(src).not.toContain("à partir de {criteriaPhrase}");
  });

  it("la page finit sur deux gestes", () => {
    const src = readFileSync(SRC, "utf8");
    expect(src).toContain('navigate("/sits/create")');
    expect(src).toContain('navigate("/inscription")');
    expect(prose()).toContain("Publier une annonce");
    expect(prose()).toContain("Devenir gardien");
  });
});
