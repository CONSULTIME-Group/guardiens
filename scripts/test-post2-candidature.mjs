// Test SQL du lot POST2 (31/12/2026) : interrupteur candidature_ecrite, créé éteint et rejouable.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
const sql = readFileSync('scripts/db/a-appliquer/post2.sql', 'utf8');
assert.equal(sql, readFileSync('drizzle/migrations/0306_post2_candidature.sql', 'utf8'), 'les deux exemplaires sont identiques');

const db = new PGlite();
await db.exec('CREATE TABLE public.feature_flags(key text PRIMARY KEY, enabled boolean NOT NULL DEFAULT false, description text)');
const flag = async () => (await db.query(`SELECT enabled FROM public.feature_flags WHERE key = 'candidature_ecrite'`)).rows;
await db.exec(sql);
assert.deepEqual(await flag(), [{ enabled: false }], 'créé éteint');
await db.exec(`UPDATE public.feature_flags SET enabled = true WHERE key = 'candidature_ecrite'`);
await db.exec(sql);
assert.deepEqual(await flag(), [{ enabled: true }], 'un second passage ne touche pas au réglage');
console.log('POST2 : ok');
