/** Lot VAC1 (08/12/2026) : autovacuum après 2 % d'ajouts sur les tables d'événements. */
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const sql = readFileSync("drizzle/migrations/0198_vac1_autovacuum_insertion.sql", "utf8");
const contracts = JSON.parse(readFileSync("scripts/db/production-contracts.json", "utf8"));
const TABLES = [
  "analytics_events", "user_journeys", "journey_step_log",
  "prerender_recache_log", "prerender_mark_decisions", "cron_run_log",
  "email_send_log", "email_deferred_queue", "indexnow_submissions",
];

describe("VAC1, migration 0198", () => {
  it("règle les deux seuils sur chaque table d'événements", () => {
    for (const t of TABLES) expect(sql).toContain(`'${t}'`);
    expect(sql).toContain("autovacuum_vacuum_insert_scale_factor = 0.02");
    expect(sql).toContain("autovacuum_analyze_scale_factor = 0.02");
  });
  it("ne touche à aucune donnée", () => {
    expect(sql).not.toMatch(/\b(DELETE|UPDATE|TRUNCATE|DROP|INSERT)\b/i);
  });
  it("porte son repère et son contrat de production", () => {
    expect(sql).toContain("vac1_autovacuum_insertion");
    const c = contracts.contracts.find((x: { migration: string }) => x.migration === "0198_vac1_autovacuum_insertion.sql");
    expect(c?.checks.map((k: { name: string }) => k.name)).toEqual(["reglage_insertion", "reglage_analyse"]);
  });
});
