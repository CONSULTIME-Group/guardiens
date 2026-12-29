// Lot RGPD5 : l'effacement vide le compte de connexion, sans toucher aux membres actifs.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
const db = new PGlite();
const G = '10000000-0000-4000-8000-000000000001'; // effacé, venu de Google, il y a 13 mois
const E = '10000000-0000-4000-8000-000000000002'; // effacé, par email, récent
const A = '10000000-0000-4000-8000-000000000003'; // actif
const jours = (n) => new Date(Date.now() - n * 864e5).toISOString();
await db.exec(`
  CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role; CREATE SCHEMA auth;
  CREATE TABLE auth.users(id uuid PRIMARY KEY, email text, encrypted_password text, phone text, raw_user_meta_data jsonb, raw_app_meta_data jsonb);
  CREATE TABLE auth.identities(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, provider text, provider_id text, identity_data jsonb NOT NULL,
    email text GENERATED ALWAYS AS (lower(identity_data ->> 'email')) STORED);
  CREATE TABLE auth.sessions(user_id uuid, ip text);
  CREATE TABLE profiles(id uuid PRIMARY KEY, email text, account_status text, helps_with text, certifications text[]);
  CREATE TABLE moderation_logs(user_id uuid, excerpt text); CREATE TABLE push_subscriptions(user_id uuid, endpoint text);
  CREATE TABLE volunteer_availability(user_id uuid);
  CREATE TABLE small_missions(user_id uuid, title text, latitude numeric, longitude numeric, photos text[]);
  CREATE TABLE account_deletion_requests(id int, requested_at timestamptz, processed_at timestamptz, cancelled_at timestamptz, status text, requester_email text, notes text);
  CREATE TABLE suppressed_emails(email text, reason text, created_at timestamptz);
`);
for (const [id, mail, statut, depuis] of [[G, 'gaelle@x.fr', 'deleted', 400], [E, 'emile@x.fr', 'deleted', 5], [A, 'anne@x.fr', 'active', null]]) {
  const tech = statut === 'deleted' ? `deleted+${id}@guardiens.invalid` : mail;
  const meta = { email: mail, full_name: 'Prénom Nom', picture: 'https://photo', role: 'sitter', ...(depuis ? { deleted: true, deleted_at: jours(depuis) } : {}) };
  await db.query('INSERT INTO auth.users VALUES ($1,$2,$3,$4,$5,$6)', [id, tech, 'hash', '0600000000', meta, { provider: 'google', providers: ['google'] }]);
  await db.query(`INSERT INTO auth.identities(user_id,provider,provider_id,identity_data) VALUES ($1,'google',$4,$2), ($1,'email',$4,$3)`, [id, meta, { sub: id, email: mail, email_verified: true }, id]);
  await db.query(`INSERT INTO auth.sessions VALUES ($1,'1.2.3.4')`, [id]);
  await db.query(`INSERT INTO profiles VALUES ($1,$2,$3,'Jardin','{permis}')`, [id, tech, statut]);
  await db.query(`INSERT INTO moderation_logs VALUES ($1,'extrait')`, [id]); await db.query(`INSERT INTO push_subscriptions VALUES ($1,'x')`, [id]);
  await db.query('INSERT INTO volunteer_availability VALUES ($1)', [id]);
  await db.query(`INSERT INTO small_missions VALUES ($1,'Tailler la haie',45.1,5.2,'{p.webp}')`, [id]);
}
const sql = readFileSync('scripts/db/a-appliquer/rgpd5.sql', 'utf8');
assert.equal(sql, readFileSync('drizzle/migrations/0273_rgpd5_connexion.sql', 'utf8'), 'les deux exemplaires sont identiques');
await db.exec(sql); await db.exec(sql);
const q = async (s, p) => (await db.query(s, p)).rows;
const photo = async (id) => JSON.stringify([await q('SELECT * FROM auth.users WHERE id=$1', [id]), await q('SELECT * FROM auth.identities WHERE user_id=$1 ORDER BY provider', [id]),
  await q('SELECT * FROM profiles WHERE id=$1', [id]), await q('SELECT * FROM moderation_logs WHERE user_id=$1', [id]), await q('SELECT * FROM push_subscriptions WHERE user_id=$1', [id]),
  await q('SELECT * FROM volunteer_availability WHERE user_id=$1', [id]), await q('SELECT * FROM small_missions WHERE user_id=$1', [id])]);

// Un membre actif et un inconnu sont refusés, rien ne bouge.
const avant = await photo(A);
await assert.rejects(q('SELECT erase_account_leftovers($1)', [A]), /compte actif ou inconnu/);
await assert.rejects(q('SELECT erase_account_leftovers(gen_random_uuid())'), /compte actif ou inconnu/);
assert.equal(await photo(A), avant);
for (const r of ['anon', 'authenticated']) assert.equal((await q(`SELECT has_function_privilege('${r}','erase_account_leftovers(uuid)','EXECUTE') a`))[0].a, false);

// Un effacement neuf, puis le rattrapage de tous.
assert.deepEqual((await q('SELECT erase_account_leftovers($1) r', [E]))[0].r, { identities: 1, moderation: 1, push: 1 });
assert.doesNotMatch(await photo(E), /emile|Prénom|photo"|https:|hash|0600|extrait|Jardin|permis|"latitude":"?\d|p\.webp/);
const total = (await q(readFileSync('scripts/db/a-appliquer/rgpd5-rattrapage.sql', 'utf8')))[0];
assert.deepEqual([total.comptes, total.liens_google, total.extraits, total.appareils].map(Number), [2, 1, 1, 1], 'rejouable, comptes effacés seulement');
assert.doesNotMatch(await photo(G), /gaelle|Prénom|https:|hash|extrait/);
assert.equal(await photo(A), avant, 'membre actif intact');
const u = (await q('SELECT raw_user_meta_data m FROM auth.users WHERE id=$1', [G]))[0].m;
assert.deepEqual(Object.keys(u).sort(), ['deleted', 'deleted_at']);
assert.ok(new Date(u.deleted_at) < new Date(jours(390)), "la date d'effacement reste");
assert.equal((await q("SELECT count(*)::int n FROM auth.identities WHERE provider='google' AND user_id<>$1", [A]))[0].n, 0);

// Connexions : un an, puis retirées.
await q('SELECT purge_erasure_proofs()');
assert.deepEqual((await q('SELECT user_id FROM auth.sessions ORDER BY 1')).map((r) => r.user_id), [E, A]);
await db.close();
console.log('RGPD5 : compte de connexion vidé, connexions gardées un an, membres actifs intacts.');
