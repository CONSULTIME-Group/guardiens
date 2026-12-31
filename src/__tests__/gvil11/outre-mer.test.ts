/** Lot GVIL11 (31/12/2026) : l'outre-mer au gabarit des guides de ville. */
import { describe, expect, it } from "vitest";
import { CITY_FACTS } from "@/data/cityGuideFacts";
import { DEPARTMENT_CORNERS } from "@/data/departmentCorners";
import { breaksLine, parkRouteUrl, seasonLines, seasonSources, vetsLine } from "@/lib/guideLocal";

describe("GVIL11, outre-mer", () => {
  it("les cinq départements ont leur fiche", () => {
    for (const s of ["la-reunion", "guadeloupe", "martinique", "nouvelle-caledonie", "polynesie-francaise"]) {
      expect(DEPARTMENT_CORNERS[s]?.read, s).toBe("31 décembre 2026");
    }
  });
  it("le calendrier est celui du territoire", () => {
    expect(breaksLine("Nouméa", "NC", "2026-12-31")).toContain("le calendrier de la Nouvelle-Calédonie. Du 3 au 18 avril");
    expect(breaksLine("Papeete", "PF", "2026-12-31")).toContain("le calendrier de la Polynésie française");
  });
  it("la période de la moyenne est écrite quand elle diffère", () => {
    expect(seasonLines(CITY_FACTS.papeete.season!).figures).toContain("de 1991 à 2005");
    expect(seasonLines(CITY_FACTS.noumea.season!).figures).toContain("de 1991 à 2020");
  });
  it("Taravao : sa clinique d'abord, ni station ni Insee, sentiers de Vaipahi écartés", () => {
    const f = CITY_FACTS.taravao;
    expect(vetsLine("Taravao", f)).toMatch(/^La clinique vétérinaire de Taravao/);
    expect(f.vetPlaces?.[0].name).toBe("Clinique vétérinaire de Taravao");
    expect(f.season).toBeUndefined();
    expect(seasonSources(f)).toBe("Sources : ministère de l'Éducation de la Polynésie française.");
    expect(f.hidden).toContain("Sentier de la Rivière");
  });
  it("une règle générale n'a pas d'itinéraire", () => {
    expect(parkRouteUrl(CITY_FACTS["saint-pierre"].parks[0], "Saint-Pierre")).toBeNull();
  });
});
