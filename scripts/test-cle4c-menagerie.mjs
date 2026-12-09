// Lot CLE4c (migration 0217), sur Postgres local (PGlite).
// Ménagerie : animaux relevés au début de la garde (un animal ajouté ensuite
// n'entre pas), animaux distincts, espèces, races, jours, records ; côté
// propriétaire, gardiens et jours par animal ; vue publique avec le réglage.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
const db = new PGlite();
const root = new URL('../', import.meta.url);
const read = (f) => readFileSync(new URL(`drizzle/migrations/${f}`, root), 'utf8');
const passed = [];
const ok = (name) => passed.push(name);
function fnFrom(sql, name) {
  const i = sql.indexOf(`CREATE OR REPLACE FUNCTION public.${name}(`);
  assert.ok(i >= 0, `fonction ${name} introuvable`);
  return sql.slice(i, sql.indexOf('$function$;', sql.indexOf('AS $function$', i)) + '$function$;'.length);
}
const m0215 = read('0215_cle4a_cartes_timbres.sql');
const m0217 = read('0217_cle4c_menagerie.sql');

await db.exec(`
CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
CREATE SCHEMA auth;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
CREATE TYPE app_role AS ENUM('admin','user');
CREATE FUNCTION public.has_role(_user_id uuid, _role app_role) RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT false $$;
CREATE TABLE feature_flags(key text PRIMARY KEY, enabled boolean);
INSERT INTO feature_flags VALUES ('keys_enabled', true);
CREATE TABLE errors(where_ text, msg text);
CREATE FUNCTION public.keys_log_error(p_where text, p_state text, p_message text, p_context jsonb DEFAULT '{}'::jsonb, p_severity text DEFAULT 'error')
  RETURNS void LANGUAGE sql AS $$ INSERT INTO errors VALUES (p_where, p_message) $$;
CREATE TABLE profiles(id uuid PRIMARY KEY, account_status text DEFAULT 'active');
CREATE TABLE notification_preferences(user_id uuid PRIMARY KEY, profile_visibility text);
CREATE FUNCTION public.profile_visible_to_viewer(_subject uuid, _visibility text) RETURNS boolean LANGUAGE sql STABLE
  AS $$ SELECT coalesce(_visibility, 'all') = 'all' OR auth.uid() IS NOT NULL $$;
CREATE TABLE keys_member_settings(user_id uuid PRIMARY KEY, show_grade boolean DEFAULT true, show_stamps boolean DEFAULT true);
CREATE TABLE sits(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, property_id uuid, status text, city text, start_date date, end_date date);
CREATE TABLE pets(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), property_id uuid, name text, species text, breed text);
CREATE TABLE applications(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), sit_id uuid, sitter_id uuid, status text);
CREATE TABLE keys_ledger(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, action_code text, source_id uuid, reverses_id uuid);
`);
await db.exec(fnFrom(m0215, 'keys_commune_key'));
await db.exec(fnFrom(m0215, 'keys_rewards_open_for'));
await db.exec(m0217.replace(/^(GRANT|REVOKE|ALTER TABLE public\.sit_pet_snapshots|COMMENT ON).*$/gm, ''));

const one = async (sql, p) => (await db.query(sql, p)).rows[0];
const as = (u) => db.exec(`SELECT set_config('request.jwt.claim.sub', '${u ?? ''}', false)`);
const sitter = '11111111-1111-1111-1111-111111111111';
const owner = '22222222-2222-2222-2222-222222222222';
const prop = '55555555-5555-5555-5555-555555555555';
await db.exec(`INSERT INTO profiles(id) VALUES ('${sitter}'), ('${owner}');
  INSERT INTO pets(property_id, name, species, breed) VALUES
    ('${prop}', 'Rio', 'dog', 'Berger australien'), ('${prop}', 'Moka', 'dog', 'berger australien '), ('${prop}', 'Pixel', 'cat', NULL);`);

