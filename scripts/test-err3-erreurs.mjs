// Test SQL du lot ERR3 (22/12/2026) : qui a rencontré l'erreur, une personne l'emporte, clôture automatique, compteurs.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
const db = new PGlite();
await db.exec(`
  CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role; CREATE SCHEMA auth; CREATE SCHEMA cron;
  CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('fixture.uid', true), '')::uuid $$;
  CREATE TABLE cron.job(jobid bigserial, jobname text, schedule text, command text);
  CREATE FUNCTION cron.schedule(a text, b text, c text) RETURNS bigint LANGUAGE sql AS $$ INSERT INTO cron.job(jobname, schedule, command) VALUES (a, b, c) RETURNING jobid $$;
  CREATE FUNCTION cron.unschedule(a bigint) RETURNS boolean LANGUAGE sql AS $$ DELETE FROM cron.job WHERE jobid = a RETURNING true $$;
  CREATE TYPE public.app_role AS ENUM ('admin', 'user');
  CREATE TABLE public.user_roles(user_id uuid, role public.app_role);
  CREATE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role) $$;
  CREATE TABLE public.profiles(id uuid PRIMARY KEY, first_name text, role text, city text, avatar_url text, account_status text);
  CREATE TABLE public.analytics_events(user_id uuid, event_type text, created_at timestamptz);
  CREATE TABLE public.error_logs(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, user_email text, message text, stack text, source text, line_no int, col_no int, url text, user_agent text, severity text DEFAULT 'error', context jsonb, fingerprint text, occurrences int DEFAULT 1, first_seen_at timestamptz DEFAULT now(), last_seen_at timestamptz DEFAULT now(), resolved_at timestamptz, resolved_by uuid, admin_notes text, created_at timestamptz DEFAULT now(), fix_requested_at timestamptz, fix_requested_by uuid, fix_attempted_at timestamptz, fix_pr_url text);
  CREATE FUNCTION public.admin_menu_badges() RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER AS $$ BEGIN RETURN jsonb_build_object('errors', (SELECT count(*) FROM error_logs WHERE resolved_at IS NULL AND severity IS DISTINCT FROM 'ignored_third_party')); END $$;
  CREATE FUNCTION public.admin_human_queues() RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER AS $$ SELECT jsonb_build_object('count', count(*)) FROM error_logs WHERE resolved_at IS NULL AND severity IS DISTINCT FROM 'ignored_third_party' $$;
  CREATE FUNCTION public.admin_site_health() RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER AS $$ DECLARE n int; BEGIN SELECT count(*) INTO n FROM public.error_logs e WHERE e.resolved_at IS NULL AND e.severity IS DISTINCT FROM 'ignored_third_party'; RETURN to_jsonb(n); END $$;
`);
const U = (n) => `00000000-0000-0000-0000-0000000000${String(n).padStart(2, '0')}`;
const one = async (q, p = []) => (await db.query(q, p)).rows[0];
const as = (u) => db.query(`SELECT set_config('fixture.uid', $1, false)`, [u ?? '']);
const PHONE = 'Mozilla/5.0 (Linux; Android 10; K) Chrome/159.0 Mobile'; const BOT = 'Mozilla/5.0 (compatible; bingbot/2.0)';
await db.exec(`INSERT INTO public.user_roles VALUES ('${U(90)}', 'admin')`);
await db.query(`INSERT INTO public.profiles VALUES ($1, ' Inès ', 'sitter', 'Nice', NULL, 'active'), ($2, 'Camille', 'sitter', 'Lyon', NULL, 'active')`, [U(1), U(2)]);
await db.query(`INSERT INTO public.error_logs(id, user_id, message, url, user_agent, fingerprint) VALUES ($1, $2, 'vieux', 'https://guardiens.fr/', $3, 'old'), ($4, NULL, 'essai', 'http://127.0.0.1:8788/tarifs', $3, 'essai')`, [U(50), U(1), PHONE, U(51)]);
const mig = readFileSync(new URL('../drizzle/migrations/0250_err3_erreurs.sql', import.meta.url), 'utf8');
await db.exec(mig); await db.exec(mig);
const ok = ['migration rejouable'];
assert.equal((await one('SELECT count(*)::int n FROM cron.job')).n, 1);
assert.deepEqual((await one('SELECT people p FROM public.error_logs WHERE id = $1', [U(50)])).p, [U(1)]);
assert.ok((await one('SELECT resolved_at r FROM public.error_logs WHERE id = $1', [U(51)])).r); ok.push('membres repris, essai local clos');

