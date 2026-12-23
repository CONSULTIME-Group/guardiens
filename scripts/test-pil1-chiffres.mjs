// Test SQL du lot PIL1 (23/12/2026) : chiffres de l'entraide, équipe à part, même ensemble du début à la fin.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
const db = new PGlite();
await db.exec(`
  CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role; CREATE SCHEMA auth;
  CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('fixture.uid', true), '')::uuid $$;
  CREATE TYPE public.app_role AS ENUM ('admin', 'user');
  CREATE TABLE public.user_roles(user_id uuid, role public.app_role);
  CREATE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role) $$;
  CREATE TABLE public.profiles(id uuid PRIMARY KEY, first_name text, city text, account_status text DEFAULT 'active', available_for_help boolean DEFAULT false, helps_with text, last_seen_at timestamptz, created_at timestamptz DEFAULT now() - interval '90 days');
  CREATE TABLE public.small_missions(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, title text DEFAULT 'Besoin', city text, category text DEFAULT 'jardin', mission_type text DEFAULT 'besoin', status text DEFAULT 'open', close_reason text, created_at timestamptz DEFAULT now());
  CREATE TABLE public.small_mission_responses(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), mission_id uuid, responder_id uuid, status text DEFAULT 'pending', conversation_id uuid, created_at timestamptz DEFAULT now());
  CREATE TABLE public.mission_feedbacks(mission_id uuid, giver_id uuid, positive boolean);
  CREATE TABLE public.conversations(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), owner_id uuid, sitter_id uuid);
  CREATE TABLE public.messages(conversation_id uuid, sender_id uuid, is_system boolean DEFAULT false, created_at timestamptz DEFAULT now());
  CREATE TABLE public.analytics_events(event_type text, user_id uuid, created_at timestamptz DEFAULT now());
  CREATE TABLE public.email_send_log(message_id text, template_name text, delivered_at timestamptz, open_count int DEFAULT 0, click_count int DEFAULT 0, created_at timestamptz DEFAULT now());
`);
const U = (n) => `00000000-0000-0000-0000-${String(n).padStart(12, '0')}`;
const one = async (q, p = []) => (await db.query(q, p)).rows[0];
await db.query(`INSERT INTO public.user_roles VALUES ($1, 'admin')`, [U(99)]);
for (const [n, name, help, line, seen, made] of [[1, 'Ana', true, 'le jardin', 2, 90], [2, 'Bob', true, ' ', 60, 90], [3, 'Cléo', false, null, 1, 5], [4, 'Dan', true, null, 1, 5], [99, 'Équipe', true, 'tout', 0, 1]])
  await db.query(`INSERT INTO public.profiles VALUES ($1,$2,'Lyon','active',$3,$4,now()-make_interval(days=>$5),now()-make_interval(days=>$6))`, [U(n), name, help, line, seen, made]);
const need = async (u, days, x = {}) => (await one(`INSERT INTO public.small_missions(user_id, city, category, mission_type, status, close_reason, created_at) VALUES ($1,'Lyon',$2,$3,$4,$5,now()-make_interval(days=>$6)) RETURNING id`, [U(u), x.category ?? 'jardin', x.type ?? 'besoin', x.status ?? 'open', x.reason ?? null, days])).id;
const answer = async (m, by, days, status = 'pending', talkers = []) => {
  const c = (await one(`INSERT INTO public.conversations(owner_id, sitter_id) VALUES ($1,$2) RETURNING id`, [U(1), U(by)])).id;
  for (const t of talkers) await db.query(`INSERT INTO public.messages(conversation_id, sender_id) VALUES ($1,$2)`, [c, U(t)]);
  await db.query(`INSERT INTO public.small_mission_responses(mission_id, responder_id, status, conversation_id, created_at) VALUES ($1,$2,$3,$4,now()-make_interval(days=>$5))`, [m, U(by), status, c, days]);
};
const a = await need(1, 20); await answer(a, 2, 16, 'pending', [2, 2]); // proposition sans retour de l'auteur
const b = await need(1, 20, { status: 'completed', reason: 'meetup_confirmed' }); await answer(b, 2, 14, 'accepted', [2, 1]); await answer(b, 4, 13, 'declined');
const c = await need(2, 20); await answer(c, 1, 18, 'pending', [1, 2]);
await need(3, 60); await need(4, 200); await need(4, 3, { category: 'projet' }); await need(4, 3, { type: 'offre' }); await need(99, 3);
const ev = (t, u, days) => db.query(`INSERT INTO public.analytics_events VALUES ($1,$2,now()-make_interval(days=>$3))`, [`mission_composer_${t}`, U(u), days]);
for (const u of [1, 2, 3, 4, 99]) await ev('opened', u, 10);
await ev('step1_completed', 3, 10); await ev('step2_completed', 3, 10); await ev('step2_completed', 99, 10); await ev('step1_completed', 4, 10); await ev('step2_completed', 4, 10); await ev('submitted', 4, 3);
const mail = (id, t, ok, o, k) => db.query(`INSERT INTO public.email_send_log(message_id, template_name, delivered_at, open_count, click_count) VALUES ($1,$2,CASE WHEN $3 THEN now() END,$4,$5)`, [id, t, ok, o, k]);
await mail('1', 'mutual-aid-weekly-digest', true, 2, 1); await mail('1', 'mutual-aid-weekly-digest', true, 0, 0); await mail('2', 'mutual-aid-weekly-digest', false, 0, 0); await mail('3', 'discover-entraide', true, 0, 0); await mail('4', 'welcome', true, 1, 1);

