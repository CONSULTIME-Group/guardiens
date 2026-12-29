// Test SQL du lot ENV1 (29/12/2026) : réponses à la lettre du troisième jour, sans connexion.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
const db = new PGlite();
const u = (n) => `00000000-0000-0000-0000-0000000000${String(n).padStart(2, '0')}`;
await db.exec(`
  CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role; CREATE SCHEMA auth;
  GRANT USAGE ON SCHEMA auth, public TO anon, authenticated, service_role;
  CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('fixture.uid', true), '')::uuid $$;
  CREATE TYPE public.app_role AS ENUM ('admin', 'user');
  CREATE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT _user_id = '${u(99)}' $$;
  CREATE TABLE auth.users(id uuid PRIMARY KEY, raw_user_meta_data jsonb, raw_app_meta_data jsonb, encrypted_password text, phone text);
  CREATE TABLE auth.identities(user_id uuid, provider text, identity_data jsonb);
  CREATE TABLE public.profiles(id uuid PRIMARY KEY, first_name text, city text, latitude double precision, longitude double precision, account_status text DEFAULT 'active', helps_with text, certifications text[]);
  CREATE TABLE public.moderation_logs(user_id uuid); CREATE TABLE public.push_subscriptions(user_id uuid); CREATE TABLE public.volunteer_availability(user_id uuid);
  CREATE TABLE public.small_missions(user_id uuid, latitude numeric, longitude numeric, photos text[]);
  CREATE TABLE public.analytics_events(user_id uuid, event_type text, metadata jsonb); CREATE TABLE public.email_campaign_events(user_id uuid);
  CREATE TABLE public.outings(id serial, status text DEFAULT 'open', hidden_at timestamptz, starts_at timestamptz, place_kind text DEFAULT 'public', latitude numeric, longitude numeric);
  CREATE TABLE public.outing_alert_preferences(user_id uuid PRIMARY KEY, enabled boolean);
  CREATE FUNCTION public.outing_distance_km(lat1 numeric, lng1 numeric, lat2 numeric, lng2 numeric) RETURNS numeric LANGUAGE sql IMMUTABLE AS $$ SELECT 111 * sqrt((lat1 - lat2) ^ 2 + (lng1 - lng2) ^ 2) $$;
  CREATE TABLE public.email_send_log(template_name text, recipient_email text, status text, created_at timestamptz DEFAULT now());
  CREATE TABLE public.nurturing_sequences(id uuid PRIMARY KEY, key text);
  CREATE TABLE public.nurturing_steps(sequence_id uuid, step_order int, delay_hours int, template_name text, exit_condition jsonb);
  INSERT INTO nurturing_sequences VALUES ('${u(50)}', 'onboarding-owner'), ('${u(51)}', 'onboarding-sitter');
  INSERT INTO nurturing_steps VALUES ('${u(50)}', 1, 24, 'onboarding-j1', '{"type":"has_published_sit"}'), ('${u(50)}', 2, 72, 'owner-no-sit-j3', '{"type":"has_published_sit"}'),
    ('${u(50)}', 3, 504, 'owner-no-sit-j21', '{"type":"has_published_sit"}'), ('${u(51)}', 2, 72, 'relance-profil-incomplet', '{}');
  INSERT INTO profiles(id, first_name, city, latitude, longitude) VALUES ('${u(1)}', 'Camille', 'Toulouse', 43.60, 1.44), ('${u(2)}', 'Ana', NULL, NULL, NULL), ('${u(99)}', 'Equipe', 'Lyon', 45.7, 4.8);
  INSERT INTO auth.users(id, raw_user_meta_data) SELECT id, '{}' FROM profiles;
`);
const sql = readFileSync(new URL('../drizzle/migrations/0280_env1_envies.sql', import.meta.url), 'utf8');
assert.equal(readFileSync(new URL('./db/a-appliquer/env1.sql', import.meta.url), 'utf8'), sql, 'les deux exemplaires sont identiques');
await db.exec(sql); await db.exec(sql);
const as = async (role, q, p = [], uid = '') => { await db.exec(`SELECT set_config('fixture.uid', '${uid}', false); SET ROLE ${role}`); try { return (await db.query(q, p)).rows; } catch (e) { return e.message; } finally { await db.exec('RESET ROLE'); } };
const say = async (t, envies = null, word = null) => (await as('anon', 'SELECT mes_envies($1, $2, $3) r', [t, envies, word]))[0].r;
const count = async (t) => (await db.query(`SELECT count(*)::int n FROM ${t}`)).rows[0].n;

// Le jeton : réservé au service, gardé sous forme d'empreinte.
assert.match(await as('anon', `SELECT envies_token('${u(1)}')`), /permission denied/);
assert.match(await as('authenticated', `SELECT envies_token('${u(1)}')`), /permission denied/);
const t1 = (await as('service_role', `SELECT envies_token('${u(1)}') t`))[0].t;
assert.match(t1, /^[0-9a-f]{64}$/);
assert.equal((await db.query('SELECT count(*)::int n FROM envies_tokens WHERE token_hash = $1', [t1])).rows[0].n, 0);

