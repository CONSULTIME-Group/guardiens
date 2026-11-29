import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Verrou ACC2 du 29/11/2026 : la section « L'assurance » de l'accord de garde
// reprend les démarches de la fiche Service Public F21509 (home-sitting).
const src = readFileSync("src/components/gardes/AccordDeGarde.tsx", "utf8");

describe("ACC2, l'assurance dans l'accord de garde", () => {
  it("le propriétaire prévient son assureur et vérifie la clause de villégiature", () => {
    expect(src).toContain("prévient son assureur habitation de la présence de {g} et des dates de la garde");
    expect(src).toContain("clause de villégiature");
    expect(src).toContain("l'accord écrit de son bailleur");
  });

  it("le gardien vérifie sa responsabilité civile, qui répond des dommages au logement", () => {
    expect(src).toContain("répond des dommages causés par {g} au logement ou à d'autres personnes");
    expect(src).toContain("Sans responsabilité civile, {g} en souscrit une avant le départ.");
  });

  it("les garanties existent déjà dans l'assurance habitation de chacun", () => {
    expect(src).toContain("Ces garanties figurent déjà dans la plupart des contrats d'assurance habitation : un message à son assureur suffit pour les confirmer, chacun de son côté.");
  });

  it("l'ancienne phrase sur les sinistres liés au bâtiment est retirée", () => {
    expect(src).not.toContain("sinistres liés au bâtiment");
  });

  it("aucun tiret long dans la section", () => {
    const start = src.indexOf("accord-assurance-proprio");
    const section = src.slice(start, src.indexOf("Cet accord ne remplace pas", start));
    expect(section).not.toMatch(/[—–]/);
  });
});
