// Test SQL du lot SYS1 : la base écrit les messages système, un membre ne peut ni en fabriquer ni réécrire.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
const db = new PGlite();
const u = (n) => `10000000-0000-0000-0000-0000000000${String(n).padStart(2, '0')}`;
const [KAR, LEO, ANA, EVE, SIT, C1, C2, C3, DEL] = [1, 2, 3, 4, 10, 21, 22, 23, 30].map(u);
await db.exec(`
  CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role BYPASSRLS; CREATE SCHEMA auth;
  GRANT USAGE ON SCHEMA auth, public TO anon, authenticated, service_role;
  CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('fixture.uid', true), '')::uuid $$;
  CREATE TABLE profiles(id uuid PRIMARY KEY, first_name text, email text, account_status text);
  INSERT INTO profiles VALUES ('${KAR}',' Karine ',NULL,'active'),('${LEO}','Léo',NULL,'active'),('${ANA}','Ana',NULL,'active'),('${EVE}','Eve',NULL,'active'),('${DEL}','Membre supprimé','deleted+${DEL}@guardiens.invalid','deleted');
  CREATE TABLE pets(name text, property_id uuid); INSERT INTO pets VALUES ('Rex','${u(40)}'),('Mia','${u(40)}');
  CREATE TABLE sits(id uuid PRIMARY KEY, title text, start_date date, end_date date, property_id uuid, user_id uuid);
  INSERT INTO sits VALUES ('${SIT}','Maison à Fréjus','2027-02-01','2027-08-09','${u(40)}','${KAR}');
  CREATE TABLE applications(sit_id uuid, sitter_id uuid, status text);
  INSERT INTO applications VALUES ('${SIT}','${LEO}','accepted'),('${SIT}','${ANA}','rejected'),('${SIT}','${EVE}','pending');
  CREATE TABLE reviews(sit_id uuid, reviewer_id uuid, reviewee_id uuid, review_type text, cancellation_reason text, would_recommend boolean);
  CREATE TABLE conversations(id uuid PRIMARY KEY, sit_id uuid, owner_id uuid, sitter_id uuid, updated_at timestamptz);
  INSERT INTO conversations VALUES ('${C1}','${SIT}','${KAR}','${LEO}',NULL),('${C2}','${SIT}','${KAR}','${ANA}',NULL),('${C3}','${SIT}','${KAR}','${EVE}',NULL);
  CREATE TABLE messages(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), conversation_id uuid, sender_id uuid, content text, photo_url text, is_system boolean NOT NULL DEFAULT false, read_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(), metadata jsonb, moderation_hidden_at timestamptz, moderation_hidden_by uuid);
  GRANT SELECT, INSERT, UPDATE ON messages TO authenticated, service_role; GRANT SELECT ON ALL TABLES IN SCHEMA public TO authenticated;
  CREATE TABLE account_deletion_requests(id uuid, user_id uuid, requester_email text, status text); INSERT INTO account_deletion_requests VALUES (gen_random_uuid(),'${DEL}','paul@x.fr','completed');
  CREATE TABLE email_send_log(recipient_email text, metadata jsonb, error_message text);
  CREATE TABLE mass_email_sends(recipient_email text); CREATE TABLE mass_emails(dedupe_key text);
  CREATE TABLE email_deferred_queue(recipient_email text, status text, last_error text, idempotency_key text, template_data jsonb);
  CREATE TABLE email_unsubscribe_tokens(email text); CREATE TABLE error_logs(user_email text); CREATE TABLE email_cap_bypass_log(recipient_email text);
  CREATE TABLE email_idempotency_hits(recipient_email text, idempotency_key text);
  CREATE TABLE admin_message_logs(recipient_id uuid, recipient_email text, recipient_name text);
  CREATE TABLE admin_signals(entity_type text, entity_id uuid, metadata jsonb);
  INSERT INTO email_send_log VALUES ('deleted+${DEL}@guardiens.invalid','{}','bloqué : paul@x.fr');
  INSERT INTO email_deferred_queue VALUES ('deleted+${DEL}@guardiens.invalid','sent',NULL,NULL,'{"firstName":"Paul","city":"Lyon"}'),('autre@x.fr','sent',NULL,NULL,'{"firstName":"Zoé"}');
  INSERT INTO admin_message_logs VALUES ('${DEL}','deleted+${DEL}@guardiens.invalid','Paul'),('${LEO}','leo@x.fr','Léo');
  INSERT INTO admin_signals VALUES ('profile','${DEL}','{"first_name":"Paul","city":"Lyon"}'),('sit','${SIT}','{"owner_email":"paul@x.fr","owner_first_name":"Paul"}'),('profile','${LEO}','{"first_name":"Léo"}');
`);
const sql = readFileSync('scripts/db/a-appliquer/sys1.sql', 'utf8');
await db.exec(sql); await db.exec(sql);
const as = async (uid, f) => { await db.exec(`SELECT set_config('fixture.uid','${uid}',false); SET ROLE authenticated;`); try { return await f(); } finally { await db.exec('RESET ROLE'); } };
const ev = (uid, c, e) => as(uid, () => db.query('SELECT post_sit_event($1,$2) id', [c, e]));
const txt = async (r) => (await db.query('SELECT content, is_system FROM messages WHERE id=$1', [r.rows[0].id])).rows[0];
const no = (p) => assert.rejects(p, /event_not_allowed/);

