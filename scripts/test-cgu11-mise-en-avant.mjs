// Lot CGU11 : un membre n'est nommé que s'il a accepté la version 11, en vigueur, sans s'opposer.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
const db = new PGlite();
const id = (n) => `10000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const [A, B, S, OA, GB, ADM] = [1, 2, 3, 4, 5, 6].map(id);
await db.exec(`
  CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role; CREATE TYPE app_role AS ENUM ('admin','user');
  CREATE SCHEMA auth; CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql AS $$ SELECT NULLIF(current_setting('t.uid', true),'')::uuid $$;
  CREATE TABLE profiles(id uuid PRIMARY KEY, first_name text, city text, account_status text);
  CREATE TABLE user_roles(user_id uuid, role app_role);
  CREATE FUNCTION has_role(u uuid, r app_role) RETURNS boolean LANGUAGE sql AS $$ SELECT EXISTS(SELECT 1 FROM user_roles WHERE user_id=u AND role=r) $$;
  CREATE TABLE sits(id uuid PRIMARY KEY, user_id uuid, city text, status text, start_date date, end_date date);
  CREATE TABLE reviews(id uuid PRIMARY KEY, sit_id uuid, reviewer_id uuid, reviewee_id uuid, comment text, published boolean, moderation_status text, moderation_hidden_at timestamptz, created_at timestamptz DEFAULT now());
  CREATE TABLE small_missions(id uuid PRIMARY KEY, city text, close_reason text, moderation_hidden_at timestamptz, hidden_at timestamptz);
  CREATE TABLE mission_feedbacks(mission_id uuid, giver_id uuid, receiver_id uuid, positive boolean, public_ok boolean, comment text, comment_moderation text, created_at timestamptz DEFAULT now());
  CREATE TABLE notification_preferences(user_id uuid PRIMARY KEY, profile_visibility text DEFAULT 'all');
  CREATE TABLE legal_document_versions(document text, version text, published_on date, effective_on date, requires_reaccept boolean, PRIMARY KEY(document,version));
  CREATE TABLE legal_acceptances(user_id uuid, document text, version text);
  CREATE TABLE home_featured_sit(sit_id uuid PRIMARY KEY, featured_at timestamptz DEFAULT now(), featured_by uuid);
  INSERT INTO profiles VALUES ('${A}','Anne','Lyon','active'),('${B}','Paul','Lyon','active'),('${ADM}','Admin','Lyon','active');
  INSERT INTO user_roles VALUES ('${ADM}','admin');
  INSERT INTO sits VALUES ('${S}','${A}','Lyon','published','2026-10-23','2099-12-01');
  INSERT INTO reviews VALUES ('${OA}','${S}','${A}','${B}','Paul est parfait. Tout était bien.','t','valide',NULL),('${GB}','${S}','${B}','${A}','Merci Anne. Un chien adorable.','t','valide',NULL);
`);
await db.exec(readFileSync('scripts/db/a-appliquer/avis2.sql', 'utf8'));
await db.exec(readFileSync('scripts/db/a-appliquer/avis3.sql', 'utf8'));
const sql = readFileSync('scripts/db/a-appliquer/cgu11.sql', 'utf8');
await db.exec(sql); await db.exec(sql);
await db.query(`INSERT INTO home_review_pairs(owner_review_id,sitter_review_id,place,owner_excerpt,owner_label,sitter_excerpt,sitter_label,named_title,named_place,named_owner_excerpt,named_sitter_excerpt)
  VALUES ($1,$2,'En Auvergne-Rhône-Alpes','Tout était bien.','La propriétaire','Un chien adorable.','Le gardien','Gribouille','Lyon','Paul est parfait.','Merci Anne.')`, [OA, GB]);
const garde = async () => (await db.query('SELECT * FROM home_review_pairs_public()')).rows[0] ?? null;
const recents = async () => (await db.query('SELECT * FROM home_social_proof()')).rows.length;
const anonyme = async (quoi) => {
  const g = await garde(); assert.ok(g, quoi);
  assert.doesNotMatch(JSON.stringify(g), /Anne|Paul|Lyon|Gribouille/, `anonyme : ${quoi}`); assert.equal(await recents(), 0, quoi);
};
const nominative = async (quoi) => {
  const g = await garde(); assert.deepEqual([g.title, g.place, g.owner_name, g.sitter_name, g.owner_text], ['Gribouille', 'Lyon', 'Anne', 'Paul', 'Paul est parfait.'], quoi);
  assert.equal(await recents(), 2, quoi);
};
const effet = (d) => db.exec(`UPDATE legal_document_versions SET effective_on=${d} WHERE document='cgu' AND version='11'`);

await anonyme('aucune acceptation');
await db.exec(`UPDATE home_review_pairs SET consent_on='2026-12-27'`); assert.equal((await garde()).title, 'Gribouille', 'accord exprès noté');
await db.exec(`UPDATE home_review_pairs SET consent_on=NULL`);
await db.exec(`INSERT INTO legal_acceptances VALUES ('${A}','cgu','10'),('${B}','cgu','10'),('${A}','cgu','11')`);
await effet("(now() - interval '1 day')::date"); await anonyme('un seul des deux a accepté');
await db.exec(`INSERT INTO legal_acceptances VALUES ('${B}','cgu','11')`); await nominative('les deux ont accepté');
await effet("(now() + interval '5 days')::date"); await anonyme('acceptée mais pas encore en vigueur');
await effet("(now() - interval '1 day')::date"); await nominative('en vigueur');

// Profil réservé aux membres : anonyme. Opposition : la garde disparaît.
await db.exec(`INSERT INTO notification_preferences(user_id,profile_visibility) VALUES ('${B}','members')`); await anonyme('profil réservé');
await db.exec(`UPDATE notification_preferences SET profile_visibility='all'`); await nominative('profil public');
await db.exec(`UPDATE notification_preferences SET content_highlight=false`); assert.equal(await garde(), null, 'opposition'); assert.equal(await recents(), 0);
await db.exec(`UPDATE notification_preferences SET content_highlight=true`); await nominative('opposition levée');
// Un extrait nominatif devenu faux ramène la forme anonyme.
await db.exec(`UPDATE reviews SET comment='Un chien adorable.' WHERE id='${GB}'`); assert.equal((await garde()).title, null);

// À la une : refusée puis retirée pour un membre qui s'oppose.
await db.exec(`SET t.uid='${ADM}'`);
assert.equal((await db.query('SELECT admin_set_home_featured($1,true) ok', [S])).rows[0].ok, true);
await db.exec(`INSERT INTO notification_preferences(user_id,content_highlight) VALUES ('${A}',false)`);
assert.equal((await db.query('SELECT count(*)::int n FROM home_featured_sit')).rows[0].n, 0, 'épingle retirée');
await assert.rejects(db.query('SELECT admin_set_home_featured($1,true)', [S]), /member_opposes_highlight/);
await assert.rejects(db.exec(`UPDATE home_review_pairs SET named_title=NULL`), /named_complete/);
await db.exec('SET ROLE anon'); await db.query('SELECT * FROM home_review_pairs_public()');
await assert.rejects(db.query('SELECT member_can_be_highlighted($1)', [A]), /permission denied/);
await db.close();
console.log('CGU11 : nommé seulement avec la version 11 en vigueur, opposition immédiate, règle fermée au navigateur.');
