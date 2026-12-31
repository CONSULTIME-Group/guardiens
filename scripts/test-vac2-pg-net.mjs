// Test SQL du lot VAC2 (31/12/2026) : nettoyage horaire de net._http_response.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
const sql = readFileSync('scripts/db/a-appliquer/vac2.sql', 'utf8');
assert.equal(sql, readFileSync('drizzle/migrations/0305_vac2_nettoyage_reponses_pg_net.sql', 'utf8'), 'les deux exemplaires sont identiques');

const db = new PGlite();
await db.exec(`CREATE SCHEMA cron; CREATE TABLE cron.job(jobname text, schedule text, command text, active boolean DEFAULT true);
  CREATE FUNCTION cron.schedule(n text, s text, c text) RETURNS void LANGUAGE sql AS $$ INSERT INTO cron.job VALUES (n, s, c) $$;
  CREATE FUNCTION cron.unschedule(n text) RETURNS void LANGUAGE sql AS $$ DELETE FROM cron.job WHERE jobname = n $$;
  CREATE SCHEMA net; CREATE UNLOGGED TABLE net._http_response(id bigint, headers text, created timestamptz);`);
await db.exec(sql); await db.exec(sql);
const { rows } = await db.query('SELECT * FROM cron.job');
assert.equal(rows.length, 1, 'une seule tâche après deux passages');
assert.ok(!/full/i.test(rows[0].command), 'jamais de VACUUM FULL');
assert.ok(Number(rows[0].schedule.split(' ')[0]) % 5 !== 0, 'hors des minutes chargées');

// 60 heures d'appels : la commande planifiée suffit à contenir la table.
const run = async (vacuum) => {
  await db.exec('TRUNCATE net._http_response');
  for (let h = 0; h < 60; h++) {
    await db.exec(`INSERT INTO net._http_response SELECT i, repeat(md5(i::text), 35), timestamptz '2026-01-01' + ${h} * interval '1 hour' FROM generate_series(1, 250) i;
      DELETE FROM net._http_response WHERE created < timestamptz '2026-01-01' + ${h - 5} * interval '1 hour'`);
    if (vacuum) await db.exec(rows[0].command);
  }
  return Number((await db.query(`SELECT pg_table_size('net._http_response') s`)).rows[0].s);
};
const without = await run(false), withVacuum = await run(true);
assert.ok(withVacuum < without / 4, `${withVacuum} contre ${without}`);
console.log('VAC2 : ok', { without, withVacuum });
