/** Lot RGPD1 (08/12/2026) : visibilité du profil, période d'annonce pour les visiteurs. */
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { periodFromStart, roughDuration, publicPeriodLabel, visitorPeriodFromDates } from "@/lib/sitPeriod";
import { LEGAL_VERSIONS, versionInForce } from "@/config/legalVersions";

const sql = readFileSync("drizzle/migrations/0200_rgpd1_visibilite.sql", "utf8");
const contracts = JSON.parse(readFileSync("scripts/db/production-contracts.json", "utf8"));

describe("RGPD1, période d'annonce", () => {
  it("découpe le mois en début, mi- et fin", () => {
    expect(periodFromStart("2026-12-04")).toBe("début décembre 2026");
    expect(periodFromStart("2026-12-14")).toBe("mi-décembre 2026");
    expect(periodFromStart("2026-12-24")).toBe("fin décembre 2026");
  });
  it("arrondit la durée sans permettre de retrouver les dates", () => {
    expect(roughDuration(3)).toBe("quelques jours");
    expect(roughDuration(8)).toBe("environ une semaine");
    expect(roughDuration(17)).toBe("environ 2 semaines");
    expect(roughDuration(31)).toBe("environ un mois");
  });
  it("compose le libellé visiteur", () => {
    expect(publicPeriodLabel("fin décembre 2026", 17)).toBe("Fin décembre 2026 · environ 2 semaines");
    expect(visitorPeriodFromDates("2026-12-14", "2026-12-30")).toBe("Mi-décembre 2026 · environ 2 semaines");
  });
});

describe("RGPD1, migration 0200", () => {
  it("passe les cinq vues de profil par la même règle", () => {
    for (const v of ["public_profiles", "public_sitter_profiles", "public_helpers", "public_owner_profiles", "sitter_profiles_affinity"]) {
      expect(sql).toContain(`CREATE OR REPLACE VIEW public.${v}`);
    }
    expect(sql.match(/profile_visible_to_viewer\(/g)!.length).toBeGreaterThanOrEqual(7);
    expect(sql).toContain("WHEN 'members' THEN auth.uid() IS NOT NULL");
  });
  it("cache aux visiteurs les dates exactes d'une annonce ouverte", () => {
    expect(sql).toContain("(auth.uid() IS NULL AND s.status::text = 'published') AS members_only");
    expect(sql).toContain("CASE WHEN h.hide OR h.members_only THEN NULL ELSE h.start_date END");
    expect(sql).toContain("GRANT EXECUTE ON FUNCTION public.get_public_sit(text) TO anon, authenticated, service_role;");
  });
  it("retire aux visiteurs la dernière visite et le nombre d'annulations", () => {
    expect(sql).toMatch(/WHEN auth\.uid\(\) IS NULL THEN NULL::timestamp with time zone\s+WHEN COALESCE\(np\.show_last_seen/);
    expect(sql).toMatch(/WHEN auth\.uid\(\) IS NULL THEN NULL::integer\s+ELSE p\.cancellation_count/);
  });
  it("porte son repère et son contrat de production", () => {
    expect(sql).toContain("rgpd1_visibilite");
    const c = contracts.contracts.find((x: { migration: string }) => x.migration === "0200_rgpd1_visibilite.sql");
    expect(c?.checks.map((k: { name: string }) => k.name)).toEqual([
      "regle_unique", "vues_par_la_regle", "galerie_proprietaire", "dates_annonce_membres", "trace_du_choix", "politique_v7",
    ]);
  });
});

describe("RGPD1, politique de confidentialité", () => {
  it("version 7 en vigueur dès sa publication, sans nouvelle acceptation", () => {
    const v7 = LEGAL_VERSIONS.find((v) => v.document === "privacy" && v.version === "7");
    expect(v7).toEqual({ document: "privacy", version: "7", publishedOn: "2026-12-08", effectiveOn: "2026-12-08", requiresReaccept: false });
    expect(versionInForce("privacy", "2026-12-08").version).toBe("7");
  });
  it("dit ce qui est public et ce qui ne l'est jamais", () => {
    const page = readFileSync("src/pages/Privacy.tsx", "utf8");
    expect(page).toContain("3 bis. Ce qui est visible publiquement");
    expect(page).toContain("Ne sont jamais publics");
    expect(page).toContain("Les dates exactes et les autres photos du logement sont réservées aux membres connectés.");
  });
});