const log = async (fp, u, url, ua, sev = 'error', ctx = null) => { await as(u); return (await one(`SELECT public.log_client_error(_fingerprint => $1, _message => $1, _url => $2, _user_agent => $3, _severity => $4, _context => $5) id`, [fp, url, ua, sev, ctx])).id; };
const row = (fp) => one(`SELECT e.*, public.error_audience(e) who FROM public.error_logs e WHERE fingerprint = $1`, [fp]);
assert.equal(await log('local', null, 'http://localhost:5199/', PHONE), null);
assert.equal(await log('apercu', U(1), 'https://id-preview--x.lovable.app/', PHONE), null); ok.push('nos essais ne sont plus enregistrés');
const G = 'https://guardiens.fr/';
await log('a', null, G, BOT); assert.equal((await row('a')).who, 'robot');
await log('a', U(1), `${G}annonces`, PHONE);
let r = await row('a'); assert.equal(r.who, 'member'); assert.equal(r.user_id, U(1)); assert.equal(r.occurrences, 2); assert.equal(r.url, `${G}annonces`);
await log('a', U(2), `${G}search`, PHONE); r = await row('a'); assert.equal(r.people.length, 2); assert.equal(r.user_id, U(2));
await db.exec(`UPDATE public.error_logs SET last_seen_at = now() - interval '1 minute', last_person_at = now() - interval '1 minute' WHERE fingerprint = 'a'`);
await log('a', null, `${G}robot`, BOT); r = await row('a');
assert.equal(r.who, 'member'); assert.equal(r.url, `${G}search`); assert.equal(r.occurrences, 4); assert.ok(Date.now() - new Date(r.last_person_at) > 50_000); ok.push('une personne l\'emporte sur un robot, dans les deux sens');
await log('equipe', U(90), `${G}admin`, PHONE); assert.equal((await row('equipe')).who, 'team');
await log('visiteur', null, G, PHONE); assert.equal((await row('visiteur')).who, 'visitor');
await log('cubot', null, G, 'Mozilla/5.0 (Linux; Android 11; CUBOT NOTE 20) Chrome/120'); assert.equal((await row('cubot')).who, 'visitor');
await log('service', null, null, null); assert.equal((await row('service')).who, 'service');
await log('refus', U(1), G, PHONE, 'error', { pg_hint: 'duplicate_small_mission' }); assert.equal((await row('refus')).who, 'outside');
await log('bot2', null, G, BOT); ok.push('membre, visiteur, service, équipe, robot, hors du site');

const n = async (f) => (await one(`SELECT public.${f}() v`)).v;
assert.equal((await n('admin_menu_badges')).errors, 5); assert.equal((await n('admin_human_queues')).count, 5); assert.equal(await n('admin_site_health'), 5); ok.push('pastille, vue d\'ensemble et santé : personnes et service');

await db.exec(`UPDATE public.error_logs SET last_seen_at = now() - interval '15 days' WHERE fingerprint IN ('bot2', 'visiteur', 'equipe')`);
assert.equal((await one('SELECT public.close_quiet_errors() v')).v, 1);
assert.match((await row('bot2')).admin_notes, /14 jours/); assert.equal((await row('visiteur')).resolved_at, null); assert.equal((await row('equipe')).resolved_at, null); ok.push('robots clos après 14 jours, personnes et équipe gardées');

await as(U(1)); await assert.rejects(db.query('SELECT public.admin_error_board()'), /ADMIN_ONLY/);
await db.query(`UPDATE public.error_logs SET last_person_at = now() - interval '30 minutes' WHERE fingerprint = 'a'`);
await db.query(`INSERT INTO public.analytics_events VALUES ($1, 'page_view', now() - interval '30 minutes'), ($1, 'page_view', now() - interval '20 minutes'), ($1, 'page_view', now() - interval '10 minutes'), ($1, 'home_click', now()), ($2, 'page_view', now())`, [U(2), U(1)]);
await as(U(90)); const b = await n('admin_error_board'); const a = b.rows.find((x) => x.fingerprint === 'a');
assert.equal(a.pages_after, 2); assert.equal(a.member.first_name, 'Camille'); assert.equal(a.people_count, 2); assert.equal(a.people, undefined);
assert.equal(b.month.members, 2); assert.equal(b.month.errors, 2); assert.equal(b.closed_total, 2); assert.ok(b.month.peak.errors >= 1); ok.push('page : membre, suite de la visite, bilan du mois');
await db.exec('SET ROLE anon'); await assert.rejects(db.query('SELECT public.admin_error_board()'), /permission denied/); await db.exec('RESET ROLE'); ok.push('page fermée au public');
console.log(ok.map((p) => `ok  ${p}`).join('\n')); await db.close?.();
