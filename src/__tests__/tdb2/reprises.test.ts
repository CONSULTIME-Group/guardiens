/** Lot TDB2g : ce qui n'existait que dans l'ancien accueil reste dans le nouveau. */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/** Le bloc rendu quand le nouvel accueil est ouvert, et lui seul. */
const v2 = (f: string) => {
  const s = readFileSync(`src/components/dashboard/${f}.tsx`, "utf8");
  const i = s.indexOf("if (isHomeV2On() && user?.id) {");
  return s.slice(i, s.indexOf("const railContent", i));
};

describe("fonctions gardées à l'ouverture", () => {
  it("propriétaire : plafond de candidatures, gardiens d'urgence, coups de main à confirmer, commune manquante", () => {
    const s = v2("OwnerDashboard");
    for (const c of ["ApplicationCapSection", "NearbyEmergencySitters", "EntraideFollowUp", "MissingSitCityBanner", "PublishedNotice"]) expect(s).toContain(`<${c}`);
  });
  it("gardien : zone d'alerte, cercle d'une garde à venir, coups de main à confirmer, candidatures reçues", () => {
    const s = v2("SitterDashboard");
    for (const c of ["SitterAlertZoneCard", "AlmaCircleCard", "EntraideFollowUp", "OwnerInboxNudge", "PublishedNotice"]) expect(s).toContain(`<${c}`);
  });
  it("les deux accueils posent ces suites avant « Près de chez vous »", () => {
    for (const f of ["SitterHomeV2", "OwnerHomeV2"]) {
      const s = readFileSync(`src/components/home2/${f}.tsx`, "utf8");
      expect(s.indexOf('data-testid="home2-follow"')).toBeGreaterThan(0);
      expect(s.indexOf('data-testid="home2-follow"')).toBeLessThan(s.indexOf("<NearYou space"));
    }
  });
});
