// Test SQL du lot RGPD4 : un an après un effacement, l'adresse disparaît, les dates restent.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
const db = new PGlite();
await db.exec(`
  CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role; CREATE SCHEMA cron;
  CREATE TABLE cron.job(jobname text, schedule text, command text);
  CREATE FUNCTION cron.schedule(a text, b text, c text) RETURNS bigint LANGUAGE sql AS $$ INSERT INTO cron.job VALUES (a,b,c); SELECT 1::bigint $$;
  CREATE FUNCTION cron.unschedule(a text) RETURNS boolean LANGUAGE sql AS $$ DELETE FROM cron.job WHERE jobname=a; SELECT true $$;
  CREATE TABLE legal_document_versions(document text, version text, published_on date, effective_on date, requires_reaccept boolean, PRIMARY KEY(document,version));
  CREATE TABLE profiles(email text, account_status text);
  INSERT INTO profiles VALUES ('Revenue@x.fr','active');
  CREATE TABLE account_deletion_requests(id int, requested_at timestamptz NOT NULL, processed_at timestamptz, cancelled_at timestamptz, status text, requester_email text, notes text);
  INSERT INTO account_deletion_requests VALUES
   (1, now()-interval '401 days', now()-interval '400 days', NULL, 'completed', 'Vieux@x.fr', 'appelle Paul'),
   (2, now()-interval '361 days', now()-interval '360 days', NULL, 'completed', 'recent@x.fr', NULL),
   (3, now()-interval '500 days', NULL, NULL, 'pending', 'attente@x.fr', NULL),
   (4, now()-interval '400 days', now()-interval '400 days', NULL, 'completed', 'revenue@x.fr', NULL),
   (5, now()-interval '500 days', now()-interval '500 days', NULL, 'completed', 'double@x.fr', NULL),
   (6, now()-interval '10 days', now()-interval '10 days', NULL, 'completed', 'double@x.fr', NULL),
   (7, now()-interval '400 days', now()-interval '400 days', NULL, 'completed', 'desinscrit@x.fr', NULL);
  CREATE TABLE suppressed_emails(email text, reason text, created_at timestamptz);
  INSERT INTO suppressed_emails VALUES
   ('vieux@x.fr','account_deleted', now()-interval '400 days'), ('recent@x.fr','account_deleted', now()-interval '360 days'),
   ('attente@x.fr','unsubscribe', now()-interval '500 days'), ('revenue@x.fr','unsubscribe', now()-interval '400 days'),
   ('double@x.fr','account_deleted', now()-interval '500 days'), ('desinscrit@x.fr','unsubscribe', now()-interval '700 days'),
   ('orphelin@x.fr','account_deleted', now()-interval '400 days'), ('membre@x.fr','bounce', now()-interval '900 days');
`);
const sql = readFileSync('scripts/db/a-appliquer/rgpd4.sql', 'utf8');
await db.exec(sql); await db.exec(sql);
assert.equal((await db.query('SELECT count(*)::int n FROM cron.job')).rows[0].n, 1, 'une seule tâche');
assert.equal((await db.query("SELECT has_function_privilege('authenticated','purge_erasure_proofs(interval)','EXECUTE') a")).rows[0].a, false);
// Une durée plus courte demandée par erreur est ramenée à un an.
assert.equal((await db.query("SELECT purge_erasure_proofs(interval '1 day') n")).rows[0].n, 4);
const req = (await db.query('SELECT * FROM account_deletion_requests ORDER BY id')).rows;
assert.deepEqual(req.map((r) => r.requester_email), [null, 'recent@x.fr', 'attente@x.fr', null, null, 'double@x.fr', null]);
assert.equal(req[0].notes, null); assert.ok(req[0].processed_at && req[0].requested_at && req[0].status === 'completed');
assert.deepEqual((await db.query('SELECT email FROM suppressed_emails ORDER BY 1')).rows.map((r) => r.email), ['attente@x.fr', 'double@x.fr', 'membre@x.fr', 'recent@x.fr', 'revenue@x.fr']);
assert.equal((await db.query('SELECT purge_erasure_proofs() n')).rows[0].n, 0, 'rejeu sans effet');
console.log('RGPD4 : contrôles au vert.');
