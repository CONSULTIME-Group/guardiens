// Lot CLE14 (migration 0269), sur Postgres local (PGlite) : une réponse tardive
// et un chantier publié entrent au barème, une seule fois, sans rattrapage du passé.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
const db = new PGlite();
const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const sql = read('drizzle/migrations/0269_cle14_bareme.sql');
assert.equal(sql, read('scripts/db/a-appliquer/cle14.sql'), 'les deux exemplaires sont identiques');
const m0203 = read('drizzle/migrations/0203_cle1_registre.sql');
const award = m0203.slice(m0203.indexOf('CREATE OR REPLACE FUNCTION public.keys_award('));

await db.exec(`
CREATE TABLE keys_actions(code text PRIMARY KEY, famille text, libelle text, points int, points_min int, points_max int,
  cap_count int, cap_period text, is_fact boolean, confirme_par text, active boolean, updated_at timestamptz DEFAULT now());
INSERT INTO keys_actions VALUES ('reponse_72h','proprietaire','',5,NULL,NULL,5,'group',false,'',true),
  ('candidature_reponse','gardien','',5,NULL,NULL,3,'week',false,'',true), ('entraide_publiee','entraide','',5,NULL,NULL,2,'month',false,'',true);
CREATE TABLE keys_quests(code text PRIMARY KEY, completion_actions text[]);
INSERT INTO keys_quests VALUES ('lancer', ARRAY['entraide_publiee','sortie_publiee']);
CREATE TABLE keys_ledger(id bigserial, user_id uuid, action_code text REFERENCES keys_actions(code), points int, source_table text, source_id uuid,
  group_id uuid, occurred_at timestamptz, origin text, reverses_id bigint);
CREATE UNIQUE INDEX ON keys_ledger (action_code, user_id, source_id) WHERE reverses_id IS NULL;
CREATE FUNCTION keys_is_excluded(p uuid) RETURNS boolean LANGUAGE sql AS $$ SELECT false $$;
CREATE TABLE errors(m text);
CREATE FUNCTION keys_log_error(a text, b text, c text, d jsonb DEFAULT '{}', e text DEFAULT 'error') RETURNS void LANGUAGE sql AS $$ INSERT INTO errors VALUES (c) $$;
CREATE FUNCTION keys_mission_completed(a uuid, b uuid, c timestamptz, d text) RETURNS integer LANGUAGE sql AS $$ SELECT 0 $$;
CREATE TABLE sits(id uuid PRIMARY KEY, user_id uuid);
CREATE TABLE small_missions(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, category text, status text DEFAULT 'open', created_at timestamptz DEFAULT now());
SET check_function_bodies = off;
`);
await db.exec(award.slice(0, award.indexOf('$function$;', award.indexOf('AS $function$')) + '$function$;'.length));
await db.exec(sql);
await db.exec(sql);
await db.exec('CREATE TRIGGER t AFTER INSERT ON small_missions FOR EACH ROW EXECUTE FUNCTION keys_on_mission();');

const owner = '22222222-2222-2222-2222-222222222222', sitter = '11111111-1111-1111-1111-111111111111', sit = '55555555-5555-5555-5555-555555555555';
await db.query('INSERT INTO sits VALUES ($1,$2)', [sit, owner]);
const app = (n) => `44444444-0000-0000-0000-00000000000${n}`;
const answer = (n, hours) => db.query(`SELECT keys_application_answered($1,$2,$3, now() - make_interval(hours => $4), now(), 'live')`, [app(n), sit, sitter, hours]);
const lines = async (id) => (await db.query('SELECT action_code c, points p FROM keys_ledger WHERE source_id=$1 AND user_id=$2 ORDER BY id', [id, owner])).rows.map((r) => `${r.c}:${r.p}`);

await answer(1, 10); assert.deepEqual(await lines(app(1)), ['reponse_72h:5']);
await answer(2, 200); assert.deepEqual(await lines(app(2)), ['reponse_tardive:2']);
await answer(1, 200); await answer(2, 10);
assert.deepEqual(await lines(app(1)), ['reponse_72h:5']); assert.deepEqual(await lines(app(2)), ['reponse_tardive:2']);
for (const n of [3, 4, 5, 6, 7]) await answer(n, 100);
assert.equal((await db.query(`SELECT count(*)::int n FROM keys_ledger WHERE action_code='reponse_tardive'`)).rows[0].n, 5);

const add = async (cat) => lines((await db.query('INSERT INTO small_missions(user_id,category) VALUES ($1,$2) RETURNING id', [owner, cat])).rows[0].id);
assert.deepEqual(await add('projet'), ['chantier_publie:10']);
assert.deepEqual(await add('garden'), ['entraide_publiee:5']);
assert.deepEqual((await db.query(`SELECT completion_actions a FROM keys_quests`)).rows[0].a, ['entraide_publiee', 'sortie_publiee', 'chantier_publie']);
assert.equal((await db.query('SELECT count(*)::int n FROM errors')).rows[0].n, 0);
console.log('CLE14 : réponse tardive +2, chantier +10, une seule fois, plafonds tenus, migration rejouable.');
