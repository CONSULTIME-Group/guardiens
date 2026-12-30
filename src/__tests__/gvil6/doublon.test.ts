/** Lot GVIL6 (30/12/2026) : le guide créé en double renvoie vers le guide complet. */
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { mergedGuide } from "@/lib/mergedGuides";
import { CITY_FACTS } from "@/data/cityGuideFacts";

describe("GVIL6, guides en double", () => {
  it("/guides/st-etienne renvoie vers /guides/saint-etienne, guide au gabarit", () => {
    expect(mergedGuide("st-etienne")).toEqual({ slug: "saint-etienne", city: "Saint-Étienne" });
    expect(CITY_FACTS["saint-etienne"]).toBeTruthy();
  });

  it("les autres adresses restent des guides, la cible aussi", () => {
    for (const s of ["saint-etienne", "lyon", "toString", undefined]) expect(mergedGuide(s)).toBeNull();
  });

  it("la redirection passe avant la lecture du guide, en 301", () => {
    const src = readFileSync("src/pages/GuideDetail.tsx", "utf8");
    const block = src.slice(src.indexOf("const GuideDetail = ()"));
    expect(block).toContain("if (!merged) return <GuideDetailPage />;");
    expect(block).toContain("<LegacyProjetRedirect");
  });
});
