/** Lot ADM22 (21/12/2026) : la tâche retirée au lot SUSP1 n'est plus suivie par le voyant des tâches planifiées. */
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const sql = readFileSync("drizzle/migrations/0236_adm22_cron_suspects_retire.sql", "utf8");
const contracts = JSON.parse(readFileSync("scripts/db/production-contracts.json", "utf8"));

describe("ADM22, migration 0236", () => {
  it("retire la ligne de nudge-suspicious-accounts de admin_cron_health", () => {
    expect(sql).toContain("pg_get_functiondef('public.admin_cron_health()'::regprocedure)");
    expect(sql).toContain("nudge-suspicious-accounts");
    expect(sql).toContain("EXECUTE d");
  });
  it("porte son contrat de production", () => {
    const c = contracts.contracts.find((x: { migration: string }) => x.migration === "0236_adm22_cron_suspects_retire.sql");
    expect(c?.checks.map((k: { name: string }) => k.name)).toEqual(["tache_retiree_non_suivie"]);
  });
});
