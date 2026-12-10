/**
 * Lot CLE8, vitrine des fondateurs (migration 0224, « ok go » de Jérémie du
 * 10/12 sur la vitrine séparée) : rien dans le registre, lectures branchées.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const m = readFileSync("drizzle/migrations/0224_cle8_vitrine_fondateurs.sql", "utf8");

describe("migration 0224 vitrine des fondateurs", () => {
  it("table fermée, repère, aucune écriture au registre ni aux annonces", () => {
    expect(m).toContain("cle8_vitrine_fondateurs");
    expect(m).toContain("REVOKE ALL ON TABLE public.keys_vitrine FROM PUBLIC, anon, authenticated;");
    expect(m).not.toMatch(/INSERT INTO public\.(keys_ledger|sits|applications|reviews|sit_pet_snapshots)/);
  });

  it("grade : requête de production gardée (avis confirmés), vitrine en plus", () => {
    expect(m).toContain("v.reviewee_id = f.user_id");
    expect(m).toMatch(/kv\.user_id = b\.user_id/);
    expect(m).toContain("REVOKE ALL ON TABLE public.keys_grade_stats FROM PUBLIC, anon, authenticated;");
  });

  it("ménagerie : fonction de 0217 renommée en _base et fermée, vue publique en lecture seule", () => {
    expect(m).toContain("ALTER FUNCTION public.keys_my_menagerie() RENAME TO keys_my_menagerie_base;");
    expect(m).toContain("REVOKE ALL ON FUNCTION public.keys_my_menagerie_base() FROM PUBLIC, anon, authenticated;");
    expect(m).toContain("REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON TABLE public.member_menagerie_public FROM anon, authenticated;");
  });

  it("cartes et timbres posés déjà vus (aucune notification), rejouables", () => {
    expect(m).toMatch(/INSERT INTO public\.keys_member_stamps[\s\S]*ON CONFLICT \(user_id, commune_key\) DO NOTHING/);
    expect(m).toMatch(/INSERT INTO public\.keys_member_cards[\s\S]*ON CONFLICT \(user_id, card_code\) DO NOTHING/);
    expect(m).not.toMatch(/[—–]/);
  });

  it("chaîne PGlite en CI", () => {
    expect(readFileSync("package.json", "utf8")).toContain('"test:sql:cle8": "node scripts/test-cle8-vitrine.mjs"');
    expect(readFileSync(".github/workflows/test-guard.yml", "utf8")).toContain("npm run test:sql:cle8");
  });
});
