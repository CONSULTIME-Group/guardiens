// Lot RGPD6 : mesure gardée 13 mois, lien coupé à l'effacement d'un compte, membres actifs intacts.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
const db = new PGlite();
const E = '10000000-0000-4000-8000-000000000002'; // effacé
const A = '10000000-0000-4000-8000-000000000003'; // actif
await db.exec(`
  CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role; CREATE SCHEMA auth; CREATE SCHEMA cron;
  CREATE TABLE cron.job(jobname text, schedule text, command text);
  CREATE FUNCTION cron.schedule(a text, b text, c text) RETURNS bigint LANGUAGE sql AS $$ INSERT INTO cron.job VALUES (a,b,c); SELECT 1::bigint $$;
  CREATE FUNCTION cron.unschedule(a text) RETURNS boolean LANGUAGE sql AS $$ DELETE FROM cron.job WHERE jobname=a; SELECT true $$;
  CREATE TABLE legal_document_versions(document text, version text, published_on date, effective_on date, requires_reaccept boolean, PRIMARY KEY(document,version));
  CREATE TABLE auth.users(id uuid PRIMARY KEY, encrypted_password text, phone text, raw_user_meta_data jsonb, raw_app_meta_data jsonb);
  CREATE TABLE auth.identities(user_id uuid, provider text, identity_data jsonb);
  CREATE TABLE profiles(id uuid PRIMARY KEY, account_status text, helps_with text, certifications text[]);
  CREATE TABLE moderation_logs(user_id uuid); CREATE TABLE push_subscriptions(user_id uuid); CREATE TABLE volunteer_availability(user_id uuid);
  CREATE TABLE small_missions(user_id uuid, latitude numeric, longitude numeric, photos text[]);
  CREATE TABLE analytics_events(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, event_type text, source text, metadata jsonb, created_at timestamptz DEFAULT now());
  CREATE TABLE email_campaign_events(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, utm_campaign text, created_at timestamptz DEFAULT now());
`);
for (const [id, statut] of [[E, 'deleted'], [A, 'active']]) {
  await db.query('INSERT INTO auth.users VALUES ($1,null,null,$2,$2)', [id, {}]);
  await db.query('INSERT INTO profiles VALUES ($1,$2)', [id, statut]);
  await db.query(`INSERT INTO analytics_events(user_id,event_type,source,metadata) VALUES ($1,'page_view','/','{"visit_id":"v1"}'), ($1,'page_view','/annonces',null), (null,'onboarding_started',null,$2), ($1,'onboarding_abandoned',null,$3)`,
    [id, { user_id: id, role: 'owner' }, { user_id_hint: id, etape: 2 }]);
  await db.query(`INSERT INTO email_campaign_events(user_id,utm_campaign) VALUES ($1,'noel')`, [id]);
}
const sql = readFileSync('scripts/db/a-appliquer/rgpd6.sql', 'utf8');
assert.equal(sql, readFileSync('drizzle/migrations/0278_rgpd6_mesure.sql', 'utf8'), 'les deux exemplaires sont identiques');
await db.exec(sql); await db.exec(sql);
const q = async (s, p) => (await db.query(s, p)).rows;
const lignes = (id) => q('SELECT user_id, event_type, metadata FROM analytics_events WHERE user_id=$1 OR metadata::text LIKE $2 ORDER BY 2', [id, `%${id}%`]);
assert.deepEqual((await q('SELECT jobname FROM cron.job')).map((r) => r.jobname), ['purge-analytics-events-daily'], 'une seule tâche');
for (const r of ['anon', 'authenticated']) for (const f of ['erase_account_leftovers(uuid)', 'purge_analytics_events(integer,interval)'])
  assert.equal((await q(`SELECT has_function_privilege('${r}','${f}','EXECUTE') a`))[0].a, false, `${r} ${f}`);

// Effacement : plus aucune trace de l'identifiant, aucune visite perdue, membre actif intact.
const actif = JSON.stringify(await lignes(A));
await assert.rejects(q('SELECT erase_account_leftovers($1)', [A]), /compte actif ou inconnu/);
const [r] = await q(readFileSync('scripts/db/a-appliquer/rgpd6-rattrapage.sql', 'utf8'));
assert.deepEqual([r.comptes, r.lignes_detachees].map(Number), [1, 3]);
assert.equal((await lignes(E)).length, 0);
assert.equal((await q('SELECT count(*)::int n FROM email_campaign_events WHERE user_id=$1', [E]))[0].n, 0);
assert.equal((await q('SELECT count(*)::int n FROM analytics_events'))[0].n, 8, 'les visites restent comptées');
assert.equal((await q(`SELECT count(*)::int n FROM analytics_events WHERE metadata = '{"role":"owner"}'`))[0].n, 1, 'le reste du détail est gardé');
assert.equal(JSON.stringify(await lignes(A)), actif, 'membre actif intact');

// Purge : 13 mois, par paquets, plancher tenu.
await db.exec(`DELETE FROM analytics_events; DELETE FROM email_campaign_events;
  INSERT INTO analytics_events(event_type,created_at) SELECT 'vieux', now()-interval '14 months' FROM generate_series(1,5);
  INSERT INTO analytics_events(event_type,created_at) VALUES ('garde', now()-interval '12 months'), ('garde', now());
  INSERT INTO email_campaign_events(created_at) VALUES (now()-interval '14 months'), (now()-interval '12 months');`);
assert.equal((await q("SELECT purge_analytics_events(2, interval '1 day') n"))[0].n, 3, 'deux visites et un clic');
assert.equal((await q("SELECT purge_analytics_events(20000, interval '1 day') n"))[0].n, 3);
assert.deepEqual((await q('SELECT event_type FROM analytics_events')).map((x) => x.event_type), ['garde', 'garde']);
assert.equal((await q('SELECT count(*)::int n FROM email_campaign_events'))[0].n, 1);
assert.equal((await q('SELECT purge_analytics_events() n'))[0].n, 0, 'rejeu sans effet');
await db.close();
console.log('RGPD6 : mesure gardée 13 mois, lien coupé à l\'effacement, membres actifs intacts.');
