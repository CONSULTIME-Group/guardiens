/** Lot SUSP1 (08/12/2026) : une candidature rapide après l'inscription n'est pas suspecte. */
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const sql = readFileSync("drizzle/migrations/0199_susp1_candidature_rapide.sql", "utf8");
const contracts = JSON.parse(readFileSync("scripts/db/production-contracts.json", "utf8"));

describe("SUSP1, migration 0199", () => {
  it("retire la tâche nudge-suspicious-accounts sans rien replanifier", () => {
    expect(sql).toContain("cron.unschedule('nudge-suspicious-accounts')");
    expect(sql).not.toContain("cron.schedule(");
  });
  it("porte son repère et son contrat de production", () => {
    expect(sql).toContain("susp1_candidature_rapide");
    const c = contracts.contracts.find((x: { migration: string }) => x.migration === "0199_susp1_candidature_rapide.sql");
    expect(c?.checks.map((k: { name: string }) => k.name)).toEqual(["tache_retiree", "aucun_signal_candidature_rapide_ouvert"]);
  });
});
