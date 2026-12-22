// Test SQL du lot UTI1 (22/12/2026) : alerte d'inscription, « À aider », recherche par ville.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
const db = new PGlite();
await db.exec(`
  CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role; CREATE SCHEMA auth;
  CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('fixture.uid', true), '')::uuid $$;
  CREATE FUNCTION public.unaccent(t text) RETURNS text LANGUAGE sql IMMUTABLE AS $$ SELECT translate(t, 'ÉéèêîçÎô', 'EeeeicIo') $$;
  CREATE TYPE public.app_role AS ENUM ('admin', 'user'); CREATE TYPE public.user_role AS ENUM ('owner', 'sitter', 'both');
  CREATE TABLE auth.users(id uuid PRIMARY KEY, email text, created_at timestamptz DEFAULT now(), email_confirmed_at timestamptz, deleted_at timestamptz, raw_app_meta_data jsonb DEFAULT '{"provider":"email"}');
  CREATE TABLE public.user_roles(user_id uuid, role public.app_role);
  CREATE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role) $$;
  CREATE TABLE public.profiles(id uuid PRIMARY KEY, first_name text, last_name text, role public.user_role DEFAULT 'sitter', city text, postal_code text, avatar_url text, account_status text, is_founder boolean,
    created_at timestamptz DEFAULT now(), last_seen_at timestamptz, profile_completion int DEFAULT 0, completed_sits_count int DEFAULT 0);
  CREATE TABLE public.sits(id uuid DEFAULT gen_random_uuid(), user_id uuid, status text, start_date date, end_date date);
  CREATE TABLE public.applications(sit_id uuid, sitter_id uuid, status text);
  CREATE TABLE public.small_missions(user_id uuid); CREATE TABLE public.small_mission_responses(responder_id uuid);
  CREATE TABLE public.properties(id uuid, user_id uuid); CREATE TABLE public.pets(property_id uuid, species text);
  CREATE TABLE public.analytics_events(user_id uuid, event_type text, metadata jsonb DEFAULT '{}', created_at timestamptz DEFAULT now());
  CREATE TABLE public.email_send_log(template_name text, recipient_email text, status text, created_at timestamptz DEFAULT now(), first_opened_at timestamptz, first_clicked_at timestamptz, bounced_at timestamptz);
  CREATE TABLE public.admin_message_logs(recipient_id uuid, conversation_id uuid, status text, sent_at timestamptz DEFAULT now());
  CREATE TABLE public.messages(conversation_id uuid, sender_id uuid, is_system boolean, created_at timestamptz DEFAULT now());
  CREATE TABLE public.admin_action_logs(target_id uuid, action text, created_at timestamptz DEFAULT now());
  CREATE TABLE public.admin_signals(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), signal_type text, severity text, entity_type text, entity_id uuid, metadata jsonb, detected_at timestamptz DEFAULT now(), resolved_at timestamptz, action_taken text);
  CREATE UNIQUE INDEX ON public.admin_signals(signal_type, entity_id) WHERE resolved_at IS NULL;
  CREATE TABLE public.email_deferred_queue(template_name text, recipient_email text, template_data jsonb, idempotency_key text, defer_reason text, scheduled_for timestamptz);
`);
const mig = readFileSync(new URL('../drizzle/migrations/0247_uti1_utilisateurs.sql', import.meta.url), 'utf8');
await db.exec(mig); await db.exec(mig);
const passed = ['migration rejouable'];
const one = async (q, p = []) => (await db.query(q, p)).rows[0];
const U = (n) => `00000000-0000-0000-0000-0000000000${String(n).padStart(2, '0')}`;
const detect = async () => (await one('SELECT public.detect_signup_email_outage() r')).r;
const as = (u) => db.exec(`SELECT set_config('fixture.uid', '${u ?? ''}', false)`);
const user = async (n, email, ago, confirmed, p = {}) => {
  await db.query(`INSERT INTO auth.users(id, email, created_at, email_confirmed_at) VALUES ($1, $2, now() - $3::interval, CASE WHEN $4 THEN now() - $3::interval + interval '1 minute' END)`, [U(n), email, ago, confirmed]);
  await db.query(`INSERT INTO public.profiles(id, first_name, role, city, created_at, last_seen_at, profile_completion) VALUES ($1, $2, $3, $4, now() - $5::interval, now() - $6::interval, 60)`, [U(n), p.name ?? null, p.role ?? 'sitter', p.city ?? null, ago, p.seen ?? null]);
};
const sent = (email, ago = '0') => db.query(`INSERT INTO public.email_send_log(template_name, recipient_email, status, created_at) VALUES ('signup', $1, 'sent', now() - $2::interval)`, [email, ago]);

