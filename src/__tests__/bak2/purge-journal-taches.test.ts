/**
 * Lot BAK2 (13/12/2026) : purge quotidienne de cron_run_log au-delà de
 * 90 jours, la dernière ligne de chaque tâche toujours gardée.
 */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const sql = readFileSync("drizzle/migrations/0228_bak2_purge_journal_taches.sql", "utf8");

describe("BAK2, purge du journal des tâches", () => {
  it("garde la dernière ligne de chaque tâche", () => {
    expect(sql).toMatch(/r\.edge_name = l\.edge_name AND r\.started_at > l\.started_at/);
  });

  it("rétention de 90 jours, fonction fermée au site", () => {
    expect(sql).toContain("purge_cron_run_log(20000, interval ''90 days'')");
    expect(sql).toMatch(/REVOKE ALL ON FUNCTION public\.purge_cron_run_log\(integer, interval\) FROM anon, authenticated;/);
  });

  it("tâche de nuit lancée par run_logged_cron", () => {
    expect(sql).toContain("'purge-cron-run-log-daily',\n    '37 3 * * *'");
    expect(sql).toContain("public.run_logged_cron('purge-cron-run-log-daily'");
  });
});
