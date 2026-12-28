// Test SQL du lot IDN1 (23/12/2026) : lecture réservée à l'équipe, effacement à 30 jours, compte supprimé.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
const db = new PGlite();
const u = (n) => `00000000-0000-0000-0000-0000000000${String(n).padStart(2, '0')}`;
await db.exec(`
  CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role; CREATE SCHEMA auth; CREATE SCHEMA storage;
  GRANT USAGE ON SCHEMA auth, public TO anon, authenticated, service_role;
  CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('fixture.uid', true), '')::uuid $$;
  CREATE TYPE public.app_role AS ENUM ('admin', 'user');
  CREATE TABLE public.user_roles(user_id uuid, role public.app_role);
  CREATE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER AS $$ SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role) $$;
  CREATE TABLE public.profiles(id uuid PRIMARY KEY, account_status text DEFAULT 'active', identity_verification_status text);
  CREATE TABLE public.identity_verification_logs(id uuid DEFAULT gen_random_uuid(), user_id uuid, result text, created_at timestamptz DEFAULT now());
  CREATE TABLE public.legal_document_versions(document text, version text, published_on date, effective_on date, requires_reaccept boolean, PRIMARY KEY (document, version));
  CREATE TABLE storage.objects(bucket_id text, name text, created_at timestamptz);
  CREATE FUNCTION storage.foldername(name text) RETURNS text[] LANGUAGE sql AS $$ SELECT string_to_array(name, '/') $$;
  INSERT INTO user_roles VALUES ('${u(99)}', 'admin');
  INSERT INTO profiles(id, identity_verification_status) VALUES ('${u(1)}','verified'), ('${u(2)}','verified'), ('${u(3)}','needs_review'), ('${u(4)}','verified'), ('${u(5)}','rejected'), ('${u(99)}', NULL);
  -- 1 : validé sans journal, ancien. 2 : validé hier. 3 : attend l'équipe depuis 60 jours. 4 : validé il y a 40 jours. 5 : refusé il y a 40 jours, nouvelle pièce déposée hier et validée hier.
  INSERT INTO identity_verification_logs(user_id, result, created_at) VALUES ('${u(2)}','verified', now() - interval '1 day'), ('${u(3)}','needs_review', now() - interval '60 days'),
    ('${u(4)}','verified', now() - interval '40 days'), ('${u(5)}','rejected', now() - interval '40 days'), ('${u(5)}','rejected', now() - interval '1 day');
  INSERT INTO storage.objects VALUES ('identity-documents','${u(1)}/identity-document.png', now() - interval '270 days'), ('identity-documents','${u(2)}/a.jpg', now() - interval '50 days'),
    ('identity-documents','${u(3)}/a.jpg', now() - interval '60 days'), ('identity-documents','${u(4)}/a.jpg', now() - interval '41 days'), ('identity-documents','${u(5)}/a.jpg', now() - interval '1 day'), ('avatars','${u(1)}/x.png', now() - interval '270 days');
`);
const sql = readFileSync(new URL('../drizzle/migrations/0259_idn1_pieces_identite.sql', import.meta.url), 'utf8');
assert.equal(readFileSync(new URL('./db/a-appliquer/idn1.sql', import.meta.url), 'utf8'), sql);
await db.exec(sql); await db.exec(sql);
const all = async (q, p = []) => (await db.query(q, p)).rows;
// Effacement des photos : la pièce sans journal part aussi, celles qui attendent ou viennent d'être décidées restent.
assert.deepEqual((await all(`SELECT user_id FROM list_identity_documents_to_purge(30) ORDER BY 1`)).map((r) => r.user_id), [u(1), u(4)]);
// Effacement des noms au même terme.
for (const [n, d] of [[1, 5], [2, 40], [3, 60], [4, 41], [5, 41]]) await db.query(`INSERT INTO identity_checks(user_id, declared_last, checked_at) VALUES ($1, 'Durand', now() - make_interval(days => $2))`, [u(n), d]);
assert.equal((await all('SELECT purge_identity_checks(30) n'))[0].n, 1);
assert.deepEqual((await all('SELECT user_id FROM identity_checks ORDER BY 1')).map((r) => r.user_id), [u(1), u(2), u(3), u(5)]);
// Un compte supprimé emporte ses noms.
await db.query(`UPDATE profiles SET account_status = 'deleted' WHERE id = $1`, [u(5)]);
assert.equal((await all('SELECT count(*)::int n FROM identity_checks'))[0].n, 3);
// Lecture : l'équipe seule ; aucune écriture hors service.
const as = async (role, uid, q) => { await db.exec(`SELECT set_config('fixture.uid', '${uid}', false); SET ROLE ${role}`); try { return (await db.query(q)).rows; } catch (e) { return e.message; } finally { await db.exec('RESET ROLE'); } };
assert.equal((await as('authenticated', u(99), 'SELECT * FROM identity_checks')).length, 3);
assert.deepEqual(await as('authenticated', u(1), 'SELECT * FROM identity_checks'), []);
assert.match(await as('anon', '', 'SELECT * FROM identity_checks'), /permission denied/);
assert.match(await as('authenticated', u(1), `UPDATE identity_checks SET declared_last = 'x'`), /permission denied/);
for (const fn of ['purge_identity_checks(30)', 'list_identity_documents_to_purge(30)']) assert.match(await as('authenticated', u(99), `SELECT * FROM ${fn}`), /permission denied/);
assert.equal((await all(`SELECT count(*)::int n FROM legal_document_versions WHERE document = 'privacy' AND version = '8'`))[0].n, 1);
console.log('IDN1 : ok');
