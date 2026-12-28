// Test SQL du lot OUT3 (23/12/2026) : retours comptés juste, nouvel essai, adresse qui suit le compte, page Emails.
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
  CREATE TABLE public.user_roles(user_id uuid, role public.app_role);
  CREATE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER AS $$ SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role) $$;
  CREATE TABLE auth.users(id uuid PRIMARY KEY, email text, email_confirmed_at timestamptz DEFAULT now());
  CREATE TABLE public.profiles(id uuid PRIMARY KEY, first_name text, email text, account_status text DEFAULT 'active', last_seen_at timestamptz);
  CREATE TABLE public.suppressed_emails(id uuid DEFAULT gen_random_uuid(), email text UNIQUE, reason text, metadata jsonb DEFAULT '{}', created_at timestamptz DEFAULT now());
  CREATE TABLE public.email_send_log(id uuid DEFAULT gen_random_uuid(), message_id text, template_name text DEFAULT 'new-message', recipient_email text, status text DEFAULT 'sent', created_at timestamptz DEFAULT now(), delivered_at timestamptz, first_clicked_at timestamptz, bounced_at timestamptz);
  CREATE TABLE public.admin_action_logs(admin_id uuid, action text, target_type text, target_id uuid, metadata jsonb);
  CREATE TABLE public.mass_emails(id uuid PRIMARY KEY, subject text, segment text, status text, filters jsonb DEFAULT '{}', created_at timestamptz DEFAULT now());
  CREATE TABLE public.mass_email_sends(mass_email_id uuid, status text, first_clicked_at timestamptz);
  CREATE TABLE public.member_survey_runs(user_id uuid, completed_at timestamptz);
  CREATE TABLE public.nurturing_sequences(key text, active boolean);
  CREATE TABLE public.sits(user_id uuid, published_at timestamptz);
  CREATE FUNCTION public.get_email_pipeline_health() RETURNS TABLE(deferred_pending_over_2h bigint, stuck_rate_limit boolean, dlq_last_hour bigint, attempts_1h bigint, failure_rate_1h numeric, oldest_pending_age_seconds numeric) LANGUAGE sql AS $$ SELECT 0::bigint, false, 0::bigint, 4::bigint, 0::numeric, NULL::numeric $$;
  INSERT INTO user_roles VALUES ('${u(99)}', 'admin');
  INSERT INTO profiles(id, first_name, email, last_seen_at) SELECT ('00000000-0000-0000-0000-0000000000' || lpad(n::text, 2, '0'))::uuid, 'M' || n, 'm' || n || '@x.fr', now() - interval '1 hour' FROM generate_series(1, 9) n;
  INSERT INTO profiles(id, first_name, email) VALUES ('${u(99)}', 'Admin', 'a@x.fr');
  INSERT INTO auth.users(id, email) SELECT id, CASE WHEN id = '${u(9)}' THEN 'neuf@x.fr' ELSE email END FROM profiles;
