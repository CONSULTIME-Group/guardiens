// Test SQL du lot TRF-7 (22/12/2026) : visites rangées une fois, mêmes résultats qu'avant, tableau en personnes, source en pause.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
const db = new PGlite();
const read = (f) => readFileSync(new URL(`../drizzle/migrations/${f}`, import.meta.url), 'utf8');
await db.exec(`
  CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role; CREATE SCHEMA auth; CREATE SCHEMA cron;
  CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('fixture.uid', true), '')::uuid $$;
  CREATE FUNCTION auth.role() RETURNS text LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('fixture.role', true), '') $$;
  CREATE TABLE auth.users(id uuid PRIMARY KEY, email text, raw_user_meta_data jsonb, raw_app_meta_data jsonb, email_confirmed_at timestamptz, created_at timestamptz NOT NULL DEFAULT now());
  CREATE TABLE cron.job(jobid bigserial, jobname text, schedule text, command text);
  CREATE FUNCTION cron.schedule(a text, b text, c text) RETURNS bigint LANGUAGE sql AS $$ INSERT INTO cron.job(jobname, schedule, command) VALUES (a, b, c) RETURNING jobid $$;
  CREATE FUNCTION cron.unschedule(a bigint) RETURNS boolean LANGUAGE sql AS $$ DELETE FROM cron.job WHERE jobid = a RETURNING true $$;
  CREATE TYPE public.user_role AS ENUM ('owner', 'sitter', 'both'); CREATE TYPE public.app_role AS ENUM ('admin', 'user');
  CREATE TABLE public.profiles(id uuid PRIMARY KEY, email text, role public.user_role DEFAULT 'sitter', arrival_intent text, account_status text, created_at timestamptz NOT NULL DEFAULT now());
  CREATE TABLE public.sitter_profiles(user_id uuid PRIMARY KEY); CREATE TABLE public.owner_profiles(user_id uuid PRIMARY KEY);
  CREATE TABLE public.sits(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, published_at timestamptz);
  CREATE TABLE public.user_roles(user_id uuid, role public.app_role);
  CREATE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role) $$;
  CREATE TABLE public.analytics_events(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), event_type text, user_id uuid, source text, metadata jsonb, created_at timestamptz NOT NULL DEFAULT now());
  CREATE TABLE public.applications(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), sitter_id uuid);
  CREATE TABLE public.small_missions(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, status text);
  CREATE TABLE public.small_mission_responses(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), responder_id uuid);
  CREATE TABLE public.outings(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organizer_id uuid, status text);
  CREATE TABLE public.outing_attendees(outing_id uuid, user_id uuid);
`);
for (const f of ['0144_src1_source_inscription.sql', '0162_src2_canaux_sociaux.sql', '0166_trf2_leads.sql']) await db.exec(read(f));
const U = (n) => `00000000-0000-0000-0000-${String(n).padStart(12, '0')}`;
const one = async (q, p = []) => (await db.query(q, p)).rows[0];
const as = (u) => db.query(`SELECT set_config('fixture.uid', $1, false)`, [u ?? '']);
await db.query(`INSERT INTO public.user_roles VALUES ($1, 'admin')`, [U(99)]);
const view = (visit, meta, { user = null, ago = '1 hour', path = '/' } = {}) =>
  db.query(`INSERT INTO public.analytics_events(event_type, user_id, source, metadata, created_at) VALUES ('page_view', $1, $2, $3::jsonb, now() - $4::interval)`, [user, path, JSON.stringify({ visit_id: visit, ...meta }), ago]);
await view('ia1', { referrer: 'https://chatgpt.com/' }, { ago: '2 days' });
await view('ia1', { search: '?utm_source=facebook' }, { ago: '47 hours', path: '/annonces' }); // seconde page, même visite
await view('ia2', { search: '?utm_source=chatgpt.com' }, { path: '/annonces/?utm_source=chatgpt.com', ago: '3 days' });
await view('fb1', { search: '?fbclid=1&utm_campaign=toulon' }, { ago: '4 days' });
await view('fb2', { search: '?fbclid=2' }, { ago: '18 days' });
await view('ads', { search: '?gclid=1' }, { ago: '16 days' });
await view('membre', {}, { user: U(1), ago: '1 day' });
await view('equipe', {}, { user: U(99), ago: '1 day' });
const person = async (n, role, channel, ago, confirmed = true) => {
  await db.query(`INSERT INTO auth.users(id, email_confirmed_at) VALUES ($1, CASE WHEN $2::boolean THEN now() END) ON CONFLICT (id) DO UPDATE SET email_confirmed_at = excluded.email_confirmed_at`, [U(n), confirmed]);
  await db.query(`INSERT INTO public.profiles(id, role, created_at) VALUES ($1, $2, now() - $3::interval) ON CONFLICT (id) DO UPDATE SET role = excluded.role, created_at = excluded.created_at`, [U(n), role, ago]);
  await db.query(`DELETE FROM public.profile_signup_sources WHERE user_id = $1`, [U(n)]);
  await db.query(`INSERT INTO public.profile_signup_sources(user_id, channel, landing_path, recorded_via) VALUES ($1, $2, '/', 'signup_metadata')`, [U(n), channel]);
};
await person(1, 'owner', 'ia', '2 days'); await person(2, 'both', 'ia', '3 days'); await person(3, 'sitter', 'facebook', '4 days', false);
await person(4, 'owner', 'google_ads', '16 days'); await person(5, 'sitter', 'facebook', '18 days'); await person(99, 'owner', 'direct', '1 day');
await db.query(`INSERT INTO public.sits(user_id, published_at) VALUES ($1, now()), ($2, NULL), ($3, now() - interval '15 days')`, [U(1), U(2), U(4)]);
await db.query(`INSERT INTO public.applications(sitter_id) VALUES ($1), (NULL)`, [U(3)]);
await db.query(`INSERT INTO public.analytics_events(event_type, user_id, metadata, created_at) SELECT 'sits_create_abandoned', u, '{}', now() - interval '1 day' FROM unnest($1::uuid[]) u`, [[U(1), U(2), U(2), U(99)]]);