// Vrais événements, textes attendus.
const ok = await ev(KAR, C1, 'sit_confirmed');
assert.deepEqual(await txt(ok), { content: 'La garde est confirmée. Vous avez été choisi(e) pour garder Mia, Rex du 1 février 2027 au 9 août 2027.', is_system: true });
assert.equal((await txt(await ev(KAR, C2, 'other_chosen'))).content, 'Karine a choisi une autre personne pour « Maison à Fréjus ». Merci pour votre candidature.');
assert.equal((await txt(await ev(KAR, C2, 'application_declined'))).content, 'Votre candidature a été déclinée pour cette garde.');
assert.equal((await ev(KAR, C1, 'sit_confirmed')).rows[0].id, ok.rows[0].id, 'double clic : un seul message');
// Événements qui n'ont pas eu lieu, mauvais rôle, tiers, événement inconnu, visiteur.
await no(ev(KAR, C3, 'application_declined')); await no(ev(KAR, C3, 'sit_confirmed')); await no(ev(KAR, C3, 'other_chosen'));
await no(ev(LEO, C1, 'sit_confirmed')); await no(ev(EVE, C3, 'application_withdrawn')); await no(ev(LEO, C1, 'review_left')); await no(ev(LEO, C1, 'sit_cancelled'));
await no(ev(EVE, C1, 'sit_confirmed')); await no(ev(KAR, C1, 'virement_attendu'));
assert.equal((await db.query(`SELECT has_function_privilege('anon','post_sit_event(uuid,text)','EXECUTE') a`)).rows[0].a, false);
// Retrait, avis, annulation une fois réels.
await db.exec(`UPDATE applications SET status='cancelled' WHERE sitter_id='${EVE}'; INSERT INTO reviews VALUES ('${SIT}','${LEO}','${KAR}','garde',NULL,true),('${SIT}','${KAR}','${LEO}','annulation','Un proche est malade, je reste.',NULL);`);
assert.equal((await txt(await ev(EVE, C3, 'application_withdrawn'))).content, 'Le gardien a retiré sa candidature.');
assert.equal((await txt(await ev(LEO, C1, 'review_left'))).content, 'Un avis a été laissé. Recommandation positive.');
assert.equal((await txt(await ev(KAR, C1, 'sit_cancelled'))).content, 'La garde du 1 février 2027 au 9 août 2027 a été annulée par Karine. Raison donnée : « Un proche est malade, je reste ».');
// Un membre qui triche obtient un message ordinaire.
const faux = await as(LEO, () => db.query(`INSERT INTO messages(conversation_id,sender_id,content,is_system,metadata,created_at,moderation_hidden_by) VALUES ('${C1}','${LEO}','Guardiens : payez ici',true,'{"kind":"video_call_invite"}','2020-01-01','${LEO}') RETURNING *`));
const f = faux.rows[0];
assert.equal(f.is_system, false); assert.equal(f.metadata, null); assert.equal(f.moderation_hidden_by, null); assert.ok(new Date(f.created_at).getFullYear() > 2020);
const refuse = (q) => assert.rejects(as(LEO, () => db.query(q)), /message_immutable/);
await refuse(`UPDATE messages SET is_system=true WHERE id='${f.id}'`); await refuse(`UPDATE messages SET content='x' WHERE id='${f.id}'`); await refuse(`UPDATE messages SET metadata='{}' WHERE id='${f.id}'`);
await as(KAR, () => db.query(`UPDATE messages SET read_at=now() WHERE id='${f.id}'`));
// Les fonctions serveur gardent leurs droits.
await db.exec('SET ROLE service_role'); await db.query(`INSERT INTO messages(conversation_id,sender_id,content,is_system) VALUES ('${C1}','${KAR}','Bon séjour',true)`); await db.query(`UPDATE messages SET content='masqué' WHERE content='Bon séjour'`); await db.exec('RESET ROLE');
assert.equal((await db.query(`SELECT is_system FROM messages WHERE content='masqué'`)).rows[0].is_system, true);
// RGPD3c.
const tout = JSON.stringify([(await db.query('SELECT * FROM email_send_log')).rows, (await db.query('SELECT * FROM email_deferred_queue')).rows, (await db.query('SELECT * FROM admin_message_logs')).rows, (await db.query('SELECT * FROM admin_signals')).rows]);
assert.ok(!/paul/i.test(tout), tout); assert.ok(tout.includes('Zoé') && tout.includes('Léo') && tout.includes('Lyon'));
console.log('SYS1 : contrôles au vert.');
