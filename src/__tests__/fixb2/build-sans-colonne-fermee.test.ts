/**
 * Lot FIXB2 (09/12/2026) : le build lit les annonces avec la clé publique.
 * Depuis la migration 0212 (RGPD2), anon ne lit plus start_date ni end_date
 * de sits : une lecture de ces colonnes au build échoue (« permission denied
 * for table sits ») et Lovable refuse toute publication, sans message.
 */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const CLOSED = ["start_date", "end_date", "absence_reason", "sitter_expectations", "flexibility_notes"];

describe("FIXB2, lectures de sits au build", () => {
  it("sitemap-data ne lit aucune colonne fermée aux visiteurs", () => {
    const data = readFileSync("supabase/functions/_shared/sitemap-data.js", "utf8");
    const reads = [...data.matchAll(/readAll\("sits", "sits", "([^"]+)"/g)].map((m) => m[1]);
    expect(reads.length).toBeGreaterThan(0);
    for (const cols of reads) for (const c of CLOSED) expect(cols.split(/,\s*/)).not.toContain(c);
  });
});
