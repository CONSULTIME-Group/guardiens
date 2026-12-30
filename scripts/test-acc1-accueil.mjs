// Test SQL du lot ACC1 (29/12/2026) : nouvel accueil, réponses privées, nombre à partir de dix, seuil à 30 %.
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
  CREATE TABLE public.feature_flags(key text PRIMARY KEY, enabled boolean NOT NULL DEFAULT false, description text, updated_at timestamptz DEFAULT now(), updated_by uuid, applies_since timestamptz, value_int int);
  CREATE TABLE public.profiles(id uuid PRIMARY KEY, first_name text, latitude double precision, longitude double precision, account_status text DEFAULT 'active', profile_completion int DEFAULT 0, helps_with text, certifications text[]);
  CREATE TABLE public.sitter_profiles(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, interests text[]);
  CREATE TABLE public.owner_profiles(user_id uuid, interests text[]);
  CREATE TABLE public.applications(id serial, sitter_id uuid);
  CREATE TABLE public.past_animals(id serial, sitter_profile_id uuid); ALTER TABLE public.past_animals ENABLE ROW LEVEL SECURITY;
  CREATE POLICY "Past animals readable for public sitter profiles" ON public.past_animals FOR SELECT USING (false);
  CREATE TABLE public.moderation_logs(user_id uuid); CREATE TABLE public.push_subscriptions(user_id uuid); CREATE TABLE public.volunteer_availability(user_id uuid);
  CREATE TABLE public.small_missions(user_id uuid, latitude numeric, longitude numeric, photos text[]);
  CREATE TABLE public.analytics_events(user_id uuid, event_type text, metadata jsonb); CREATE TABLE public.email_campaign_events(user_id uuid);
  CREATE TABLE public.member_envies(user_id uuid); CREATE TABLE public.envies_tokens(user_id uuid);
  CREATE FUNCTION public.outing_distance_km(lat1 numeric, lng1 numeric, lat2 numeric, lng2 numeric) RETURNS numeric LANGUAGE sql IMMUTABLE AS $$ SELECT 111 * sqrt((lat1 - lat2) ^ 2 + (lng1 - lng2) ^ 2) $$;
  CREATE FUNCTION public.application_completion_allowed(p_completion integer) RETURNS boolean LANGUAGE sql IMMUTABLE AS $$ SELECT coalesce(p_completion, 0) >= 40 $$;
  CREATE FUNCTION public.guard_application_min_completion() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RETURN NEW; END $$;
  CREATE TRIGGER trg_guard_application_min_completion BEFORE INSERT ON public.applications FOR EACH ROW EXECUTE FUNCTION public.guard_application_min_completion();
  INSERT INTO profiles(id, first_name, latitude, longitude, profile_completion) SELECT ('00000000-0000-0000-0000-0000000000' || lpad(n::text, 2, '0'))::uuid, 'M' || n, 45.77, 4.78, 29 FROM generate_series(1, 11) n;
  INSERT INTO profiles(id, latitude, longitude, profile_completion) VALUES ('${u(12)}', 48.85, 2.35, 30), ('${u(13)}', NULL, NULL, 30), ('${u(99)}', 45.77, 4.78, 90);
  INSERT INTO sitter_profiles(user_id, interests) SELECT id, ARRAY['Randonnée'] FROM profiles WHERE id <> '${u(11)}';
  INSERT INTO owner_profiles VALUES ('${u(11)}', ARRAY['Voile']), ('${u(2)}', ARRAY['Randonnée']);
  INSERT INTO auth.users(id, raw_user_meta_data) SELECT id, '{}' FROM profiles;
