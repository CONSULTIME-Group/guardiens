// Test SQL du lot RGPD3 (24/12/2026) : l'effacement d'un compte anonymise aussi
// l'adresse email dans les journaux d'envoi, le rattrapage est borné aux comptes
// anonymisés dont l'adresse n'est pas redevenue active.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
const db = new PGlite();

const uD1 = '10000000-0000-0000-0000-000000000001'; // effacé, adresse jamais réutilisée
const uD2 = '10000000-0000-0000-0000-000000000002'; // effacé, adresse reprise depuis
const uA = '10000000-0000-0000-0000-0000000000a2'; // compte actif qui a repris bob@x.fr

await db.exec(`
  SET check_function_bodies = off;
  CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
  GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

  CREATE TABLE profiles(id uuid PRIMARY KEY, email text, account_status text);
  INSERT INTO profiles VALUES
    ('${uD1}', 'deleted+${uD1}@guardiens.invalid', 'deleted'),
    ('${uD2}', 'deleted+${uD2}@guardiens.invalid', 'deleted'),
    ('${uA}',  'bob@x.fr', 'active');

  CREATE TABLE account_deletion_requests(user_id uuid, requester_email text, status text);
  INSERT INTO account_deletion_requests VALUES
    ('${uD1}', 'alice@x.fr', 'completed'),
    ('${uD2}', 'bob@x.fr',   'completed');

  CREATE TABLE email_send_log(recipient_email text, created_at timestamptz DEFAULT now());
  CREATE TABLE mass_email_sends(recipient_email text);
  CREATE TABLE email_deferred_queue(recipient_email text, status text, last_error text);
  CREATE TABLE email_unsubscribe_tokens(email text);
  CREATE TABLE error_logs(user_email text);
  CREATE TABLE email_cap_bypass_log(recipient_email text);
  CREATE TABLE email_idempotency_hits(recipient_email text);

  -- alice (compte effacé uD1) : une ligne dans chaque journal.
  INSERT INTO email_send_log(recipient_email) VALUES ('alice@x.fr'), ('ALICE@X.FR');
  INSERT INTO mass_email_sends VALUES ('alice@x.fr');
  INSERT INTO email_deferred_queue VALUES ('alice@x.fr', 'queued', NULL), ('alice@x.fr', 'sent', NULL);
  INSERT INTO email_unsubscribe_tokens VALUES ('alice@x.fr');
  INSERT INTO error_logs VALUES ('alice@x.fr');
  INSERT INTO email_cap_bypass_log VALUES ('alice@x.fr');
  INSERT INTO email_idempotency_hits VALUES ('alice@x.fr');

  -- bob : adresse reprise par un compte actif (uA). Le rattrapage doit l'éviter.
  INSERT INTO email_send_log(recipient_email) VALUES ('bob@x.fr');
  INSERT INTO mass_email_sends VALUES ('bob@x.fr');

  -- carol : compte jamais effacé, ne doit jamais être touché.
  INSERT INTO email_send_log(recipient_email) VALUES ('carol@x.fr');
`);

// Exécute le lot (crée les deux fonctions + lance le rattrapage).
await db.exec(readFileSync('scripts/db/a-appliquer/rgpd3.sql', 'utf8'));

const one = async (sql) => (await db.query(sql)).rows[0];
const count = async (sql) => Number((await one(sql)).n);

// 1. Rattrapage : toutes les lignes d'alice portent l'adresse technique de son compte.
assert.equal(await count(
  `SELECT count(*) n FROM email_send_log WHERE lower(recipient_email)='alice@x.fr'`), 0,
  'email_send_log garde encore alice en clair');
assert.equal(await count(
  `SELECT count(*) n FROM email_send_log WHERE recipient_email='deleted+${uD1}@guardiens.invalid'`), 2,
  'email_send_log mal anonymisé (casse comprise)');
for (const [t, c] of [['mass_email_sends','recipient_email'],['email_unsubscribe_tokens','email'],
    ['error_logs','user_email'],['email_cap_bypass_log','recipient_email'],['email_idempotency_hits','recipient_email']]) {
  assert.equal(await count(`SELECT count(*) n FROM ${t} WHERE lower(${c})='alice@x.fr'`), 0,
    `${t} garde alice en clair`);
}

// 2. Un email encore en attente part à la corbeille, puis est anonymisé.
assert.equal(await count(
  `SELECT count(*) n FROM email_deferred_queue WHERE status='cancelled' AND recipient_email='deleted+${uD1}@guardiens.invalid'`), 1,
  'email en attente ni annulé ni anonymisé');
assert.equal(await count(
  `SELECT count(*) n FROM email_deferred_queue WHERE lower(recipient_email)='alice@x.fr'`), 0,
  'email_deferred_queue garde alice en clair');

// 3. Garde anti-réutilisation : bob a été repris par un compte actif, ses journaux restent intacts.
assert.equal(await count(
  `SELECT count(*) n FROM email_send_log WHERE recipient_email='bob@x.fr'`), 1,
  'le rattrapage a écrasé les journaux d\'une adresse réutilisée');

// 4. Un compte jamais effacé n'est pas touché.
assert.equal(await count(
  `SELECT count(*) n FROM email_send_log WHERE recipient_email='carol@x.fr'`), 1,
  'carol (jamais effacée) a été modifiée');

// 5. La fonction d'effacement appelle bien le helper.
assert.ok((await one(
  `SELECT position('anonymize_account_email_logs' IN pg_get_functiondef('public.anonymize_user_account(uuid,text)'::regprocedure)) > 0 AS ok`)).ok,
  'anonymize_user_account n\'appelle pas le helper');

// 6. Le helper reste réservé au service (ni anon ni authenticated).
const priv = await one(
  `SELECT has_function_privilege('anon','public.anonymize_account_email_logs(uuid,text,text)','EXECUTE') a,
          has_function_privilege('authenticated','public.anonymize_account_email_logs(uuid,text,text)','EXECUTE') b`);
assert.ok(!priv.a && !priv.b, 'le helper est exécutable par un membre ou un visiteur');

// 7. Idempotent : un second passage ne change rien et n'échoue pas.
await db.exec(readFileSync('scripts/db/a-appliquer/rgpd3.sql', 'utf8'));
assert.equal(await count(
  `SELECT count(*) n FROM email_send_log WHERE recipient_email='deleted+${uD1}@guardiens.invalid'`), 2,
  'le second passage a modifié les compteurs');

// 8. Le helper no-ope sur une adresse vide ou sans arobase.
await db.query(`SELECT public.anonymize_account_email_logs('${uA}', NULL, 'x@guardiens.invalid')`);
await db.query(`SELECT public.anonymize_account_email_logs('${uA}', 'sans-arobase', 'x@guardiens.invalid')`);
assert.equal(await count(`SELECT count(*) n FROM email_send_log WHERE recipient_email='bob@x.fr'`), 1,
  'le helper a agi sur une adresse invalide');

console.log('RGPD3 : 8 contrôles au vert.');
