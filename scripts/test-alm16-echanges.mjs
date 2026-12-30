// Lot ALM16 : un membre relit et efface ses échanges avec Alma, jamais ceux d'un autre ; purge à 12 mois.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');

const sql = readFileSync('scripts/db/a-appliquer/alm16.sql', 'utf8');
assert.equal(sql, readFileSync('drizzle/migrations/0298_alm16_page_alma.sql', 'utf8'), 'les deux exemplaires sont identiques');
const db = new PGlite();
await db.exec(`
  CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role; CREATE SCHEMA cron; CREATE SCHEMA auth;
  CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('fixture.uid', true), '')::uuid $$;
  CREATE TABLE cron.job(jobname text, schedule text, command text);
  CREATE FUNCTION cron.schedule(a text, b text, c text) RETURNS bigint LANGUAGE sql AS $$ INSERT INTO cron.job VALUES (a,b,c); SELECT 1::bigint $$;
  CREATE FUNCTION cron.unschedule(a text) RETURNS boolean LANGUAGE sql AS $$ DELETE FROM cron.job WHERE jobname=a; SELECT true $$;
  CREATE TABLE legal_document_versions(document text, version text, published_on date, effective_on date, requires_reaccept boolean, PRIMARY KEY(document,version));
  CREATE TABLE alma_conversations(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, question text, answer text, register text, refusal_reason text, classification jsonb, proposed_action jsonb, chips jsonb, page_path text, created_at timestamptz NOT NULL DEFAULT now());
  CREATE TABLE alma_feedback(conversation_id uuid REFERENCES alma_conversations(id) ON DELETE CASCADE, value text);
  CREATE TABLE alma_answer_reviews(conversation_id uuid REFERENCES alma_conversations(id) ON DELETE CASCADE, note text);
`);
const U = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const add = async (u, q, ago = '1 day', more = {}) => (await db.query(
  `INSERT INTO alma_conversations(user_id, question, answer, refusal_reason, classification, page_path, created_at) VALUES ($1,$2,'réponse',$3,$4::jsonb,'/profile',now()-$5::interval) RETURNING id`,
  [u, q, more.refusal ?? null, JSON.stringify(more.classification ?? {}), ago])).rows[0].id;
const as = (u) => db.query(`SELECT set_config('fixture.uid', $1, false)`, [u ?? '']);
await db.exec(sql); await db.exec(sql);
assert.equal((await db.query('SELECT count(*)::int n FROM cron.job')).rows[0].n, 1, 'une seule tâche');

const a = await add(U(1), 'Mes dates ?', '2 days'); const b = await add(U(1), 'Une photo ?');
await add(U(1), 'on me frappe', '1 hour', { refusal: 'safety_template', classification: { safety: 'violence' } });
await add(U(1), 'autre danger', '1 hour', { classification: { safety: 'detresse' } });
const other = await add(U(2), 'À Paul');
await db.query(`INSERT INTO alma_feedback VALUES ($1,'useful'),($2,'useful')`, [a, other]);
await db.query(`INSERT INTO alma_answer_reviews VALUES ($1,'Claire demande ses dates')`, [a]);

await as(U(1));
const mine = async () => (await db.query('SELECT question FROM my_alma_exchanges()')).rows.map((r) => r.question);
assert.deepEqual(await mine(), ['Une photo ?', 'Mes dates ?'], 'les siens, le plus récent d’abord, sans les échanges de danger');
assert.equal((await db.query('SELECT erase_my_alma_exchanges($1) n', [[a, other]])).rows[0].n, 1, 'seul le sien part');
assert.deepEqual(await mine(), ['Une photo ?']);
assert.equal((await db.query('SELECT question FROM alma_conversations WHERE id=$1', [other])).rows[0].question, 'À Paul');
assert.equal((await db.query('SELECT count(*)::int n FROM alma_feedback')).rows[0].n, 1);
assert.equal((await db.query('SELECT count(*)::int n FROM alma_answer_reviews')).rows[0].n, 0);
assert.equal((await db.query('SELECT erase_my_alma_exchanges() n')).rows[0].n, 3, 'tout effacer prend aussi les échanges de danger');
const left = (await db.query('SELECT * FROM alma_conversations WHERE user_id=$1', [U(1)])).rows;
assert.equal(left.length, 4, 'les lignes vides gardent le compte du jour');
assert.ok(left.every((r) => r.question === null && r.answer === null && r.page_path === null && r.classification.safety === undefined));

await as(null);
await assert.rejects(db.query('SELECT erase_my_alma_exchanges()'), /Connexion requise/);
assert.deepEqual(await mine(), [], 'sans compte, rien');
for (const f of ['my_alma_exchanges(integer)', 'erase_my_alma_exchanges(uuid[])', 'purge_alma_conversations(interval)'])
  assert.equal((await db.query(`SELECT has_function_privilege('anon','${f}','EXECUTE') a`)).rows[0].a, false, f);
assert.equal((await db.query(`SELECT has_function_privilege('authenticated','purge_alma_conversations(interval)','EXECUTE') a`)).rows[0].a, false);

await add(U(3), 'vieille', '400 days'); await add(U(3), 'onze mois', '330 days');
assert.equal((await db.query(`SELECT purge_alma_conversations(interval '1 day') n`)).rows[0].n, 1, 'jamais moins de 12 mois');
console.log('alm16 : ok');
