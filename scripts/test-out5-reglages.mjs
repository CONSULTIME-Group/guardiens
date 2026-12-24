// Test SQL du lot OUT5 (24/12/2026) : réglages tracés, vitesse, messagerie sans l'équipe, affinité, journal, fin des instantanés.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
const db = new PGlite();
const ADMIN = '00000000-0000-0000-0000-000000000099';
const u = (n) => `10000000-0000-0000-0000-0000000000${String(n).padStart(2, '0')}`;
await db.exec(`
  CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role; CREATE SCHEMA auth; CREATE SCHEMA cron;
  GRANT USAGE ON SCHEMA auth, public TO anon, authenticated, service_role;
  CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('fixture.uid', true), '')::uuid $$;
  CREATE TYPE public.app_role AS ENUM ('admin', 'user');
  CREATE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT _user_id = '${ADMIN}' $$;
  CREATE TABLE cron.job(jobid bigint, jobname text, active boolean);
  INSERT INTO cron.job VALUES (1, 'consume-seo-dirty-hourly', true), (2, 'detect-deploy-and-mark-dirty-10min', true), (3, 'autre', true);
  CREATE FUNCTION cron.alter_job(job_id bigint, active boolean) RETURNS void LANGUAGE sql AS $$ UPDATE cron.job SET active = $2 WHERE jobid = $1 $$;
  CREATE TABLE feature_flags(key text PRIMARY KEY, enabled boolean NOT NULL DEFAULT false, description text, updated_at timestamptz DEFAULT now(), updated_by uuid, applies_since timestamptz, value_int int);
  ALTER TABLE feature_flags ENABLE ROW LEVEL SECURITY; GRANT SELECT, UPDATE ON feature_flags TO authenticated;
  CREATE POLICY lecture ON feature_flags FOR SELECT USING (true);
  CREATE POLICY "Seuls les admins peuvent modifier les flags" ON feature_flags FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));
  INSERT INTO feature_flags(key, enabled, value_int) VALUES ('admin_signals_active', true, NULL), ('sorties', true, NULL), ('affinity_min_common_criteria', true, 2), ('affinity_min_score_percent', true, 35);
  CREATE TABLE admin_action_logs(id uuid DEFAULT gen_random_uuid(), admin_id uuid, action text, target_type text, target_id uuid, note text, metadata jsonb, created_at timestamptz DEFAULT now());
  CREATE TABLE profiles(id uuid PRIMARY KEY, first_name text); INSERT INTO profiles VALUES ('${ADMIN}', 'Jérémie'), ('${u(1)}', 'Owen'), ('${u(2)}', 'Sara'), ('${u(3)}', 'Paul');
  CREATE TABLE user_roles(user_id uuid, role public.app_role); INSERT INTO user_roles VALUES ('${ADMIN}', 'admin');
  CREATE TABLE sits(id uuid PRIMARY KEY, title text, user_id uuid, status text); INSERT INTO sits VALUES ('${u(10)}', 'Maison et chat', '${u(1)}', 'published'), ('${u(11)}', 'Passée', '${u(1)}', 'expired');
  CREATE TABLE applications(sit_id uuid, sitter_id uuid, status text); INSERT INTO applications VALUES ('${u(10)}', '${u(2)}', 'pending'), ('${u(11)}', '${u(2)}', 'pending'), ('${u(10)}', '${u(3)}', 'rejected');
  CREATE TABLE conversations(id uuid PRIMARY KEY, sit_id uuid, owner_id uuid, sitter_id uuid, context_type text);
  CREATE TABLE messages(conversation_id uuid, sender_id uuid, is_system boolean DEFAULT false, created_at timestamptz);
  INSERT INTO conversations VALUES ('${u(20)}', '${u(10)}', '${u(1)}', '${u(2)}', 'sit_application'), ('${u(21)}', '${u(11)}', '${u(1)}', '${u(2)}', 'sit_application'), ('${u(22)}', NULL, '${u(1)}', '${u(3)}', 'sitter_inquiry'),
    ('${u(23)}', NULL, '${ADMIN}', '${u(3)}', NULL), ('${u(24)}', '${u(10)}', '${u(1)}', '${u(3)}', 'sit_application'), ('${u(25)}', NULL, '${u(1)}', '${u(2)}', 'mission_help'), ('${u(26)}', NULL, '${u(1)}', '${u(2)}', 'sitter_inquiry');
  INSERT INTO messages VALUES ('${u(20)}', '${u(1)}', true, now() - interval '9 days'), ('${u(20)}', '${u(2)}', false, now() - interval '8 days'), ('${u(21)}', '${u(2)}', false, now() - interval '8 days'),
    ('${u(22)}', '${u(1)}', false, now() - interval '5 days'), ('${u(23)}', '${ADMIN}', false, now() - interval '5 days'), ('${u(24)}', '${u(3)}', false, now() - interval '6 days'),
    ('${u(25)}', '${u(2)}', false, now() - interval '2 days'), ('${u(25)}', '${u(1)}', false, now() - interval '1 day'), ('${u(26)}', '${u(1)}', false, now() - interval '40 days'), ('${u(26)}', '${u(2)}', false, now() - interval '39 days');
  CREATE TABLE analytics_events(event_type text, created_at timestamptz DEFAULT now(), metadata jsonb);
  INSERT INTO analytics_events(event_type, created_at, metadata) SELECT 'web_vital', now() - interval '1 hour', jsonb_build_object('host', 'guardiens.fr', 'device', 'mobile', 'path', '/', 'metrics', jsonb_build_object('TTFB', jsonb_build_object('value', 1200), 'LCP', jsonb_build_object('value', 3000))) FROM generate_series(1, 50);
  INSERT INTO analytics_events(event_type, created_at, metadata) SELECT 'web_vital', now() - interval '9 days', jsonb_build_object('host', 'guardiens.fr', 'device', 'mobile', 'path', '/', 'metrics', jsonb_build_object('TTFB', jsonb_build_object('value', 400))) FROM generate_series(1, 20);
  INSERT INTO analytics_events(event_type, metadata) VALUES ('web_vital', '{"host":"guardiens.fr","device":"mobile","path":"/admin/x","metrics":{"TTFB":{"value":9000}}}'), ('web_vital', '{"host":"guardiens.fr","device":"desktop","path":"/","metrics":{"TTFB":{"value":9000}}}'),
    ('web_vital', '{"host":"guardiens.fr","device":"mobile","path":"/","metrics":{"FIRST_RESULT":{"value":null}}}'), ('web_vital', '{"host":"guardiens.fr","device":"mobile","path":"/"}'),
    ('affinity_badge_seen', '{"context":"search_listing","score":37}'), ('affinity_badge_seen', '{"context":"search_listing","displayed":true,"score":80}'), ('affinity_badge_seen', '{"context":"search_listing","displayed":false,"score":30,"hidden_reason":"below_threshold"}'),
    ('affinity_badge_seen', '{"context":"search_listing","displayed":false,"score":50,"hidden_reason":"too_few_criteria"}'), ('affinity_badge_seen', '{"context":"search_listing_missing"}');
  CREATE FUNCTION public.admin_tools_summary() RETURNS jsonb LANGUAGE sql STABLE AS $$ SELECT jsonb_build_object('faq', 3,
    'talks', (SELECT jsonb_build_object('started', count(*), 'answered', count(*) FILTER (WHERE n >= 2))
              FROM (SELECT count(DISTINCT sender_id) AS n FROM public.messages
                    WHERE NOT is_system AND created_at > now() - interval '30 days' GROUP BY conversation_id) c)
  ) $$;
  CREATE FUNCTION public.admin_site_health() RETURNS jsonb LANGUAGE plpgsql STABLE AS $$ DECLARE v_seo jsonb; v_renders int; v_allowance int; BEGIN
  -- Rendu SEO : même compte que public.seo_reserve_render
  v_renders := 12;
  v_seo := jsonb_build_object('key', 'seo', 'detail', v_renders,
    'link', '/admin/prerender');

  RETURN jsonb_build_array(v_seo, 'fin'); END $$;
  CREATE TABLE seo_url_outbox(path text PRIMARY KEY); INSERT INTO seo_url_outbox VALUES ('/x');
  CREATE FUNCTION public.enqueue_seo_url(p_path text) RETURNS void LANGUAGE sql AS $$ INSERT INTO seo_url_outbox VALUES (p_path) $$;
  CREATE TABLE admin_signals(signal_type text, resolved_at timestamptz); INSERT INTO admin_signals VALUES ('prerender_monthly_budget_reached', NULL), ('autre', NULL);
`);
const sql = readFileSync(new URL('../drizzle/migrations/0263_out5_reglages.sql', import.meta.url), 'utf8');
assert.equal(readFileSync(new URL('./db/a-appliquer/out5.sql', import.meta.url), 'utf8'), sql);
await db.exec(sql); await db.exec(sql);
const as = async (role, q, p = [], uid = '') => { await db.exec(`SELECT set_config('fixture.uid', '${uid}', false); SET ROLE ${role}`); try { return (await db.query(q, p)).rows; } catch (e) { return e.message; } finally { await db.exec(`RESET ROLE; SELECT set_config('fixture.uid', '', false)`); } };
const admin = (q, p) => as('authenticated', q, p, ADMIN);
const one = async (q) => Object.values((await db.query(q)).rows[0])[0];
const read = async (fn, p) => { const r = await admin(`SELECT public.${fn} r`, p); assert.ok(Array.isArray(r), String(r)); return r[0].r; };
const ok = [];