// 1. Garde 1 : relevé au début (in_progress), puis un chat ajouté après n'entre pas.
const s1 = (await one(`INSERT INTO sits(user_id, property_id, status, city, start_date, end_date) VALUES ($1, $2, 'confirmed', 'Écully', '2026-11-01', '2026-11-19') RETURNING id`, [owner, prop])).id;
await db.query(`INSERT INTO applications(sit_id, sitter_id, status) VALUES ($1, $2, 'accepted')`, [s1, sitter]);
await db.query(`UPDATE sits SET status = 'in_progress' WHERE id = $1`, [s1]);
await db.exec(`INSERT INTO pets(property_id, name, species) VALUES ('${prop}', 'Nouveau', 'cat')`);
await db.query(`UPDATE sits SET status = 'completed' WHERE id = $1`, [s1]);
assert.equal(Number((await one(`SELECT count(*) AS n FROM sit_pet_snapshots WHERE sit_id = $1`, [s1])).n), 3);
ok('relevé au début de la garde, un animal ajouté ensuite reste hors de la garde');

// 2. Garde 2, même logement, poules ailleurs : animaux distincts, espèces, races, jours.
const prop2 = '66666666-6666-6666-6666-666666666666';
await db.exec(`INSERT INTO pets(property_id, name, species) VALUES ('${prop2}', 'Cocotte', 'farm_animal'), ('${prop2}', 'Paulette', 'farm_animal')`);
const s2 = (await one(`INSERT INTO sits(user_id, property_id, status, city, start_date, end_date) VALUES ($1, $2, 'confirmed', 'Tassin', '2026-12-01', '2026-12-03') RETURNING id`, [owner, prop2])).id;
await db.query(`UPDATE sits SET status = 'completed' WHERE id = $1`, [s2]);
await db.query(`INSERT INTO applications(sit_id, sitter_id, status) VALUES ($1, $2, 'accepted')`, [s2, sitter]);
for (const s of [s1, s2]) {
  await db.query(`INSERT INTO keys_ledger(user_id, action_code, source_id) VALUES ($1, 'garde_realisee', $3), ($2, 'garde_realisee', $3)`, [sitter, owner, s]);
}
await as(sitter);
const m = (await one(`SELECT public.keys_my_menagerie() AS m`)).m;
assert.equal(m.sitter.animals, 5);
assert.deepEqual(m.sitter.by_species, { dog: 2, cat: 1, farm_animal: 2 });
assert.equal(m.sitter.breeds, 1);
assert.equal(m.sitter.days, 19 + 3);
assert.equal(m.sitter.gardes, 2);
assert.equal(m.sitter.communes, 2);
assert.equal(m.sitter.longest.days, 19);
assert.equal(m.sitter.longest.city, 'Écully');
assert.equal(m.sitter.tribe.count, 3);
assert.equal(m.sitter.first.pet.name, 'Moka');
assert.equal(m.owner, null);
ok('gardien : 5 animaux distincts, espèces, une race (écriture ramenée), 22 jours, records');

// 3. Propriétaire : gardiens et jours par animal.
await as(owner);
const o = (await one(`SELECT public.keys_my_menagerie() AS m`)).m;
const rio = o.owner.pets.find((p) => p.name === 'Rio');
assert.equal(rio.sitters, 1);
assert.equal(rio.days, 19);
assert.equal(o.sitter, null);
ok('propriétaire : gardiens et jours de garde par animal');

// 4. Vue publique : animaux et races, réglage coupé, visiteur et profil réservé.
await as(null);
const pub = await one(`SELECT animals, breeds FROM member_menagerie_public WHERE user_id = $1`, [sitter]);
assert.deepEqual([pub.animals, pub.breeds], [5, 1]);
await db.query(`INSERT INTO keys_member_settings(user_id, show_menagerie) VALUES ($1, false)`, [sitter]);
assert.equal(Number((await one(`SELECT count(*) AS n FROM member_menagerie_public WHERE user_id = $1`, [sitter])).n), 0);
await db.query(`UPDATE keys_member_settings SET show_menagerie = true WHERE user_id = $1`, [sitter]);
await db.query(`INSERT INTO notification_preferences VALUES ($1, 'members')`, [sitter]);
assert.equal(Number((await one(`SELECT count(*) AS n FROM member_menagerie_public WHERE user_id = $1`, [sitter])).n), 0);
ok('vue publique : animaux et races seulement, réglage et visibilité du profil respectés');

// 5. Visiteur : aucune ménagerie privée.
assert.equal((await one(`SELECT public.keys_my_menagerie() AS m`)).m, null);
ok('visiteur : rien');

assert.equal((await db.query(`SELECT * FROM errors`)).rows.length, 0);
ok('aucune erreur journalisée');
console.log(`test-cle4c-menagerie OK (${passed.length} contrôles)`);
for (const p of passed) console.log(`  - ${p}`);