`);
const sql = readFileSync(new URL('../drizzle/migrations/0260_out3_emails.sql', import.meta.url), 'utf8');
assert.equal(readFileSync(new URL('./db/a-appliquer/out3.sql', import.meta.url), 'utf8'), sql);
await db.exec(sql); await db.exec(sql);
const one = async (q, p = []) => (await db.query(q, p)).rows[0];
const as = async (role, uid, q) => { await db.exec(`SELECT set_config('fixture.uid', '${uid}', false); SET ROLE ${role}`); try { return (await db.query(q)).rows; } catch (e) { return e.message; } finally { await db.exec('RESET ROLE'); } };
const mail = (n, days, back = true) => db.query(`INSERT INTO email_send_log(recipient_email, created_at, ${back ? 'bounced_at' : 'delivered_at'}) VALUES ($1, now() - make_interval(days => $2), now() - make_interval(days => $2))`, [`m${n}@x.fr`, days]);
const streak = async (n) => (await one('SELECT email_bounce_streak($1) n', [`M${n}@x.fr`])).n;

// Trois retours en 30 jours comptent ; un vieux retour ou une réception entre deux remet à zéro.
for (const d of [20, 10, 1]) await mail(1, d);
assert.equal(await streak(1), 3);
for (const d of [60, 40, 1]) await mail(2, d);
assert.equal(await streak(2), 1);
for (const d of [9, 8]) await mail(3, d);
await mail(3, 5, false); await mail(3, 1);
assert.equal(await streak(3), 1);

// Le membre : ce qu'il voit, un essai par semaine, jamais après une plainte.
await db.exec(`INSERT INTO suppressed_emails(email, reason, metadata, created_at) VALUES
  ('m1@x.fr', 'bounce', '{"sub_type":"MailboxFull"}', now() - interval '3 hours'), ('m4@x.fr', 'complaint', '{}', now() - interval '40 days'),
  ('m5@x.fr', 'bounce', '{"sub_type":"MailboxFull"}', now() - interval '31 days'), ('m6@x.fr', 'bounce', '{"sub_type":"General"}', now() - interval '31 days'), ('m7@x.fr', 'bounce', '{"sub_type":"MailboxFull"}', now() - interval '5 days')`);
assert.deepEqual((await as('authenticated', u(1), 'SELECT my_email_status() s'))[0].s, { email: 'm1@x.fr', full: true, can_retry: true });
assert.equal((await as('authenticated', u(4), 'SELECT my_email_status() s'))[0]?.s ?? null, null);
assert.equal((await as('authenticated', u(4), 'SELECT retry_my_email() r'))[0].r, false);
assert.equal((await as('authenticated', u(1), 'SELECT retry_my_email() r'))[0].r, true);
assert.equal(await streak(1), 0);
await db.exec(`INSERT INTO suppressed_emails(email, reason) VALUES ('m1@x.fr', 'bounce')`);
assert.equal((await as('authenticated', u(1), 'SELECT my_email_status() s'))[0].s.can_retry, false);
assert.equal((await as('authenticated', u(1), 'SELECT retry_my_email() r'))[0].r, false);
// L'équipe : tracé, et réservé.
assert.match(await as('authenticated', u(1), `SELECT admin_retry_member_email('${u(1)}')`), /ADMIN_ONLY/);
assert.equal((await as('authenticated', u(99), `SELECT admin_retry_member_email('${u(1)}') r`))[0].r, true);
assert.equal((await as('authenticated', u(99), `SELECT admin_retry_member_email('${u(4)}') r`))[0].r, false);
assert.equal((await one('SELECT count(*)::int n FROM admin_action_logs')).n, 1);
// La tâche quotidienne : boîte pleine depuis 30 jours, deux fois au plus.
const auto = async () => (await one('SELECT retry_full_mailboxes() n')).n;
assert.equal(await auto(), 1);
for (const expected of [1, 0]) {
  await db.exec(`INSERT INTO suppressed_emails(email, reason, metadata, created_at) VALUES ('m5@x.fr', 'bounce', '{"sub_type":"MailboxFull"}', now() - interval '31 days') ON CONFLICT DO NOTHING`);
  assert.equal(await auto(), expected);
}
await db.exec(`DELETE FROM suppressed_emails WHERE email = 'm5@x.fr'`);
// L'adresse suit le compte, le rattrapage aussi ; un compte supprimé garde son adresse effacée.
assert.equal((await one('SELECT email FROM profiles WHERE id = $1', [u(9)])).email, 'neuf@x.fr');
await db.query(`UPDATE auth.users SET email = 'huit@x.fr' WHERE id = $1`, [u(8)]);
assert.equal((await one('SELECT email FROM profiles WHERE id = $1', [u(8)])).email, 'huit@x.fr');
// La page Emails.
await db.exec(`
  INSERT INTO mass_emails VALUES ('${u(50)}', 'Enquête', 'tous', 'done', '{"template_name":"enquete"}', now() - interval '1 day'), ('${u(51)}', 'Enquête', 'tous', 'done', '{"template_name":"enquete"}', now()), ('${u(52)}', 'Petit', 'tous', 'done', '{}', now()), ('${u(53)}', 'Vieille', 'proximity', 'paused', '{}', now());
  INSERT INTO mass_email_sends SELECT '${u(50)}', 'delivered', CASE WHEN n <= 5 THEN now() END FROM generate_series(1, 200) n;
  INSERT INTO mass_email_sends SELECT '${u(51)}', CASE WHEN n <= 100 THEN 'opened' ELSE 'skipped' END, NULL FROM generate_series(1, 120) n;
  INSERT INTO email_send_log(recipient_email, template_name, first_clicked_at) VALUES ('m2@x.fr', 'enquete', now()), ('m7@x.fr', 'sit-draft-reminder', NULL);
  INSERT INTO email_send_log(recipient_email, status, message_id) VALUES ('m7@x.fr', 'suppressed', 'a'), ('m7@x.fr', 'suppressed', 'a'), ('m7@x.fr', 'suppressed', 'b');
  INSERT INTO sits VALUES ('${u(7)}', now() + interval '1 day'); INSERT INTO nurturing_sequences VALUES ('x', true), ('y', false); INSERT INTO member_survey_runs VALUES ('${u(1)}', now()), ('${u(2)}', NULL);
`);
assert.match(await as('authenticated', u(1), 'SELECT admin_emails_overview()'), /ADMIN_ONLY/);
const o = (await as('authenticated', u(99), 'SELECT admin_emails_overview() o'))[0].o;
assert.deepEqual(o.cut.map((c) => [c.name, c.full, c.missed]), [['M7', true, 2], ['M6', false, 0]]);
assert.deepEqual(o.big.map((b) => [b.subject, b.sent, b.clicked, b.template]), [['Enquête', 300, 5, 'enquete']]);
assert.deepEqual([o.paused.length, o.survey_done, o.journeys, o.draft_published], [1, 1, 1, 1]);
assert.deepEqual(o.templates.find((t) => t.name === 'enquete'), { name: 'enquete', sent: 1, people: 1, clicked: 1, group: true });
assert.deepEqual((await one(`SELECT recipients_recent_emails(ARRAY['M1@x.fr','m3@x.fr','rien@x.fr']) r`)).r, { some: 2, three: 0 });
// Droits.
for (const f of ['email_bounce_streak(\'a\')', `email_retry_now('${u(1)}','team')`, 'retry_full_mailboxes()', 'recipients_recent_emails(ARRAY[\'a\'])']) assert.match(await as('authenticated', u(99), `SELECT ${f}`), /permission denied/);
for (const f of ['my_email_status()', 'retry_my_email()', 'admin_emails_overview()']) assert.match(await as('anon', '', `SELECT ${f}`), /permission denied/);
assert.match(await as('authenticated', u(1), 'SELECT * FROM email_retries'), /permission denied/);
console.log('OUT3 : ok');
