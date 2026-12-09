/**
 * Verrou du lot RGPD2, suite (09/12/2026) : la note de flexibilité d'une
 * annonce publiée est réservée aux membres connectés, comme les dates.
 */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const SQL = readFileSync("drizzle/migrations/0213_rgpd2_note_flexibilite_membres.sql", "utf8");
const code = SQL.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");

describe("RGPD2, note de flexibilité (migration 0213)", () => {
  it("get_public_sit ne rend la note qu'à un membre connecté", () => {
    expect(code).toContain("CASE WHEN h.hide OR h.members_only THEN NULL ELSE h.flexibility_notes END");
    expect(code).not.toMatch(/CASE WHEN h\.hide THEN NULL ELSE h\.flexibility_notes END/);
  });

  it("le reste de la fonction ne change pas (dates, période, masquage)", () => {
    expect(code).toContain("CASE WHEN h.hide OR h.members_only THEN NULL ELSE h.start_date END");
    expect(code).toContain("CASE WHEN h.hide OR h.members_only THEN NULL ELSE h.end_date END");
    expect(code).toContain("(auth.uid() IS NULL AND s.status::text = 'published') AS members_only");
    expect(code).toContain("CASE WHEN h.hide THEN NULL ELSE h.owner_message END");
    expect(code).toContain("STABLE SECURITY DEFINER");
    expect(code).toContain("GRANT EXECUTE ON FUNCTION public.get_public_sit(text) TO anon, authenticated, service_role;");
  });

  it("anon perd la colonne, rien d'autre", () => {
    expect(code).toContain("REVOKE SELECT (flexibility_notes) ON public.sits FROM anon;");
    expect(code).not.toMatch(/GRANT[^;]*ON public\.sits/);
    expect(SQL).toContain("rgpd2_note_flexibilite");
  });
});
