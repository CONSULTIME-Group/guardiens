// Test SQL du lot CRON3 (31/12/2026) : « Dégradé » dit un problème présent.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
const sql = readFileSync('scripts/db/a-appliquer/cron3.sql', 'utf8');
assert.equal(sql, readFileSync('drizzle/migrations/0312_cron3_degrade_juste.sql', 'utf8'), 'les deux exemplaires sont identiques');

const db = new PGlite();
await db.exec(`CREATE SCHEMA auth; CREATE SCHEMA cron; CREATE TYPE public.app_role AS ENUM ('admin');
  CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql AS $$ SELECT NULL::uuid $$;
  CREATE FUNCTION auth.jwt() RETURNS jsonb LANGUAGE sql AS $$ SELECT '{"role":"service_role"}'::jsonb $$;
  CREATE FUNCTION public.has_role(uuid, public.app_role) RETURNS boolean LANGUAGE sql AS $$ SELECT false $$;
  CREATE TABLE cron.job(command text, active boolean);
  CREATE TABLE public.push_delivery_jobs(status text, available_at timestamptz, expires_at timestamptz);
  CREATE TABLE public.cron_run_log(edge_name text, started_at timestamptz, finished_at timestamptz, status text, error_message text);`);
// Corps en production le 31/12/2026, aussi utilisé pour le retour arrière.
await db.exec(readFileSync('scripts/db/retour/cron3.sql', 'utf8'));
const def = async () => (await db.query(`SELECT pg_get_functiondef('public.admin_cron_health()'::regprocedure) d`)).rows[0].d;
const before = await def();
if (process.argv.includes('--md5')) console.log((await db.query('SELECT md5($1) m', [before])).rows[0].m);

const H = 1, D = 24;
const REFUS = 'auth refusee, token non reconnu (HTTP 401)';
const state = async (edge, runs) => {
  await db.exec('TRUNCATE public.cron_run_log');
  for (const [hours, status, error = null] of runs) {
    await db.query(`INSERT INTO public.cron_run_log SELECT $1, t, t, $3, $4 FROM (SELECT now() - $2::float8 * interval '1 hour' AS t) x`, [edge, hours, status, error]);
  }
  return (await db.query('SELECT public.admin_cron_health() r')).rows[0].r.find((r) => r.edge_name === edge);
};
// Le cas du 31/12 : un appel refusé le 26/12, passages planifiés réussis.
const galerie = [[6.5 * D, 'success'], [5 * D, 'failed', REFUS]];
assert.equal((await state('nudge-sitter-gallery-photo', galerie)).state, 'degraded', "l'ancienne règle affichait Dégradé");

await db.exec(sql);
const after = await def();
await db.exec(sql);
assert.equal(await def(), after, 'rejouable');

let r = await state('nudge-sitter-gallery-photo', galerie);
assert.deepEqual([r.state, r.last_status, r.last_error, r.failed_7d, r.runs_7d, r.refused_7d], ['ok', 'success', null, 0, 1, 1], 'appel refusé : compté à part');
r = await state('send-nearby-daily-digest', [[11 * H, 'success'], [5 * D, 'failed', 'panne']]);
assert.deepEqual([r.state, r.failed_7d], ['ok', 1], 'échec rattrapé : sain, compteur gardé');
r = await state('send-nearby-daily-digest', [[1 * H, 'failed', 'panne'], [1 * D, 'success']]);
assert.equal(r.state, 'degraded', 'dernier passage en échec');
r = await state('evaluate-journeys', [[0.2, 'success'], [2, 'failed', 'panne'], [5, 'failed', 'panne']]);
assert.equal(r.state, 'degraded', 'deux échecs en 24 heures');
r = await state('evaluate-journeys', [[0.2, 'success'], [30, 'failed', 'panne'], [31, 'failed', 'panne']]);
assert.equal(r.state, 'ok', 'incident terminé depuis plus de 24 heures');
// Clé cassée : les passages planifiés sont eux-mêmes refusés.
r = await state('nudge-missing-photo', [[9 * D, 'success'], [2 * D, 'failed', REFUS]]);
assert.equal(r.state, 'degraded', 'passage hebdomadaire manqué, appels refusés');
r = await state('evaluate-journeys', [[3, 'success'], [0.5, 'failed', REFUS], [1.5, 'failed', REFUS]]);
assert.equal(r.state, 'critical', 'un appel refusé ne masque plus un arrêt');
r = await state('dispatch-web-push', [[30, 'success'], [2, 'failed', 'push_claim_jobs failed']]);
assert.equal(r.state, 'degraded', 'notifications : dernier passage en échec');
r = await state('evaluate-journeys', [[0.2, 'partial']]);
assert.equal(r.state, 'ok', 'un passage partiel reste vert (CRON1)');

await db.exec(readFileSync('scripts/db/retour/cron3.sql', 'utf8'));
assert.equal(await def(), before, 'retour arrière exact');
await db.close();
console.log('CRON3 : 13 contrôles passés');