// Ouvrir la page n'enregistre rien.
assert.deepEqual(await say(t1), { state: 'open', first_name: 'Camille', city: 'Toulouse', envies: [], word: null, outing_near: false, outing_alert: true });
assert.equal(await count('member_envies'), 0);
// Envoyer enregistre, et l'on peut changer d'avis : une seule ligne par membre.
let r = await say(t1, ['sortie', 'garde', 'sortie', 'pirate'], '  Une belote le jeudi  ');
assert.deepEqual([r.state, r.envies, r.word], ['saved', ['garde', 'sortie'], 'Une belote le jeudi']);
r = await say(t1, ['coup'], '');
assert.deepEqual([r.envies, r.word, await count('member_envies')], [['coup'], null, 1]);
for (const none of [[], ['pirate']]) assert.equal((await say(t1, none)).state, 'empty');
assert.deepEqual((await say(t1)).envies, ['coup']);
assert.equal((await say(t1, ['coup'], 'x'.repeat(900))).word.length, 300);
for (const bad of ['', 'x', 'f'.repeat(64)]) assert.equal((await say(bad, ['coup'])).state, 'invalid');

// Une sortie proche change la suite ; l'alerte coupée se dit.
await db.exec(`INSERT INTO outings(starts_at, latitude, longitude) VALUES (now() - interval '1 day', 43.6, 1.44), (now() + interval '3 days', 48.8, 2.3); INSERT INTO outing_alert_preferences VALUES ('${u(1)}', false)`);
assert.deepEqual([(await say(t1)).outing_near, (await say(t1)).outing_alert], [false, false]);
await db.exec(`INSERT INTO outings(starts_at, latitude, longitude) VALUES (now() + interval '3 days', 43.65, 1.44)`);
assert.equal((await say(t1)).outing_near, true);

// Membre sans commune, jeton périmé, compte suspendu.
const t2 = (await as('service_role', `SELECT envies_token('${u(2)}') t`))[0].t;
assert.equal((await say(t2, ['projet'], 'Un potager partagé')).outing_near, false);
await db.exec(`UPDATE envies_tokens SET created_at = now() - interval '61 days' WHERE user_id = '${u(2)}'`);
assert.equal((await say(t2)).state, 'invalid');
await db.exec(`UPDATE profiles SET account_status = 'suspended' WHERE id = '${u(1)}'`);
assert.equal((await say(t1)).state, 'invalid');
await db.exec(`UPDATE profiles SET account_status = 'active' WHERE id = '${u(1)}'`);

// Lecture : l'équipe seule, aucune écriture depuis le navigateur.
assert.match(await as('anon', 'SELECT * FROM member_envies'), /permission denied/);
assert.equal((await as('authenticated', 'SELECT * FROM member_envies', [], u(1))).length, 0);
assert.equal((await as('authenticated', 'SELECT * FROM member_envies', [], u(99))).length, 2);
assert.match(await as('authenticated', `INSERT INTO member_envies(user_id, envies) VALUES ('${u(1)}', '{coup}')`, [], u(1)), /permission denied/);
assert.match(await as('anon', 'SELECT admin_member_envies(30)'), /permission denied/);
assert.match(await as('authenticated', 'SELECT admin_member_envies(30)', [], u(1)), /ADMIN_ONLY/);
await db.exec(`INSERT INTO member_envies(user_id, envies) VALUES ('${u(99)}', '{garde}');
  INSERT INTO email_send_log(template_name, recipient_email, status) VALUES ('owner-envies-j3', 'a@x.fr', 'sent'), ('owner-envies-j3', 'A@x.fr', 'sent'), ('owner-envies-j3', 'b@x.fr', 'deferred')`);
const board = (await as('authenticated', 'SELECT admin_member_envies(30) r', [], u(99)))[0].r;
assert.equal(board.sent, 1);
assert.deepEqual(board.rows.map((x) => x.first_name).sort(), ['Ana', 'Camille'], 'comptes de l’équipe exclus');
assert.equal(board.outings.length, 2);
assert.equal(JSON.stringify(board).includes('@'), false, 'aucune adresse email');

// Séquence : J+1, J+3 lettre, J+7 gardiens à proximité. L'autre séquence ne bouge pas.
const steps = (await db.query(`SELECT step_order || ':' || delay_hours || ':' || template_name || ':' || (exit_condition->>'type') s FROM nurturing_steps WHERE sequence_id = '${u(50)}' ORDER BY step_order`)).rows.map((x) => x.s);
assert.deepEqual(steps, ['1:24:onboarding-j1:has_published_sit', '2:72:owner-envies-j3:has_published_sit', '3:168:owner-no-sit-j3:has_published_sit']);
assert.equal((await db.query(`SELECT template_name t FROM nurturing_steps WHERE sequence_id = '${u(51)}'`)).rows[0].t, 'relance-profil-incomplet');

// Effacement d'un compte : la réponse et ses liens partent, celle des autres reste.
await db.exec(`UPDATE profiles SET account_status = 'deleted' WHERE id = '${u(1)}'; SELECT erase_account_leftovers('${u(1)}')`);
assert.equal((await db.query(`SELECT (SELECT count(*) FROM member_envies WHERE user_id = '${u(1)}')::int + (SELECT count(*) FROM envies_tokens WHERE user_id = '${u(1)}')::int n`)).rows[0].n, 0);
assert.equal((await db.query(`SELECT count(*)::int n FROM member_envies WHERE user_id = '${u(2)}'`)).rows[0].n, 1);
console.log('ENV1 : lettre du troisième jour, tout est juste');
