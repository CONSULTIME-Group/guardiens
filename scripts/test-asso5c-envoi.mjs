// Lot ASSO-5c : qui reçoit l'appel d'une association, un par mois, et l'arrêt par le lien de l'email.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

const sql = readFileSync('scripts/db/a-appliquer/asso5c.sql', 'utf8');
assert.equal(sql, readFileSync('drizzle/migrations/0294_asso5c_envoi.sql', 'utf8'), 'les deux exemplaires sont identiques');
const db = new PGlite();
await db.exec(`
  CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
  CREATE TABLE profiles(id uuid PRIMARY KEY, first_name text, email text, account_status text DEFAULT 'active');
  CREATE TABLE legal_document_versions(document text, version text, published_on date, effective_on date, requires_reaccept boolean, PRIMARY KEY (document, version));
  CREATE TABLE volunteer_availability(user_id uuid PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE, available boolean NOT NULL DEFAULT false, departments text[] NOT NULL DEFAULT '{}');
  CREATE TABLE animal_associations(id uuid PRIMARY KEY, status text, departement_code text, association_type text, needs_details jsonb);
  CREATE TABLE email_unsubscribe_tokens(token text, email text);
`);
await db.exec(readFileSync('scripts/db/a-appliquer/asso5b.sql', 'utf8'));
await db.exec(sql); await db.exec(sql);
const u = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const person = (n, { dep = '69', causes = "ARRAY['Les animaux']", notify = true, available = true, status = 'active' } = {}) => db.exec(`
  INSERT INTO profiles VALUES ('${u(n)}', 'P${n}', 'p${n}@exemple.fr', '${status}');
  INSERT INTO volunteer_availability(user_id, available, departments, causes, notify_email, notify_text_version) VALUES ('${u(n)}', ${available}, '{${dep}}', ${causes}, ${notify}, 'v1');`);
await person(1); await person(2, { notify: false }); await person(3, { dep: '33' }); await person(4, { causes: "ARRAY['La nature']" });
await person(5, { causes: 'NULL' }); await person(6, { causes: "'{}'" }); await person(7, { available: false }); await person(8, { status: 'deleted' }); await person(9, { dep: '42' });
await db.exec(`INSERT INTO animal_associations VALUES
  ('${u(101)}', 'published', '69', 'faune_sauvage', '[{"need":"benevoles","areas":["42"]}]'),
  ('${u(102)}', 'published', '75', 'familles_accueil', '[{"need":"familles_accueil","nationwide":true}]'),
  ('${u(103)}', 'draft', '69', 'refuge', NULL)`);
const who = async (a) => (await db.query(`SELECT first_name FROM association_call_recipients('${u(a)}')`)).rows.map((r) => r.first_name).join(' ');
assert.equal(await who(101), 'P1 P5 P6 P9', 'accord, département ou secteur, cause, compte actif');
assert.equal(await who(102), 'P1 P3 P5 P6 P9', 'partout en France');
assert.equal(await who(103), '', 'fiche masquée');
const claim = async (a, n) => (await db.query(`SELECT association_call_claim('${u(a)}', '${u(n)}') id`)).rows[0].id;
assert.ok(await claim(101, 1));
assert.equal(await claim(101, 1), null, 'deux clics, un email');
assert.equal(await claim(102, 1), null, 'une autre association attend un mois');
assert.equal(await claim(101, 2), null, 'sans accord');
assert.equal(await who(102), 'P3 P5 P6 P9');
await db.exec(`UPDATE association_calls SET created_at = now() - interval '31 days'`);
assert.equal(await who(102), 'P1 P3 P5 P6 P9', 'un mois après');
await db.exec(`INSERT INTO email_unsubscribe_tokens VALUES ('${'a'.repeat(40)}', 'P1@exemple.fr')`);
const stop = async (t) => (await db.query(`SELECT association_calls_stop_by_token('${t}') r`)).rows[0].r.ok;
assert.equal(await stop('court'), false); assert.equal(await stop('b'.repeat(40)), false); assert.equal(await stop('a'.repeat(40)), true);
const after = (await db.query(`SELECT available, notify_email, notify_consented_at FROM volunteer_availability WHERE user_id = '${u(1)}'`)).rows[0];
assert.deepEqual([after.available, after.notify_email, after.notify_consented_at], [true, false, null], 'seuls ces messages s’arrêtent');
await db.exec(`DELETE FROM volunteer_availability WHERE user_id = '${u(1)}'`);
assert.equal((await db.query('SELECT count(*)::int n FROM association_calls')).rows[0].n, 0, 'la trace part avec les réponses');
for (const [role, fn, can] of [['authenticated', 'association_call_recipients(uuid)', false], ['anon', 'association_call_claim(uuid,uuid)', false], ['service_role', 'association_call_claim(uuid,uuid)', true], ['anon', 'association_calls_stop_by_token(text)', true]])
  assert.equal((await db.query(`SELECT has_function_privilege('${role}', 'public.${fn}', 'EXECUTE') ok`)).rows[0].ok, can, `${role} ${fn}`);
console.log('ASSO-5c : ok');