// ── Alerte ──
assert.equal(await detect(), 'ok');
await user(1, 'claire@mail.fr', '2 days', true, { name: 'Claire', role: 'owner', city: 'Saint-Étienne', seen: '1 day' }); await sent('claire@mail.fr', '2 days');
assert.equal(await detect(), 'ok');
await user(2, 'Neuf@mail.fr', '5 minutes', false);
assert.equal(await detect(), 'ok'); passed.push('moins de 10 minutes : on attend');
await db.query(`UPDATE auth.users SET created_at = now() - interval '12 minutes' WHERE id = $1`, [U(2)]);
assert.equal(await detect(), 'raised');
const sig = await one(`SELECT * FROM public.admin_signals`);
assert.equal(sig.severity, 'critical'); assert.match(sig.metadata.summary, /^1 personne attend sa confirmation\. Dernier envoi au journal : le \d\d\/\d\d à \d\d h \d\d\.$/);
const mail = await one(`SELECT * FROM public.email_deferred_queue`);
assert.equal(mail.recipient_email, 'contact@guardiens.fr'); assert.equal(mail.template_name, 'admin-team-alert');
await user(3, 'paul@mail.fr', '11 minutes', false);
assert.equal(await detect(), 'open');
assert.match((await one(`SELECT metadata->>'summary' s FROM public.admin_signals`)).s, /^2 personnes attendent/);
assert.equal((await one(`SELECT count(*)::int n FROM public.email_deferred_queue`)).n, 1); passed.push('un signal et un email par panne, le nombre suit');
await sent('paul@mail.fr');
assert.equal(await detect(), 'resolved'); assert.equal(await detect(), 'ok'); passed.push('un envoi au journal clôt le signal');
for (const n of [4, 5, 6]) { await user(n, `m${n}@mail.fr`, `${n} hours`, false); await sent(`m${n}@mail.fr`, `${n} hours`); }
assert.equal(await detect(), 'raised');
assert.equal((await one(`SELECT metadata->>'cause' c FROM public.admin_signals WHERE resolved_at IS NULL`)).c, 'no_confirmation');
await db.query(`UPDATE auth.users SET email_confirmed_at = now() WHERE id = $1`, [U(3)]);
assert.equal(await detect(), 'resolved'); passed.push('emails partis sans aucune confirmation : signalé, puis clos par une confirmation');

// ── À aider ──
await assert.rejects(db.query('SELECT public.admin_member_board()'), /ADMIN_ONLY/);
await assert.rejects(db.query(`SELECT public.admin_member_journey('${U(1)}')`), /ADMIN_ONLY/);
await user(90, 'admin@mail.fr', '90 days', true, { name: 'Jeremie', role: 'owner', city: 'Lyon', seen: '0' });
await db.exec(`INSERT INTO public.user_roles VALUES ('${U(90)}', 'admin')`);
await as(U(90));
await user(10, 'camille@mail.fr', '20 days', true, { name: 'Camille', role: 'both', city: 'Nice', seen: '2 days' });
await user(11, 'nora@mail.fr', '20 days', true, { name: 'Nora', role: 'both', city: 'Nîmes', seen: '3 days' });
await db.exec(`INSERT INTO public.analytics_events(user_id, event_type, metadata) VALUES ('${U(11)}', 'sits_create_step_started', '{"visit_id":"a"}'), ('${U(11)}', 'sits_express_seen', '{"visit_id":"a"}'), ('${U(11)}', 'publish_chooser_viewed', '{"visit_id":"b"}')`);
await user(12, 'lea@mail.fr', '9 days', true, { name: null, city: null, seen: '1 day' });
await user(13, 'publie@mail.fr', '9 days', true, { name: 'Anne', role: 'owner', city: 'Lyon', seen: '1 day' });
await db.exec(`INSERT INTO public.sits(user_id, status) VALUES ('${U(13)}', 'archived')`);
await user(14, 'evelyne.d@mail.comm', '3 days', false); await user(15, 'evelyne.d@mail.com', '3 days', true, { name: 'Evelyne', city: 'Lyon', seen: '40 days' });
const board = (await one('SELECT public.admin_member_board() b')).b;
const groups = Object.fromEntries(board.rows.map((r) => [r.id, r.group]));
assert.equal(groups[U(1)], 'publish'); assert.equal(groups[U(11)], 'publish'); assert.equal(groups[U(12)], 'finish'); assert.equal(groups[U(14)], 'confirm');
assert.equal(groups[U(10)], undefined, 'les deux rôles sans envie de publier : hors liste');
assert.equal(groups[U(13)], undefined, 'a déjà une annonce'); assert.equal(groups[U(90)], undefined, 'équipe hors liste');
const row = (n) => board.rows.find((r) => r.id === U(n));
assert.equal(row(11).publish_visits, 2); assert.equal(row(14).twin.id, U(15)); assert.equal(row(1).twin, null);
passed.push('« À aider » : confirmation, première annonce, inscription à finir, second compte');

const conv = U(77);
await db.exec(`INSERT INTO public.admin_message_logs VALUES ('${U(1)}', '${conv}', 'success', now() - interval '1 hour'); INSERT INTO public.messages VALUES ('${conv}', '${U(90)}', false, now() - interval '1 hour')`);
let f = (await one('SELECT public.admin_member_facts_for($1) f', [[U(1)]])).f[0];
assert.equal(f.gesture.kind, 'message_sent'); assert.equal(f.replied_conversation, null);
await db.exec(`INSERT INTO public.messages VALUES ('${conv}', '${U(1)}', false, now())`);
f = (await one('SELECT public.admin_member_facts_for($1) f', [[U(1)]])).f[0];
assert.equal(f.replied_conversation, conv); passed.push('le geste se retient, la réponse du membre se voit');
const j = (await one(`SELECT public.admin_member_journey('${U(1)}') j`)).j;
assert.equal(j.emails.length, 1); assert.equal(j.emails[0].template, 'signup');
const cities = async (q) => (await one('SELECT public.admin_member_cities($1) c', [q])).c;
assert.deepEqual(await cities('saint etienne'), ['Saint-Étienne']); assert.deepEqual(await cities('nimes'), ['Nîmes']); assert.deepEqual(await cities('x'), []);
passed.push('fiche et recherche par ville');
await db.exec('SET ROLE authenticated');
await assert.rejects(db.query(`SELECT * FROM public.admin_member_facts(ARRAY['${U(1)}']::uuid[])`), /permission denied/);
await assert.rejects(db.query('SELECT public.detect_signup_email_outage()'), /permission denied/);
passed.push('fonctions internes fermées aux membres');
console.log(passed.map((p) => `ok  ${p}`).join('\n'));
await db.close?.();
