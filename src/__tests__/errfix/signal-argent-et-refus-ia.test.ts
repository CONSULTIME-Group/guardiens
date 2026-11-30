import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

/**
 * Lot ERRFIX du 30/11/2026 : deux dossiers confiés depuis /admin/errors.
 * 1. Le signal d'argent ambigu d'un besoin écrivait la sévérité « medium »,
 *    refusée par admin_signals_severity_check (critical, warning, info).
 * 2. ApplicationModal importait en dynamique detectLlmRefusal et moderation :
 *    après une publication, l'import résolu à vide faisait échouer l'envoi.
 */
const read = (p: string) => readFileSync(resolve(process.cwd(), p), "utf8");

describe("ERRFIX 30/11 : signal d'argent d'un besoin", () => {
  const sql = read("drizzle/migrations/0190_errfix_signal_argent_severite.sql");
  it("la sévérité écrite est admise par la contrainte", () => {
    expect(sql).toContain("'money_wording_mission', 'warning'");
    expect(sql).not.toMatch(/'medium'/);
    expect(sql).toContain("errfix_signal_argent_severite");
  });
});

describe("ERRFIX 30/11 : envoi d'une candidature", () => {
  const src = read("src/components/sits/ApplicationModal.tsx");
  it("importe le garde-fou anti-refus IA et la modération en statique", () => {
    expect(src).toContain('import { isLlmRefusal } from "@/lib/detectLlmRefusal";');
    expect(src).toContain('from "@/lib/moderation";');
    expect(src).not.toContain('await import("@/lib/detectLlmRefusal")');
    expect(src).not.toContain('await import("@/lib/moderation")');
  });
});