`);
const sql = readFileSync(new URL('../drizzle/migrations/0284_acc1_accueil.sql', import.meta.url), 'utf8');
assert.equal(readFileSync(new URL('./db/a-appliquer/acc1.sql', import.meta.url), 'utf8'), sql, 'les deux exemplaires sont identiques');
await db.exec(sql);
assert.equal((await db.query(`SELECT enabled FROM feature_flags WHERE key = 'arrival_v3'`)).rows[0].enabled, false, 'éteint à la création');
await db.exec(`UPDATE feature_flags SET enabled = true WHERE key = 'arrival_v3'`);
await db.exec(sql);
assert.equal((await db.query(`SELECT enabled FROM feature_flags WHERE key = 'arrival_v3'`)).rows[0].enabled, true, 'rejouer ne l\'éteint pas');
const as = async (role, q, p = [], uid = '') => { await db.exec(`SELECT set_config('fixture.uid', '${uid}', false); SET ROLE ${role}`); try { return (await db.query(q, p)).rows; } catch (e) { return e.message; } finally { await db.exec('RESET ROLE'); } };

// Les réponses : chacun les siennes.
assert.match(await as('anon', 'SELECT * FROM member_welcome'), /permission denied/);
assert.deepEqual(await as('authenticated', `INSERT INTO member_welcome(user_id, wishes) VALUES ('${u(1)}', '{garder,sortir}') RETURNING wishes`, [], u(1)), [{ wishes: ['garder', 'sortir'] }]);
assert.match(await as('authenticated', `INSERT INTO member_welcome(user_id) VALUES ('${u(2)}')`, [], u(1)), /row-level security/);
assert.deepEqual(await as('authenticated', 'SELECT user_id FROM member_welcome', [], u(2)), []);
assert.match(await as('authenticated', `UPDATE member_welcome SET wishes = '{pirate}'`, [], u(1)), /member_welcome_wishes/);
assert.match(await as('authenticated', `UPDATE member_welcome SET travel_mode = 'fusée'`, [], u(1)), /member_welcome_travel/);
assert.match(await as('authenticated', `UPDATE member_welcome SET tastes = '[]'`, [], u(1)), /member_welcome_json/);
assert.match(await as('authenticated', 'DELETE FROM member_welcome', [], u(1)), /permission denied/);

// La fiche : trois réponses, rien d'autre, et plus rien pour un compte fermé.
assert.match(await as('authenticated', `UPDATE member_welcome SET dream_place = 'lune'`, [], u(1)), /member_welcome_dream/);
await db.exec(`UPDATE member_welcome SET travel_mode = 'velo', dream_place = 'region:FR-BRE', outing_km = 30 WHERE user_id = '${u(1)}'`);
const shownOnProfile = [{ wishes: ['garder', 'sortir'], travel_mode: 'velo', dream_place: 'region:FR-BRE' }];
assert.deepEqual(await as('anon', `SELECT * FROM public_member_wishes('${u(1)}')`), shownOnProfile);
assert.deepEqual(await as('authenticated', `SELECT * FROM public_member_wishes('${u(1)}')`, [], u(2)), shownOnProfile);
await db.exec(`UPDATE profiles SET account_status = 'suspended' WHERE id = '${u(1)}'`);
assert.deepEqual(await as('anon', `SELECT * FROM public_member_wishes('${u(1)}')`), []);
await db.exec(`UPDATE profiles SET account_status = 'active' WHERE id = '${u(1)}'`);

// CONF12 : le réglage « Visibilité de mon profil » cache aussi ces réponses.
await db.exec(`CREATE TABLE notification_preferences(user_id uuid PRIMARY KEY, profile_visibility text DEFAULT 'all');
  CREATE TABLE legal_document_versions(document text, version text, published_on date, effective_on date, requires_reaccept boolean, PRIMARY KEY (document, version));
  CREATE FUNCTION public.can_view_restricted_profile(_s uuid) RETURNS boolean LANGUAGE sql AS $$ SELECT auth.uid() = '${u(3)}' $$;
  CREATE FUNCTION public.profile_visible_to_viewer(_subject uuid, _visibility text) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER AS $$
    SELECT CASE coalesce(_visibility, 'all') WHEN 'verified' THEN public.can_view_restricted_profile(_subject) WHEN 'members' THEN auth.uid() IS NOT NULL ELSE true END $$;`);
const sql12 = readFileSync(new URL('../drizzle/migrations/0285_conf12_reponses.sql', import.meta.url), 'utf8');
assert.equal(readFileSync(new URL('./db/a-appliquer/conf12.sql', import.meta.url), 'utf8'), sql12, 'les deux exemplaires sont identiques');
await db.exec(sql12); await db.exec(sql12);
// CONF13 : la version suivante s'ajoute, la 12 reste.
const sql13 = readFileSync(new URL('../drizzle/migrations/0289_conf13_page_publique.sql', import.meta.url), 'utf8');
assert.equal(readFileSync(new URL('./db/a-appliquer/conf13.sql', import.meta.url), 'utf8'), sql13, 'les deux exemplaires de conf13 sont identiques');
await db.exec(sql13); await db.exec(sql13);
const wishesSeen = async (role, uid) => (await as(role, `SELECT * FROM public_member_wishes('${u(1)}')`, [], uid)).length;
assert.deepEqual([await wishesSeen('anon', ''), await wishesSeen('authenticated', u(2))], [1, 1], 'profil ouvert');
await db.exec(`INSERT INTO notification_preferences VALUES ('${u(1)}', 'members')`);
assert.deepEqual([await wishesSeen('anon', ''), await wishesSeen('authenticated', u(2))], [0, 1], 'réservé aux membres');
await db.exec(`UPDATE notification_preferences SET profile_visibility = 'verified'`);
assert.deepEqual([await wishesSeen('anon', ''), await wishesSeen('authenticated', u(2)), await wishesSeen('authenticated', u(3)), await wishesSeen('authenticated', u(1))], [0, 0, 1, 1], 'réservé aux membres vérifiés, et toujours à soi');
await db.exec(`DELETE FROM notification_preferences`);

// Le nombre : jamais sous dix, jamais soi-même, jamais l'équipe, un membre compté une fois.
const share = async (uid, t = ['Randonnée'], km = 30) => { const r = await as('authenticated', 'SELECT members_sharing_taste($1, $2) n', [t, km], uid); return typeof r === 'string' ? r : r[0].n; };
assert.equal(await share(u(1)), null, 'neuf personnes : rien');
assert.equal(await share(u(11)), 10, 'dix personnes : le nombre');
assert.equal(await share(u(1), ['Randonnée', 'Voile']), 10);
assert.equal(await share(u(12)), null); assert.equal(await share(u(13)), null); assert.equal(await share(''), null); assert.equal(await share(u(11), []), null);
assert.match(await as('anon', `SELECT members_sharing_taste(ARRAY['Randonnée'], 30)`), /permission denied/);

// Le seuil : 29 non, 30 oui.
await assert.rejects(db.query(`INSERT INTO applications(sitter_id) VALUES ('${u(1)}')`), /PROFILE_INCOMPLETE.*30 %/);
await db.query(`INSERT INTO applications(sitter_id) VALUES ('${u(12)}')`);

// L'effacement emporte les réponses.
await db.exec(`UPDATE profiles SET account_status = 'deleted' WHERE id = '${u(1)}'; SELECT erase_account_leftovers('${u(1)}')`);
assert.equal((await db.query('SELECT count(*)::int n FROM member_welcome')).rows[0].n, 0);
// Le contrat de production tient.
const contract = JSON.parse(readFileSync(new URL('./db/production-contracts.json', import.meta.url), 'utf8')).contracts.find((c) => c.migration === '0284_acc1_accueil.sql');
const contract12 = JSON.parse(readFileSync(new URL('./db/production-contracts.json', import.meta.url), 'utf8')).contracts.find((c) => c.migration === '0285_conf12_reponses.sql');
for (const c of [...contract.checks, ...contract12.checks]) assert.equal((await db.query(c.sql)).rows[0].ok, true, c.name);
console.log('ACC1 : réponses privées, trois visibles sur la fiche, nombre à partir de dix, seuil à 30 %, effacement et contrat vérifiés.');
