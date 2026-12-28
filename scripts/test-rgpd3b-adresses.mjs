// Test SQL du lot RGPD3b : clés techniques, signaux, jetons en double, effacement sans compte.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
const db = new PGlite();
const A = '10000000-0000-0000-0000-000000000001', B = '10000000-0000-0000-0000-000000000002', C = '10000000-0000-0000-0000-0000000000a2', R = '20000000-0000-0000-0000-000000000003';
const tech = (id) => `deleted+${id}@guardiens.invalid`;
await db.exec(`
  CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
  CREATE TABLE profiles(id uuid PRIMARY KEY, email text, account_status text);
  INSERT INTO profiles VALUES ('${A}','${tech(A)}','deleted'),('${B}','${tech(B)}','deleted'),('${C}','bob@x.fr','active');
  CREATE TABLE account_deletion_requests(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, requester_email text, status text);
  INSERT INTO account_deletion_requests(id,user_id,requester_email,status) VALUES (gen_random_uuid(),'${A}','Ana+test@x.fr','completed'),(gen_random_uuid(),'${B}','bob@x.fr','completed'),('${R}',NULL,'sans@x.fr','completed');
  CREATE TABLE email_send_log(recipient_email text, metadata jsonb);
  CREATE TABLE mass_email_sends(mass_email_id int, recipient_email text, UNIQUE(mass_email_id, recipient_email));
  CREATE TABLE mass_emails(dedupe_key text);
  CREATE TABLE email_deferred_queue(recipient_email text, status text, last_error text, idempotency_key text);
  CREATE TABLE email_unsubscribe_tokens(email text UNIQUE, used_at text);
  CREATE TABLE error_logs(user_email text);
  CREATE TABLE email_cap_bypass_log(recipient_email text);
  CREATE TABLE email_idempotency_hits(recipient_email text NOT NULL, idempotency_key text NOT NULL);
  CREATE TABLE admin_message_logs(recipient_email text);
  CREATE TABLE admin_signals(metadata jsonb);
  INSERT INTO email_send_log VALUES ('${tech(A)}','{"idempotency_key":"account-deleted-ana+test@x.fr-2026"}'),('ANA+test@x.fr',NULL),('sans@x.fr','{}'),('bob@x.fr','{"k":"bob@x.fr"}'),('mariana+test@x.fr','{"k":"mariana+test@x.fr"}');
  INSERT INTO mass_email_sends VALUES (1,'ana+test@x.fr'); INSERT INTO mass_emails VALUES ('relance:ana+test@x.fr'),('relance:mariana+test@x.fr');
  INSERT INTO email_deferred_queue VALUES ('ana+test@x.fr','pending','refus ana+test@x.fr','j-ana+test@x.fr'),('${tech(A)}','sent',NULL,'k-ana+test@x.fr');
  INSERT INTO email_unsubscribe_tokens VALUES ('ana+test@x.fr','origine'),('${tech(A)}',NULL);
  INSERT INTO error_logs VALUES ('ana+test@x.fr'); INSERT INTO email_cap_bypass_log VALUES ('ana+test@x.fr');
  INSERT INTO email_idempotency_hits VALUES ('ana+test@x.fr','x-ana+test@x.fr'); INSERT INTO admin_message_logs VALUES ('ana+test@x.fr');
  INSERT INTO admin_signals VALUES ('{"owner_email":"Ana+Test@x.fr","n":2}'),('{"email":"mariana+test@x.fr"}'),('{"email":"ana+test@x.fr.com"}');
`);
const sql = readFileSync('scripts/db/a-appliquer/rgpd3b.sql', 'utf8');
const all = async (t) => JSON.stringify((await db.query(`SELECT * FROM ${t}`)).rows).toLowerCase();
const T = ['email_send_log','mass_email_sends','mass_emails','email_deferred_queue','email_unsubscribe_tokens','error_logs','email_cap_bypass_log','email_idempotency_hits','admin_message_logs','admin_signals'];
let avant;
for (const tour of [1, 2]) {
  await db.exec(sql);
  for (const t of T) {
    const s = await all(t);
    assert.doesNotMatch(s, /(?<![a-z])ana\+test@x\.fr(?!\.)/, `${t} garde l'adresse (tour ${tour})`);
    assert.ok(!s.includes('sans@x.fr'), `${t} garde l'effacement sans compte`);
  }
  const etat = JSON.stringify(await Promise.all(T.map(all)));
  if (avant) assert.equal(etat, avant, 'rejeu sans effet');
  avant = etat;
}
const log = await all('email_send_log');
assert.ok(log.includes(tech(R)) && log.includes('bob@x.fr') && log.includes('mariana+test@x.fr'));
const sig = await all('admin_signals');
assert.ok(sig.includes('mariana+test@x.fr') && sig.includes('ana+test@x.fr.com') && sig.includes('"n":2'));
const tok = (await db.query('SELECT * FROM email_unsubscribe_tokens')).rows;
assert.deepEqual(tok, [{ email: tech(A), used_at: 'origine' }]);
assert.equal((await db.query(`SELECT count(*)::int n FROM email_deferred_queue WHERE status='cancelled'`)).rows[0].n, 1);
const p = (await db.query(`SELECT has_function_privilege('anon',f,'EXECUTE') a, has_function_privilege('authenticated',f,'EXECUTE') b, has_function_privilege('service_role',f,'EXECUTE') c FROM (SELECT 'public.anonymize_account_email_logs(uuid,text,text)' f) x`)).rows[0];
assert.deepEqual(p, { a: false, b: false, c: true });
console.log('RGPD3b : contrôles au vert.');