for (const fn of ["admin_set_setting('sorties', false)", 'admin_speed_overview()', 'admin_messaging_overview()', 'admin_affinity_overview()', 'admin_journal()']) {
  assert.match(String(await as('anon', `SELECT public.${fn}`)), /permission denied/);
  assert.match(String(await as('authenticated', `SELECT public.${fn}`, [], u(1))), /ADMIN_ONLY/);
}
assert.match(String(await admin('SELECT * FROM public.message_openings(now())')), /permission denied/);
ok.push('lectures et réglages réservés à l’équipe');

assert.equal(await one(`SELECT enabled FROM feature_flags WHERE key = 'member_reminders_active'`), true);
await admin(`SELECT public.admin_set_setting('sorties', false, NULL, '  Travaux  ')`);
await admin(`SELECT public.admin_set_setting('sorties', false)`);
await admin(`SELECT public.admin_set_setting('affinity_min_score_percent', NULL, 40)`);
assert.equal(await one(`SELECT enabled FROM feature_flags WHERE key = 'sorties'`), false);
assert.deepEqual((await db.query(`SELECT note, metadata FROM admin_action_logs ORDER BY created_at`)).rows, [
  { note: 'Travaux', metadata: { key: 'sorties', old_value: true, new_value: false } },
  { note: null, metadata: { key: 'affinity_min_score_percent', old_value: 35, new_value: 40 } }]);
