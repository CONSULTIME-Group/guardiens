/**
 * Lot LOC1 (08/12/2026) : portée du récapitulatif quotidien et lieu lisible.
 * Constat en base : une gardienne d'Hennebont (56), alertes de 15 et 100 km,
 * a reçu le 04/12 une annonce à Pirae (Polynésie française), à 15 467,61 km,
 * affichée « Pirae » seule ; la fiche montrait « Pirae · 98 ».
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  distanceLabel,
  placeLabel,
  roundDistanceKm,
} from "../../../supabase/functions/_shared/place-label";
import { homeListingArea } from "@/lib/homeListingPlace";

const MIGRATION = readFileSync("drizzle/migrations/0202_loc1_portee_recapitulatif.sql", "utf8");
const PLACE = readFileSync("supabase/functions/_shared/place-label.ts", "utf8");
const DIGEST = readFileSync("supabase/functions/send-sitter-daily-digest/index.ts", "utf8");
const DIGEST_TPL = readFileSync("supabase/functions/_shared/transactional-email-templates/sitter-daily-digest.tsx", "utf8");
const PUBLISH = readFileSync("supabase/functions/notify-sitters-on-publish/index.ts", "utf8");
const ALERT_TPL = readFileSync("supabase/functions/_shared/transactional-email-templates/nearby-sit-alert.tsx", "utf8");
const HERO = readFileSync("src/components/sits/views/SitImmersiveHero.tsx", "utf8");
const PUBLIC_VIEW = readFileSync("src/components/sits/PublicSitView.tsx", "utf8");
const CONTRACTS = JSON.parse(readFileSync("scripts/db/production-contracts.json", "utf8"));

const NAMES = new Map([
  ["56", "Morbihan"],
  ["69", "Rhône"],
  ["987", "Polynésie française"],
]);
const count = (src: string, needle: string) => src.split(needle).length - 1;

describe("LOC1, file du récapitulatif bornée à 200 km", () => {
  it("borne la file à 200 km, distance connue", () => {
    expect(MIGRATION).toContain("c_queue_max_km constant integer := 200;");
    expect(MIGRATION).toContain(
      "WHERE r.alert_priority OR (r.rn <= c_rank_cap AND r.distance_km IS NOT NULL AND r.distance_km <= c_queue_max_km)",
    );
    expect(MIGRATION).not.toContain("WHERE r.alert_priority OR r.rn <= c_rank_cap\n");
  });

  it("garde les alertes prioritaires à toute distance, France entière comprise", () => {
    expect(MIGRATION).toContain("WHEN e.alert_priority THEN 0");
    expect(MIGRATION).toContain("ap.zone_type = 'france'");
    expect(MIGRATION).toContain("OR (ap.zone_type = 'region' AND ap.region_code = 'FR')");
    expect(MIGRATION).toContain("c_rank_cap constant integer := 100;");
    expect(MIGRATION).toContain("sitter.distance_km <= c_notify_max_km");
  });

  it("porte les repères, les droits et le contrat de production", () => {
    expect(MIGRATION).toContain("-- alr1_diffusion_position");
    expect(MIGRATION).toContain("-- loc1_portee_recapitulatif");
    expect(MIGRATION).toContain("GRANT EXECUTE ON FUNCTION public.notify_sitters_for_sit(uuid) TO service_role;");
    const contract = CONTRACTS.contracts.find((c: { migration: string }) => c.migration === "0202_loc1_portee_recapitulatif.sql");
    expect(contract).toBeDefined();
  });

  it("aucun tiret cadratin ni demi-cadratin dans les fichiers du lot", () => {
    for (const src of [MIGRATION, PLACE]) expect(src).not.toMatch(/[\u2014\u2013]/);
  });
});

describe("LOC1, lieu lisible des emails", () => {
  it("commune puis département ou territoire", () => {
    expect(placeLabel({ city: "Pirae", departementCode: "987", country: "FR" }, NAMES)).toBe("Pirae, Polynésie française");
    expect(placeLabel({ city: "Hennebont", departementCode: "56", country: "FR" }, NAMES)).toBe("Hennebont, Morbihan");
    expect(placeLabel({ city: "HENNEBONT", postalCode: "56700" }, NAMES)).toBe("Hennebont, Morbihan");
  });

  it("outre-mer lisible même sans la table, étranger par le pays", () => {
    expect(placeLabel({ city: "Pirae", postalCode: "98716", country: "FR" }, new Map())).toBe("Pirae, Polynésie française");
    expect(placeLabel({ city: "Saint Ludger, Québec, Canada", country: "CA" }, NAMES)).toBe("Saint Ludger, Québec, Canada");
    expect(placeLabel({ city: "Hannut", country: "BE" }, NAMES)).toBe("Hannut, Belgique");
    expect(placeLabel({}, NAMES)).toBe("");
  });

  it("distance arrondie à l'entier, garde lointaine au-delà de 200 km", () => {
    expect(distanceLabel(4.2)).toBe("à 4 km de vous");
    expect(distanceLabel(0.3)).toBe("à 1 km de vous");
    expect(distanceLabel(200)).toBe("à 200 km de vous");
    expect(distanceLabel(15467.61)).toBe("Une garde pour partir loin");
    expect(distanceLabel(null)).toBeNull();
    expect(roundDistanceKm(35.6)).toBe(36);
  });

  it("récapitulatif et alerte immédiate : une seule lecture de departements par passage", () => {
    expect(count(DIGEST, "await loadDepartementNames(")).toBe(1);
    expect(DIGEST).toContain("if (departementNames === null) departementNames = await loadDepartementNames(supabase)");
    expect(DIGEST).toContain("place: placeLabel(");
    expect(DIGEST).toContain("id, title, city, departement_code, country,");
    expect(count(PUBLISH, "await loadDepartementNames(")).toBe(1);
    expect(PUBLISH).toContain("city: listingPlace || undefined,");
    expect(count(PUBLISH, "id, title, city, departement_code, country,")).toBe(2);
  });

  it("les gabarits affichent le lieu et la distance arrondie", () => {
    expect(DIGEST_TPL).toContain("item.place || item.city");
    expect(DIGEST_TPL).toContain("item.distanceLabel || distanceLabel(item.distanceKm)");
    expect(DIGEST_TPL).not.toContain("${item.distanceKm} km");
    expect(ALERT_TPL).toContain("roundDistanceKm(distanceKm)");
  });
});

describe("LOC1, fiche d'annonce", () => {
  it("département ou territoire par son nom", () => {
    expect(homeListingArea({ postalCode: "98716", country: "FR" })).toBe("Polynésie française");
    expect(homeListingArea({ departementCode: "56" })).toBe("Morbihan");
    expect(homeListingArea({ country: "MA" })).toBe("Maroc");
  });

  it("les deux vues lisent homeListingArea, sans slice(0, 2) sur le code postal", () => {
    for (const src of [HERO, PUBLIC_VIEW]) {
      expect(src).toContain("homeListingArea(");
      expect(src).not.toContain("slice(0, 2)");
    }
  });
});
