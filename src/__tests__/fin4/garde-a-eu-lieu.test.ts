import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { endGate, endCheckErrorText } from "@/lib/sitEndCheck";

const read = (p: string) => readFileSync(p, "utf8");
const me = "u-me", other = "u-other";

describe("FIN4 : ce que montre la page d'avis", () => {
  it("table illisible : le formulaire, comme avant", () => {
    expect(endGate(null, me)).toEqual({ kind: "form" });
  });
  it("sans réponse : la question", () => {
    expect(endGate([], me)).toEqual({ kind: "ask" });
    expect(endGate([{ user_id: other, answer: "happened", new_start_date: null, new_end_date: null }], me)).toEqual({ kind: "ask" });
  });
  it("« oui » donné : le formulaire", () => {
    expect(endGate([{ user_id: me, answer: "happened", new_start_date: null, new_end_date: null }], me).kind).toBe("form");
  });
  it("report de l'autre : à confirmer ; le mien : en attente", () => {
    const p = { answer: "postponed" as const, new_start_date: "2027-07-12", new_end_date: "2027-07-26" };
    expect(endGate([{ user_id: other, ...p }], me)).toEqual({ kind: "confirm_postponed", start: "2027-07-12", end: "2027-07-26" });
    expect(endGate([{ user_id: me, ...p }], me).kind).toBe("my_postponed");
  });
  it("annulée contestée : signalement chez l'équipe", () => {
    expect(endGate([{ user_id: me, answer: "cancelled", new_start_date: null, new_end_date: null }], me).kind).toBe("disputed");
  });
  it("messages d'erreur lisibles", () => {
    expect(endCheckErrorText({ message: "bad_dates" })).toMatch(/à venir/);
    expect(endCheckErrorText({ message: "x" })).toMatch(/Réessayez/);
  });
});

describe("FIN4 : branchements et migration", () => {
  it("la page d'avis pose la question avant le formulaire", () => {
    const page = read("src/pages/LeaveReview.tsx");
    expect(page).toMatch(/<SitEndCheck/);
    expect(page).toMatch(/fetchEndChecks\(sitId\)/);
  });
  it("textes sans tiret ni négation", () => {
    const c = read("src/components/review/SitEndCheck.tsx");
    expect(c).toMatch(/La garde a bien eu lieu \?/);
    expect(c).not.toMatch(/[—–]/);
    expect(c).not.toMatch(/\b(ne|n')\s?\S+\s+pas\b|\bAucun\b/);
  });
  it("migration 0232 : points chacun à sa réponse, filet de nuit compris", () => {
    const sql = read("drizzle/migrations/0232_fin4_garde_a_eu_lieu.sql");
    expect(sql).toMatch(/fin4_garde_a_eu_lieu/);
    expect(sql).toMatch(/CREATE OR REPLACE FUNCTION public\.keys_sit_completed/);
    expect(sql).toMatch(/c\.answer = 'happened'/);
    expect(sql).toMatch(/cancelled_by = NULL/);
    expect(sql).toMatch(/garde_annulee_contestee/);
    expect(sql).toMatch(/CREATE TRIGGER trg_fin4_review_garde/);
    expect(sql).not.toMatch(/GRANT (INSERT|UPDATE|DELETE).*sit_end_checks/);
  });
  it("contrat de production et chaîne PGlite déclarés", () => {
    expect(read("scripts/db/production-contracts.json")).toMatch(/0232_fin4_garde_a_eu_lieu\.sql/);
    expect(read("package.json")).toMatch(/test:sql:fin4/);
    expect(read(".github/workflows/test-guard.yml")).toMatch(/test:sql:fin4/);
  });
});