await as(U(99));
const leads = async () => (await one(`SELECT public.admin_channel_leads(current_date - 30, current_date) r`)).r;
await db.exec(`UPDATE public.analytics_events SET metadata = metadata`);
const before = await leads();
const ok = [];
await db.exec(read('0251_trf7_trafic.sql')); await db.exec(read('0251_trf7_trafic.sql'));
assert.equal((await one('SELECT count(*)::int n FROM cron.job')).n, 1); ok.push('migration rejouable, une seule tâche');
const visit = (v) => one('SELECT * FROM public.site_visits WHERE visit_id = $1', [v]);
assert.equal((await one('SELECT count(*)::int n FROM public.site_visits')).n, 6);
assert.equal((await visit('ia1')).channel, 'ia'); assert.equal((await visit('ia1')).landing_path, '/');
assert.equal((await visit('ia2')).landing_path, '/annonces'); assert.equal((await visit('fb1')).campaign, 'toulon');
assert.equal((await visit('membre')).channel, 'retour_membre'); assert.equal(await visit('equipe'), undefined); ok.push('une ligne par visite, première page, équipe à part');

// L'ancienne version (0166) range le retour d'un membre en accès direct ; tout le reste est identique.
const norm = (r) => r.rows.map((x) => ({ ...x, channel: x.channel === 'retour_membre' ? 'direct' : x.channel })).filter((x) => x.channel !== 'direct');
assert.deepEqual(norm(await leads()), norm(before)); ok.push('admin_channel_leads : mêmes résultats qu\'avant');

await view('neuve', { referrer: 'https://www.google.com/' }, { ago: '5 minutes' });
assert.equal((await one('SELECT public.record_site_visits() n')).n, 1); assert.equal((await one('SELECT public.record_site_visits() n')).n, 0);
assert.equal((await visit('neuve')).channel, 'recherche_naturelle'); ok.push('passage suivant : la seule visite nouvelle');

const b = (await one('SELECT public.admin_traffic_board(14) r')).r;
const ch = (c) => b.channels.find((x) => x.channel === c);
assert.equal(b.signups, 3); assert.equal(b.prev_signups, 2);
assert.equal(ch('ia').signups, 2); assert.equal(ch('ia').visits, 2); assert.equal(ch('facebook').signups, 1); assert.equal(ch('facebook').prev_signups, 1);
assert.equal(ch('google_ads').visits, 0); assert.ok(ch('google_ads').last_visit);
assert.deepEqual(b.people, { created: 3, confirmed: 2, acted: 2, owners: 2, started: 2, published: 1 });
assert.equal(b.left_sits, 1); assert.equal(b.weeks.length, 5); ok.push('tableau en personnes, équipe exclue, sorties sans publication');
assert.equal(b.arrivals.ia.visits, 2); assert.equal(b.arrivals.ia.signups, 2);
assert.deepEqual(b.arrivals.ia.pages.map((p) => [p.path, p.visits, p.signups]), [['/', 1, 2], ['/annonces', 1, 0]]);
assert.equal(b.arrivals.recherche_naturelle.from[0].name, 'google.com'); ok.push('arrivées des assistants et de Google');
const all = (await one('SELECT public.admin_traffic_board() r')).r;
assert.equal(all.prev_signups, null); assert.equal(all.compare_sources, false); assert.equal(all.days, null); ok.push('depuis le début du suivi : aucune comparaison');

await db.query(`SELECT public.admin_pause_traffic_source('google_ads')`);
const paused = async () => (await one('SELECT public.admin_traffic_board(14) r')).r.channels.find((x) => x.channel === 'google_ads').paused_at;
assert.ok(await paused()); await db.query(`SELECT public.admin_pause_traffic_source('google_ads', false)`); assert.equal(await paused(), null); ok.push('arrêt voulu noté puis levé');
await as(U(1));
for (const q of ['SELECT public.admin_traffic_board(14)', `SELECT public.admin_pause_traffic_source('google_ads')`]) await assert.rejects(db.query(q), /ADMIN_ONLY/);
await assert.rejects(db.query('SELECT public.admin_channel_leads(current_date, current_date)'), /forbidden/);
for (const [r, t] of [['anon', 'site_visits'], ['authenticated', 'site_visits'], ['authenticated', 'traffic_source_pauses']]) assert.equal((await one(`SELECT has_table_privilege($1, 'public.' || $2, 'SELECT') p`, [r, t])).p, false);
assert.equal((await one(`SELECT has_function_privilege('authenticated', 'public.record_site_visits(timestamptz)', 'EXECUTE') p`)).p, false); ok.push('réservé à l\'équipe');
console.log(ok.map((x) => `ok ${x}`).join('\n'));
