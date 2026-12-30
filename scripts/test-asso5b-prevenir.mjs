// Lot ASSO-5b : l'accord aux emails est daté par la base, retiré avec la déclaration, et rien d'existant n'est réécrit.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

const sql = readFileSync('scripts/db/a-appliquer/asso5b.sql', 'utf8');
assert.equal(sql, readFileSync('drizzle/migrations/0292_asso5b_prevenir.sql', 'utf8'), 'les deux exemplaires sont identiques');
const db = new PGlite();
await db.exec(`
  CREATE ROLE anon; CREATE ROLE authenticated;
  CREATE TABLE legal_document_versions(document text, version text, published_on date, effective_on date, requires_reaccept boolean, PRIMARY KEY (document, version));
  CREATE TABLE volunteer_availability(user_id int PRIMARY KEY, available boolean NOT NULL DEFAULT false, structure_types text[] NOT NULL DEFAULT '{}', skills text[] NOT NULL DEFAULT '{}', departments text[] NOT NULL DEFAULT '{}', frequency text, current_association text);
  INSERT INTO volunteer_availability VALUES (1, true, '{Autre}', '{Bricolage}', '{69}', 'ponctuel', 'Une association');
`);
await db.exec(sql); await db.exec(sql);
const row = async (id) => (await db.query(`SELECT *, notify_consented_at::text AS le FROM volunteer_availability WHERE user_id = ${id}`)).rows[0];
let r = await row(1);
assert.deepEqual([r.causes, r.notify_email, r.le, r.skills[0], r.current_association], [null, false, null, 'Bricolage', 'Une association'], 'réponse gardée, aucun accord');
await assert.rejects(db.exec(`UPDATE volunteer_availability SET notify_email = true WHERE user_id = 1`), /accord sans version/);
await db.exec(`UPDATE volunteer_availability SET notify_email = true, notify_text_version = 'v1', notify_consented_at = '2020-01-01' WHERE user_id = 1`);
r = await row(1);
assert.ok(r.le && !r.le.startsWith('2020'), 'date posée par la base');
const first = r.le;
await new Promise((ok) => setTimeout(ok, 20));
await db.exec(`UPDATE volunteer_availability SET departments = '{69,42}', notify_consented_at = now() WHERE user_id = 1`);
assert.equal((await row(1)).le, first, 'une autre modification garde la date');
await db.exec(`UPDATE volunteer_availability SET notify_text_version = 'v2' WHERE user_id = 1`);
assert.notEqual((await row(1)).le, first, 'un nouveau texte, une nouvelle date');
await db.exec(`UPDATE volunteer_availability SET available = false WHERE user_id = 1`);
r = await row(1);
assert.deepEqual([r.notify_email, r.le, r.notify_text_version], [false, null, null], 'plus disponible : accord retiré');
assert.equal((await db.query(`SELECT count(*)::int n FROM legal_document_versions WHERE version = '14'`)).rows[0].n, 1);
console.log('ASSO-5b : ok');