for (const [args, err] of [["'affinity_min_score_percent', NULL, 90", /BAD_VALUE/], ["'affinity_min_score_percent', false", /BAD_SETTING/], ["'sorties', NULL, 3", /BAD_VALUE/], ["'sorties'", /BAD_SETTING/], ["'inconnu', true", /UNKNOWN_SETTING/]])
  assert.match(String(await admin(`SELECT public.admin_set_setting(${args})`)), err);
await admin(`UPDATE feature_flags SET enabled = true WHERE key = 'sorties'`);
assert.equal(await one(`SELECT enabled FROM feature_flags WHERE key = 'sorties'`), false);
ok.push('un réglage ne change que par la fonction, avec sa ligne au journal');

const s = await read('admin_speed_overview()');
assert.deepEqual([s.metrics.TTFB, s.metrics.LCP.now, s.days.length, s.pages], [{ n: 50, now: 1200, before: 400 }, 3000, 2, [{ path: '/', n: 50, now: 1200, before: 400 }]]);
ok.push('vitesse : téléphone seulement, hors admin');

const m = await read('admin_messaging_overview()');
assert.deepEqual([m.started, m.answered, m.started_before, m.answered_before, m.median_hours, m.team], [5, 1, 1, 1, 24, { started: 1, answered: 0 }]);
assert.deepEqual(m.kinds, { candidature: { started: 3, answered: 0 }, contact: { started: 1, answered: 0 }, entraide: { started: 1, answered: 1 } });
assert.deepEqual(m.candidates.map((c) => [c.title, c.owner, c.n]), [['Maison et chat', 'Owen', 1]]);
assert.deepEqual(m.contacts.map((c) => [c.from, c.to]), [['Owen', 'Paul']]);
assert.deepEqual((await db.query('SELECT public.admin_tools_summary() r')).rows[0].r, { faq: 3, talks: { started: 5, answered: 1 } });
ok.push('messagerie : l’équipe à part, seules les candidatures en cours attendent, même chiffre dans Outils');

