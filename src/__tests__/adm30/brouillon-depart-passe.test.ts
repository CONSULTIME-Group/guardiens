/** Lot ADM30 (21/12/2026, audit point 5) : un brouillon dont le départ est passé n'est plus actionnable. */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const sql = readFileSync("drizzle/migrations/0239_adm30_brouillon_depart_passe.sql", "utf8");

describe("ADM30, brouillon au départ passé", () => {
  it("la détection et la fermeture suivent la date de départ", () => {
    expect(sql).toContain("s.start_date::date >= current_date");
    expect(sql).toContain("AND si.start_date::date < current_date)");
  });
  it("la migration se rejoue et refuse une forme inattendue", () => {
    expect(sql).toContain("IF position(v_new_detect IN d) = 0 THEN");
    expect(sql).toContain("IF position(v_new_resolve IN d) = 0 THEN");
    expect(sql.match(/RAISE EXCEPTION/g)).toHaveLength(2);
  });
});
