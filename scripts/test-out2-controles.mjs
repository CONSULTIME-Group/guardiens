// Test SQL du lot OUT2 (23/12/2026) : contrôles des membres, signalements ouverts, sortie masquée, compétences remplacées.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
const db = new PGlite();
const u = (n) => `00000000-0000-0000-0000-0000000000${String(n).padStart(2, '0')}`;
await db.exec(`
  CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role; CREATE SCHEMA auth;
  CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('fixture.uid', true), '')::uuid $$;
  CREATE TYPE public.app_role AS ENUM ('admin', 'user');
  CREATE TABLE public.user_roles(user_id uuid, role public.app_role);
  CREATE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role) $$;
  CREATE TABLE public.profiles(id uuid PRIMARY KEY, first_name text, bio text, city text, account_status text DEFAULT 'active', suspended_at timestamptz, suspended_until timestamptz, suspension_reason text, identity_verification_status text);
  CREATE TABLE public.identity_verification_logs(id uuid DEFAULT gen_random_uuid(), user_id uuid, result text, created_at timestamptz DEFAULT now());
  CREATE TABLE public.reports(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), reporter_id uuid, target_type text, target_id uuid, reason text, details text, status text DEFAULT 'new', admin_notes text, created_at timestamptz DEFAULT now(), resolved_at timestamptz);
  CREATE TABLE public.outings(id uuid PRIMARY KEY, organizer_id uuid, title text, description text, city text, slug text, starts_at timestamptz, status text DEFAULT 'open', hidden_at timestamptz);
  CREATE TABLE public.outing_attendees(outing_id uuid, user_id uuid, status text);
  CREATE TABLE public.notifications(user_id uuid, type text, title text, body text, link text);
  CREATE TABLE public.mails(kind text, recipient uuid);
  CREATE FUNCTION public.outing_email_enqueue(p_kind text, p_outing uuid, p_recipient uuid, p_actor_name text DEFAULT NULL, p_stamp text DEFAULT '') RETURNS integer LANGUAGE sql AS $$ INSERT INTO public.mails VALUES (p_kind, p_recipient); SELECT 1 $$;
  CREATE TABLE public.sits(id uuid, user_id uuid, title text, specific_expectations text, owner_message text, daily_routine text, city text, start_date date, moderation_hidden_at timestamptz);
  CREATE TABLE public.small_missions(id uuid, user_id uuid, title text, description text, city text, date_needed date, moderation_hidden_at timestamptz);
  CREATE TABLE public.mission_questions(id uuid, asker_id uuid, body text, hidden_at timestamptz, created_at timestamptz);
  CREATE TABLE public.reviews(id uuid, reviewer_id uuid, comment text, cancellation_reason text, published boolean, overall_rating int, created_at timestamptz);
  CREATE TABLE public.messages(id uuid, sender_id uuid, content text, conversation_id uuid, moderation_hidden_at timestamptz, created_at timestamptz);
  CREATE TABLE public.review_disputes(status text);
  CREATE TABLE public.external_experiences(user_id uuid, verification_status text);
  CREATE TABLE public.account_deletion_requests(status text, source text, processed_at timestamptz);
  CREATE TABLE public.sitter_profiles(user_id uuid, competences text[]); CREATE TABLE public.owner_profiles(user_id uuid, competences text[]);
  CREATE TABLE public.competences_validees(label text, usage_count int DEFAULT 0);
  CREATE TABLE public.admin_action_logs(admin_id uuid, action text, target_type text, target_id uuid, metadata jsonb);
  CREATE FUNCTION public.admin_human_queues() RETURNS jsonb LANGUAGE sql AS $$ SELECT '[{"key":"reports","count":2},{"key":"skills","count":2},{"key":"errorsOld","count":9}]'::jsonb $$;
  INSERT INTO user_roles VALUES ('${u(99)}', 'admin');
  INSERT INTO profiles(id, first_name, identity_verification_status) VALUES ('${u(1)}','Claire','verified'), ('${u(2)}','Paul',NULL), ('${u(3)}','Zoé','rejected');
  INSERT INTO profiles(id, first_name, suspended_at) VALUES ('${u(4)}','Arnaque', now()), ('${u(5)}','Autre', now());
  INSERT INTO identity_verification_logs(user_id, result) VALUES ('${u(1)}','verified');
  INSERT INTO outings VALUES ('${u(20)}','${u(2)}','Marche au lac','25 euros','Annecy','marche', now() + interval '9 days','open',NULL), ('${u(21)}','${u(2)}','Passée','','Annecy','passee', now() - interval '9 days','open',NULL);
  INSERT INTO outing_attendees VALUES ('${u(20)}','${u(1)}','going'), ('${u(20)}','${u(3)}','left'), ('${u(21)}','${u(1)}','going');
  INSERT INTO reports(id, reporter_id, target_type, target_id, reason, status) VALUES ('a4f3558b-2c31-4910-8256-0e76a5806e6b','${u(1)}','user','${u(4)}','Arnaque','resolved');
  INSERT INTO reports(reporter_id, target_type, target_id, reason, created_at) VALUES ('${u(1)}','outing','${u(20)}','commercial', now()), ('${u(1)}','sit','${u(77)}','scam', now() - interval '1 day'), ('${u(3)}','user','${u(2)}','fake', now() + interval '1 minute');
  INSERT INTO sitter_profiles VALUES ('${u(1)}', ARRAY['Tonte','Repas']), ('${u(3)}', ARRAY['Repas','Jeux']); INSERT INTO owner_profiles VALUES ('${u(1)}', ARRAY['Repas']);
  INSERT INTO competences_validees VALUES ('Tonte', 4), ('Repas chiens', 0);
  INSERT INTO reviews(published, overall_rating) VALUES (true, 5), (true, 4), (false, 1);
  INSERT INTO account_deletion_requests VALUES ('completed','self', now() - interval '2 days'), ('completed','admin', now() - interval '40 days');
`);
const sql = readFileSync(new URL('../drizzle/migrations/0257_out2_controles.sql', import.meta.url), 'utf8');
assert.equal(readFileSync(new URL('./db/a-appliquer/out2.sql', import.meta.url), 'utf8'), sql);
await db.exec(sql); await db.exec(sql);
const one = async (q, p = []) => (await db.query(q, p)).rows[0];
const all = async (q, p = []) => (await db.query(q, p)).rows;
// Le compte visé, lui seul.
assert.deepEqual((await all(`SELECT account_status s FROM profiles WHERE suspended_at IS NOT NULL ORDER BY id`)).map((r) => r.s), ['suspended', 'active']);
// OUT2b : une suspension datée compte aussi, une suspension finie non.
const again = readFileSync(new URL('../drizzle/migrations/0258_out2b_compte_suspendu.sql', import.meta.url), 'utf8');
assert.equal(readFileSync(new URL('./db/a-appliquer/out2b.sql', import.meta.url), 'utf8'), again);
const status = async (until) => { await db.query(`UPDATE profiles SET account_status = 'active', suspended_until = now() + $2::interval WHERE id = $1`, [u(4), until]); await db.exec(again); return (await one('SELECT account_status s FROM profiles WHERE id = $1', [u(4)])).s; };
assert.deepEqual([await status('10 years'), await status('-1 day')], ['suspended', 'active']);
const can = async (role, fn) => (await one('SELECT has_function_privilege($1,$2,$3) p', [role, `public.${fn}`, 'EXECUTE'])).p;
for (const fn of ['admin_open_reports()', 'admin_member_checks()', 'admin_replace_competence_label(text,text)', 'admin_reject_competence_label(text)']) {
  assert.deepEqual([await can('anon', fn), await can('authenticated', fn)], [false, true], fn);
}
assert.deepEqual([await can('authenticated', 'moderate_outing(uuid,boolean)'), await can('service_role', 'moderate_outing(uuid,boolean)')], [false, true]);
for (const q of ['SELECT admin_open_reports()', 'SELECT admin_member_checks()', `SELECT admin_replace_competence_label('Repas','Tonte')`, `SELECT admin_reject_competence_label('Repas')`]) await assert.rejects(one(q), /ADMIN_ONLY|forbidden/);
await db.query(`SELECT set_config('fixture.uid', $1, false)`, [u(99)]);
const open = (await one('SELECT admin_open_reports() r')).r;
assert.deepEqual(open.map((r) => [r.type, r.exists, r.owner, r.reporter]), [['sit', false, null, 'Claire'], ['outing', true, 'Paul', 'Claire'], ['profile', true, 'Paul', 'Zoé']]);
assert.equal(open[1].people, 1);
const c = (await one('SELECT admin_member_checks() r')).r;
assert.deepEqual(c.waiting, { reports: 2, skills: 2 });
assert.deepEqual(c.skills, [{ label: 'Repas', members: ['Claire', 'Zoé'], count: 2 }, { label: 'Jeux', members: ['Zoé'], count: 1 }]);
assert.deepEqual([c.refused, c.library_unused, c.reviews, c.reviews_low, c.deletions, c.deletions_self, c.deletions_30, c.deletions_prev], [['Zoé'], 1, 2, 1, 2, 1, 1, 1]);
// Sortie : les inscrits présents d'une sortie à venir, eux seuls.
assert.equal((await one(`SELECT moderate_outing($1, true) r`, [u(20)])).r.told, 1);
assert.deepEqual(await all('SELECT kind, recipient FROM mails'), [{ kind: 'cancelled', recipient: u(1) }]);
assert.equal((await one(`SELECT moderate_outing($1, true) r`, [u(21)])).r.told, 0);
await one(`SELECT moderate_outing($1, false)`, [u(20)]);
assert.equal((await one(`SELECT hidden_at h FROM outings WHERE id = $1`, [u(20)])).h, null);
await assert.rejects(one(`SELECT moderate_outing($1, true)`, [u(88)]), /OUTING_NOT_FOUND/);
// Compétences : sans doublon, une notification par personne.
await assert.rejects(one(`SELECT admin_replace_competence_label('Repas','Inconnue')`), /SKILL_UNKNOWN/);
await assert.rejects(one(`SELECT admin_replace_competence_label('Tonte','Repas chiens')`), /SKILL_ALREADY_LISTED/);
await db.exec('DELETE FROM notifications');
assert.equal((await one(`SELECT admin_replace_competence_label('Repas','Tonte') n`)).n, 2);
assert.deepEqual((await all('SELECT competences c FROM sitter_profiles ORDER BY user_id')).map((r) => r.c), [['Tonte'], ['Tonte', 'Jeux']]);
assert.equal((await one(`SELECT admin_reject_competence_label('Jeux') n`)).n, 1);
assert.deepEqual((await all('SELECT type, count(*)::int n FROM notifications GROUP BY 1 ORDER BY 1')), [{ type: 'competence_removed', n: 1 }, { type: 'competence_replaced', n: 2 }]);
await db.close();
console.log('OUT2 : contrôles, signalements ouverts, sortie masquée et compétences remplacées, réservés à l\'équipe.');