const a = await read('admin_affinity_overview()');
assert.deepEqual(a, { shown: 2, reasons: { below_threshold: 1, too_few_criteria: 1 }, scores: { 30: 1, 37: 1 }, min_criteria: 2, min_score: 40 });
ok.push('affinité : affichés, masqués et leur raison');

await db.exec(`INSERT INTO admin_action_logs(admin_id, action, target_type, target_id, metadata, created_at) VALUES ('${ADMIN}', 'member_set_aside', 'profile', '${u(2)}', '{}', now() - interval '2 days'), ('${ADMIN}', 'gdpr_account_erasure', 'profile', NULL, '{"email":"x@y.fr"}', now() - interval '200 days')`);
const jr = await read('admin_journal()');
assert.deepEqual([jr.total, jr.last_90_days, jr.rows.find((r) => r.action === 'member_set_aside').name], [4, 3, 'Sara']);
assert.ok(!JSON.stringify(jr).includes('x@y.fr'));
assert.deepEqual((await read(`admin_journal('SARA')`)).total, 1);
assert.equal((await read(`admin_journal('sorties travaux')`)).rows[0].new_value, false);
ok.push('journal : noms, recherche, aucune adresse');

const [h, fin] = await one('SELECT public.admin_site_health()');
assert.deepEqual([h.key, h.state, h.link, fin], ['speed', 'alert', '/admin/diagnostics', 'fin']);
assert.match(h.detail, /1,2 s/);
await db.exec(`UPDATE analytics_events SET metadata = jsonb_set(metadata, '{metrics,TTFB,value}', '300') WHERE created_at < now() - interval '30 minutes' AND created_at > now() - interval '2 hours'`);
assert.deepEqual((await one('SELECT public.admin_site_health()'))[0], { key: 'speed', label: 'Vitesse', state: 'ok', detail: '0,3 s de réponse du serveur au téléphone', link: '/admin/diagnostics' });
await db.exec(`SELECT public.enqueue_seo_url('/y')`);
assert.equal(Number(await one('SELECT count(*) FROM seo_url_outbox')), 0);
assert.deepEqual((await db.query('SELECT jobid::int FROM cron.job WHERE active')).rows, [{ jobid: 3 }]);
assert.equal(Number(await one('SELECT count(*) FROM admin_signals WHERE resolved_at IS NULL')), 1);
ok.push('voyant de vitesse, plus aucune demande d’instantané');
for (const l of ok) console.log('ok', l);