const sql = readFileSync(new URL('../drizzle/migrations/0254_pil1_chiffres_entraide.sql', import.meta.url), 'utf8');
assert.equal(readFileSync(new URL('./db/a-appliquer/pil1.sql', import.meta.url), 'utf8'), sql);
await db.exec(sql); await db.exec(sql);
const ok = [];
const board = async (d) => (await one('SELECT public.admin_mutual_aid_board($1) r', [d])).r;
await assert.rejects(board(90), /ADMIN_ONLY/);
await db.query(`SELECT set_config('fixture.uid', $1, false)`, [U(1)]); await assert.rejects(board(90), /ADMIN_ONLY/);
assert.equal((await one(`SELECT has_function_privilege('anon','public.admin_mutual_aid_board(integer)','EXECUTE') p`)).p, false); ok.push("réservé à l'équipe");
await db.query(`SELECT set_config('fixture.uid', $1, false)`, [U(99)]);
let r = await board(90);
assert.deepEqual([r.needs.published, r.needs.members, r.needs.proposed, r.needs.talked, r.needs.kept, r.needs.confirmed], [4, 3, 3, 2, 1, 1]);
assert.deepEqual(r.needs.names, ['Ana']); assert.equal(Math.round(r.needs.median_days), 4); ok.push('un seul ensemble, équipe, projets et offres à part');
assert.equal((await board(30)).needs.published, 3); r = await board(null); assert.equal(r.days, null); assert.equal(r.needs.published, 5); ok.push('périodes, dont depuis le début');
assert.equal(r.months.length, 5); assert.ok(r.months.every((m, i, l) => i === 0 || m.month > l[i - 1].month));
assert.deepEqual(r.waiting.map((w) => [w.first_name, w.helper, w.proposals]), [['Bob', 'Ana', 1], ['Ana', 'Bob', 1]]); ok.push('propositions en attente, la plus ancienne en tête');
assert.deepEqual(r.composer, { opened: 4, left_first: 2, published: 1 }); assert.deepEqual(r.stopped.map((s) => s.first_name), ['Cléo']);
const t = (await one(`INSERT INTO public.conversations(owner_id, sitter_id) VALUES ($1,$2) RETURNING id`, [U(99), U(3)])).id; await db.query(`INSERT INTO public.messages(conversation_id, sender_id) VALUES ($1,$2)`, [t, U(99)]);
assert.deepEqual((await board(90)).stopped, []); ok.push("arrêt au formulaire : quitte la liste dès que l'équipe a écrit");
assert.deepEqual(r.helpers, { total: 3, recent: 2, described: 1, joined: 2, joined_ready: 1 });
assert.deepEqual(r.emails.map((e) => [e.template, e.received, e.opened, e.clicked]), [['discover-entraide', 1, 0, 0], ['mutual-aid-weekly-digest', 1, 1, 1]]); ok.push('personnes prêtes à aider, emails reçus');
console.log(ok.map((x) => `ok ${x}`).join('\n'));
