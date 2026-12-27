// Lot AVIS2 : une garde paraît avec ses deux avis exacts, et disparaît dès que l'un d'eux n'est plus montrable.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
const db = new PGlite();
const id = (n) => `10000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const [A, B, S, OA, GB] = [1, 2, 3, 4, 5].map(id);
await db.exec(`
  CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role; CREATE TYPE app_role AS ENUM ('admin','user');
  CREATE TABLE profiles(id uuid PRIMARY KEY, first_name text, account_status text);
  CREATE TABLE user_roles(user_id uuid, role app_role);
  CREATE TABLE sits(id uuid PRIMARY KEY, user_id uuid, city text, start_date date, end_date date);
  CREATE TABLE reviews(id uuid PRIMARY KEY, sit_id uuid, reviewer_id uuid, reviewee_id uuid, comment text, published boolean, moderation_status text, moderation_hidden_at timestamptz);
  INSERT INTO profiles VALUES ('${A}','Anne','active'),('${B}','Paul','active');
  INSERT INTO sits VALUES ('${S}','${A}','Lyon','2026-10-23','2026-12-01');
  INSERT INTO reviews VALUES ('${OA}','${S}','${A}','${B}',E'Première garde.\\nTout était  parfait. Merci','t','valide',NULL),
    ('${GB}','${S}','${B}','${A}','Une belle maison. Un chien adorable.','t','valide',NULL);
`);
const sql = readFileSync('scripts/db/a-appliquer/avis2.sql', 'utf8');
assert.equal(sql, readFileSync('drizzle/migrations/0274_avis2_deux_voix.sql', 'utf8'), 'les deux exemplaires sont identiques');
await db.exec(sql); await db.exec(sql);
const lire = async () => (await db.query('SELECT * FROM home_review_pairs_public()')).rows;
assert.deepEqual(await lire(), [], 'liste vide au départ');
await db.query(`INSERT INTO home_review_pairs(owner_review_id,sitter_review_id,animals,owner_excerpt,owner_label,sitter_excerpt,sitter_label)
  VALUES ($1,$2,'Gribouille','Première garde. Tout était parfait.','qui a confié sa maison','Un chien adorable.','qui a gardé la maison')`, [OA, GB]);
const [row] = await lire();
assert.deepEqual([row.days, row.season, row.season_year, row.owner_name, row.sitter_name, row.city], [39, 'automne', 2026, 'Anne', 'Paul', 'Lyon']);
assert.doesNotMatch(JSON.stringify(row), /2026-1|10000000-/, 'ni date exacte ni identifiant');

// Chaque raison de disparaître, puis retour à l'état de départ.
for (const [quoi, change, retour] of [
  ['extrait absent de l\'avis', "UPDATE reviews SET comment='Autre texte' WHERE id='" + GB + "'", "UPDATE reviews SET comment='Un chien adorable.' WHERE id='" + GB + "'"],
  ['avis masqué', `UPDATE reviews SET moderation_hidden_at=now() WHERE id='${OA}'`, `UPDATE reviews SET moderation_hidden_at=NULL WHERE id='${OA}'`],
  ['avis non validé', `UPDATE reviews SET moderation_status='en_attente' WHERE id='${GB}'`, `UPDATE reviews SET moderation_status='valide' WHERE id='${GB}'`],
  ['avis dépublié', `UPDATE reviews SET published=false WHERE id='${OA}'`, `UPDATE reviews SET published=true WHERE id='${OA}'`],
  ['compte fermé', `UPDATE profiles SET account_status='deleted' WHERE id='${B}'`, `UPDATE profiles SET account_status='active' WHERE id='${B}'`],
  ['équipe', `INSERT INTO user_roles VALUES ('${A}','admin')`, 'DELETE FROM user_roles'],
  ['avis d\'une autre garde', `UPDATE reviews SET sit_id=NULL WHERE id='${GB}'`, `UPDATE reviews SET sit_id='${S}' WHERE id='${GB}'`],
]) {
  await db.exec(change); assert.equal((await lire()).length, 0, quoi);
  await db.exec(retour); assert.equal((await lire()).length, 1, `retour : ${quoi}`);
}
// Droits : la fonction s'ouvre au visiteur, la liste reste fermée.
await db.exec('SET ROLE anon'); assert.equal((await lire()).length, 1);
await assert.rejects(db.query('SELECT * FROM home_review_pairs'), /permission denied/);
await db.exec('RESET ROLE; SET ROLE authenticated');
await assert.rejects(db.query("UPDATE home_review_pairs SET animals='x'"), /permission denied/);
await db.exec('RESET ROLE');
await db.exec(`DELETE FROM reviews WHERE id='${GB}'`);
assert.equal((await db.query('SELECT count(*)::int n FROM home_review_pairs')).rows[0].n, 0, 'un avis supprimé retire la garde');
await db.close();
console.log('AVIS2 : deux voix exactes, sans date ni identifiant, liste fermée au navigateur.');
