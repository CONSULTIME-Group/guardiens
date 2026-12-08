/** Lot LOC1 (08/12/2026) : lieu lisible des annonces et distance des emails. */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { distanceLabel, placeLabel } from "../../../supabase/functions/_shared/place-label";
import { homeListingArea } from "@/lib/homeListingPlace";

const names = new Map([["56", "Morbihan"]]);

describe("LOC1, lieu et distance", () => {
  it("placeLabel nomme le département, le territoire ou le pays", () => {
    expect(placeLabel({ city: "Pirae", departementCode: "987" })).toBe("Pirae, Polynésie française");
    expect(placeLabel({ city: "Pirae", postalCode: "98716" })).toBe("Pirae, Polynésie française");
    expect(placeLabel({ city: "Hennebont", departementCode: "56" }, names)).toBe("Hennebont, Morbihan");
    expect(placeLabel({ city: "Hannut", country: "BE" })).toBe("Hannut, Belgique");
  });
  it("distanceLabel arrondit et dit le lointain", () => {
    expect(distanceLabel(4.2)).toBe("à 4 km de vous");
    expect(distanceLabel(15467.61)).toBe("Une garde pour partir loin");
  });
  it("homeListingArea lit le territoire du code postal", () => {
    expect(homeListingArea({ postalCode: "98716", country: "FR" })).toBe("Polynésie française");
  });
  it("les fiches ne coupent plus le code postal", () => {
    expect(readFileSync("src/components/sits/views/SitImmersiveHero.tsx", "utf8")).not.toContain("slice(0, 2)");
    expect(readFileSync("src/components/sits/PublicSitView.tsx", "utf8")).not.toContain("slice(0, 2)");
  });
});
