/** Lot SEO2 (05/12/2026) : relevé Search Console chaque lundi, has_accepted_application fermée aux visiteurs. */
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const sql = readFileSync("drizzle/migrations/0197_seo2_releve_lundi.sql", "utf8");
const contracts = JSON.parse(readFileSync("scripts/db/production-contracts.json", "utf8"));

describe("SEO2, migration 0197", () => {
  it("planifie fetch-seo-data le lundi, hors des minutes multiples de 5", () => {
    const m = /cron\.schedule\('seo-gsc-weekly', '(\d+) (\d+) \* \* 1'/.exec(sql);
    expect(m).not.toBeNull();
    expect(Number(m![1]) % 5).not.toBe(0);
    expect(sql).toContain("functions/v1/fetch-seo-data?refresh=true");
    expect(sql).toContain("supabase_service_role_key");
  });
  it("ferme has_accepted_application aux visiteurs seulement", () => {
    expect(sql).toContain("REVOKE EXECUTE ON FUNCTION public.has_accepted_application(uuid, uuid) FROM PUBLIC, anon;");
    expect(sql).toContain("GRANT EXECUTE ON FUNCTION public.has_accepted_application(uuid, uuid) TO authenticated, service_role;");
  });
  it("porte son repère et son contrat de production", () => {
    expect(sql).toContain("seo2_releve_lundi");
    const c = contracts.contracts.find((x: { migration: string }) => x.migration === "0197_seo2_releve_lundi.sql");
    expect(c?.checks.map((k: { name: string }) => k.name)).toEqual([
      "tache_du_lundi", "fermee_aux_visiteurs", "ouverte_aux_membres_et_au_service", "sans_droit_public",
    ]);
  });
});
