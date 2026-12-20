/**
 * Lot PUB-R1 (20/12/2026) : base de comparaison avant le passage du rond
 * central « Dispo » (gardien) à « Publier ».
 *
 * Constat du 20/12 (base, 30 jours) : 37 membres ouvrent /profile?focus=availability
 * depuis le téléphone, 59 % d'entre eux sont disponibles contre 30 % des 420
 * gardiens actifs ; la bascule « Je suis disponible » n'était mesurée nulle part.
 * L'écran /publier renvoyait vers le questionnaire d'affinité, alors que ses
 * quatre destinations sont ouvertes.
 */
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { isGateAlwaysOpenPath } from "@/lib/onboardingGateRules";

const src = (p: string) => readFileSync(resolve(__dirname, "../../..", p), "utf8");

describe("PUB-R1 : porte d'affinité", () => {
  it("laisse passer l'écran de choix et ses destinations", () => {
    for (const p of ["/publier", "/sits/create", "/petites-missions/creer", "/sorties/proposer", "/projets/publier"]) {
      expect(isGateAlwaysOpenPath(p), p).toBe(true);
    }
  });
  it("ne laisse pas passer une adresse voisine", () => {
    expect(isGateAlwaysOpenPath("/publierx")).toBe(false);
  });
});

describe("PUB-R1 : mesures", () => {
  it("déclare les deux événements", () => {
    const a = src("src/lib/analytics.ts");
    expect(a).toContain('"bottom_nav_fab_clicked"');
    expect(a).toContain('"sitter_availability_toggled"');
  });
  it("mesure le rond central avec son libellé et le rôle", () => {
    const n = src("src/components/layout/Navigation.tsx");
    expect(n).toMatch(/trackEvent\("bottom_nav_fab_clicked"[\s\S]{0,200}label: fab\.label[\s\S]{0,80}role:/);
  });
  it("mesure la bascule depuis le profil, seulement quand elle change", () => {
    const h = src("src/hooks/useSitterProfile.ts");
    expect(h).toMatch(/!!sitterUpdate\.is_available !== !!previousData\.is_available[\s\S]{0,120}sitter_availability_toggled/);
  });
  it("mesure la bascule depuis les réglages", () => {
    const r = src("src/components/settings/ActiveRolesSection.tsx");
    expect(r).toMatch(/sitter_availability_toggled[\s\S]{0,80}source: "settings"/);
  });
  it("le rond du gardien reste « Dispo » dans ce lot", () => {
    const f = src("src/lib/bottomNavFab.ts");
    expect(f).toContain('label: "Dispo"');
  });
});
