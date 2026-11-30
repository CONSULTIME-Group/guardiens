/**
 * Lot ENT-MSG1 : la migration 0195 jouée sur un Postgres local (PGlite) par
 * scripts/test-entmsg1-conversation.mjs. Recette : « Je peux » ouvre le fil
 * avec le message de la personne, une seule alerte, le choix sans message au
 * nom de l'auteur, la réactivation, le rattrapage.
 */
import { it, expect } from "vitest";
import { spawnSync } from "node:child_process";

it("conversation dès « Je peux » : migration 0195 vérifiée sur Postgres local", () => {
  const run = spawnSync(process.execPath, ["scripts/test-entmsg1-conversation.mjs"], {
    encoding: "utf8",
    timeout: 120_000,
  });
  const output = `${run.stdout ?? ""}\n${run.stderr ?? ""}`;
  expect(output).toContain("9 contrôles verts");
  expect(run.status, output).toBe(0);
}, 130_000);
