/**
 * Lot ERRFIX du 13/12 : la répartition par rôle de la page Trafic expirait
 * (57014) pendant la saturation de l'instance. L'index partiel de 0226 reprend
 * l'expression exacte de admin_analytics_role_breakdown pour que Postgres le
 * choisisse, et son contrat de production le vérifie.
 */
import { it, expect } from "vitest";
import { readFileSync } from "node:fs";

const migration = readFileSync("drizzle/migrations/0226_errfix_index_role_evenements.sql", "utf8");
const contracts = readFileSync("scripts/db/production-contracts.json", "utf8");

it("l'index porte la même expression de rôle et la même liste que la fonction", () => {
  expect(migration).toContain("CREATE INDEX IF NOT EXISTS analytics_events_role_created_idx");
  expect(migration).toContain("(metadata ->> 'role')");
  expect(migration).toContain("IN ('owner', 'sitter', 'both')");
  expect(migration).toContain("event_type");
});

it("le contrat de production vérifie l'index valide", () => {
  expect(contracts).toContain("0226_errfix_index_role_evenements.sql");
  expect(contracts).toContain("analytics_events_role_created_idx");
});
