import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

/**
 * Lot VIT5 (29/11/2026, « ok go » de Jérémie) : toute couverture d'une garde
 * ouverte reçoit une note IA, même prise parmi les photos des animaux ou
 * choisie par l'admin, pour la vitrine de la home (VIT4).
 */
const read = (p: string) => readFileSync(resolve(process.cwd(), p), "utf8");
const fn = read("supabase/functions/analyze-photo-quality/index.ts");
const sql = read("drizzle/migrations/0189_vit5_notes_couvertures.sql");

describe("VIT5 : notes des couvertures", () => {
  it("le mode covers est réservé à la clé de service et journalisé", () => {
    expect(fn).toContain('body?.mode === "covers"');
    expect(fn).toContain("if (!isServiceRoleCall(req))");
    expect(fn).toContain('withCronRunLog("analyze-photo-quality"');
    expect(fn).toContain('admin.rpc("home_covers_to_score", { p_limit: COVERS_PER_RUN })');
    expect(fn).toContain("const COVERS_PER_RUN = 6;");
  });

  it("une analyse impossible laisse une ligne sans note, reprise après 7 jours", () => {
    expect(fn).toContain('issues: ["analyse_impossible"]');
    expect(sql).toContain("g.score IS NULL AND g.analyzed_at < now() - interval '7 days'");
  });

  it("les appels des membres gardent leur quota et la règle de la galerie", () => {
    expect(fn).toContain('.from("ai_photo_analysis_quota")');
    expect(fn).toContain('.from("owner_gallery")');
  });

  it("liste fermée aux membres, gardes ouvertes seulement, six au plus", () => {
    expect(sql).toContain("vit5_notes_couvertures");
    expect(sql).toContain("REVOKE ALL ON FUNCTION public.home_covers_to_score(integer) FROM PUBLIC, anon, authenticated;");
    expect(sql).toContain("s.status = 'published'");
    expect(sql).toContain("s.accepting_applications");
    expect(sql).toContain("least(coalesce(p_limit, 6), 6)");
  });

  it("tâche quotidienne hors des minutes multiples de 5 (décision de Jérémie)", () => {
    expect(sql).toContain("cron.schedule('score-home-covers', '23 5 * * *'");
    expect(sql).toContain(`'{"mode":"covers"}'::jsonb`);
    const contracts = JSON.parse(read("scripts/db/production-contracts.json"));
    expect(contracts.contracts.some((c: { migration: string }) => c.migration === "0189_vit5_notes_couvertures.sql")).toBe(true);
  });
});
