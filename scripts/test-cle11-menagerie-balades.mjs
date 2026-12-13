// Lot CLE11 (migration 0225), sur Postgres local (PGlite).
// Seuils propriétaire, records de la ménagerie, vitrine, balade en fin de garde
// (contexte, merci et notifications du propriétaire), rejouable.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
const db = new PGlite();
const root = new URL('../', import.meta.url);
const m0225 = readFileSync(new URL('drizzle/migrations/0225_cle11_menagerie_balades.sql', root), 'utf8');
const passed = [];
const ok = (name) => passed.push(name);
const OWN = '00000001-0000-0000-0000-000000000000';
const OWN2 = '00000002-0000-0000-0000-000000000000';
const SIT = '00000003-0000-0000-0000-000000000000';
const FOUNDER = '00000004-0000-0000-0000-000000000000';
const S1 = '00000011-0000-0000-0000-000000000000';
const S2 = '00000012-0000-0000-0000-000000000000';
const S3 = '00000013-0000-0000-0000-000000000000';
const W1 = '00000021-0000-0000-0000-000000000000';
const W2 = '00000022-0000-0000-0000-000000000000';

await db.exec(`
CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
CREATE SCHEMA auth;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
CREATE TABLE profiles(id uuid PRIMARY KEY, first_name text, city text, latitude double precision, longitude double precision,
  account_status text DEFAULT 'active', last_seen_at timestamptz DEFAULT now());
CREATE TABLE keys_member_settings(user_id uuid PRIMARY KEY, show_menagerie boolean DEFAULT true);
CREATE TABLE keys_ledger(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, action_code text, points int, source_id uuid, reverses_id uuid, occurred_at timestamptz DEFAULT now());
CREATE TABLE reviews(sit_id uuid, reviewee_id uuid, reviewer_id uuid, published boolean, moderation_hidden_at timestamptz, review_type text);
CREATE TABLE sits(id uuid PRIMARY KEY, user_id uuid, city text, start_date date, end_date date, status text, property_id uuid, published_at timestamptz);
CREATE TABLE applications(sit_id uuid, sitter_id uuid, status text);
CREATE TABLE sit_pet_snapshots(sit_id uuid, pet_id uuid, name text, species text, breed text);
CREATE TABLE pets(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), property_id uuid, name text, species text);
CREATE TABLE keys_vitrine(user_id uuid PRIMARY KEY, points int, facts int, families int, active_weeks int, animals jsonb, days int, gardes int, communes int, since date, longest jsonb, tribe jsonb, first jsonb);
CREATE TABLE keys_member_stamps(user_id uuid, commune text, latitude double precision, longitude double precision);
CREATE TABLE city_guides(slug text PRIMARY KEY, city text, published boolean DEFAULT true, latitude double precision, longitude double precision);
CREATE TABLE walks(id uuid PRIMARY KEY, author_id uuid, kind text, source_sit_id uuid, name text, start_label text, city text,
  start_lat double precision, start_lng double precision, duration_min int, shape text, water boolean, shade boolean,
  status text, slug text, guide_slug text, thanks_count int DEFAULT 0, published_at timestamptz);
CREATE TABLE walk_thanks(walk_id uuid, user_id uuid, created_at timestamptz DEFAULT now(), PRIMARY KEY (walk_id, user_id));
CREATE TABLE notifications(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, type text, title text, body text, link text);
CREATE TABLE errors(where_ text);
CREATE FUNCTION haversine_km(a double precision, b double precision, c double precision, d double precision) RETURNS double precision
  LANGUAGE sql IMMUTABLE AS $$ SELECT 6371 * 2 * asin(sqrt(power(sin(radians(c - a) / 2), 2) + cos(radians(a)) * cos(radians(c)) * power(sin(radians(d - b) / 2), 2))) $$;
CREATE FUNCTION keys_commune_key(c text) RETURNS text LANGUAGE sql IMMUTABLE AS $$ SELECT nullif(lower(c), '') $$;
CREATE FUNCTION keys_rewards_open_for(u uuid) RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT true $$;
CREATE FUNCTION walk_guide_for(c text, la double precision, lo double precision) RETURNS text LANGUAGE sql STABLE AS $$ SELECT 'lyon' $$;
CREATE FUNCTION keys_log_error(w text, s text, m text, c jsonb DEFAULT '{}'::jsonb, sev text DEFAULT 'error') RETURNS void
  LANGUAGE sql AS $$ INSERT INTO errors VALUES (w) $$;
CREATE FUNCTION walk_thank(p_walk uuid) RETURNS integer LANGUAGE plpgsql AS $$
BEGIN
  INSERT INTO walk_thanks(walk_id, user_id) VALUES (p_walk, auth.uid()) ON CONFLICT DO NOTHING;
  IF FOUND THEN UPDATE walks SET thanks_count = thanks_count + 1 WHERE id = p_walk; END IF;
  RETURN (SELECT thanks_count FROM walks WHERE id = p_walk);
END $$;
-- état de 0217 et 0224 : fonction d'appel et base existent
CREATE FUNCTION keys_my_menagerie_base() RETURNS jsonb LANGUAGE sql STABLE AS $$ SELECT '{}'::jsonb $$;
CREATE FUNCTION keys_my_menagerie() RETURNS jsonb LANGUAGE sql STABLE AS $$ SELECT '{}'::jsonb $$;
`);
await db.exec(`
INSERT INTO profiles(id, first_name, city, latitude, longitude) VALUES
  ('${SIT}', 'Camille', 'Lyon', 45.764, 4.8357),
  ('${OWN}', 'Sophie', 'Caluire', 45.795, 4.846),
  ('${OWN2}', 'Marc', 'Annecy', 45.8992, 6.1294),
  ('${FOUNDER}', 'Jérémie', 'Lyon', 45.764, 4.8357);
INSERT INTO sits VALUES
  ('${S1}', '${OWN}', 'Caluire', '2026-06-01', '2026-06-10', 'completed', gen_random_uuid()),
  ('${S2}', '${OWN}', 'Caluire', '2026-09-01', '2026-09-04', 'completed', gen_random_uuid()),
  ('${S3}', '${OWN2}', 'Annecy', '2026-11-01', '2026-11-20', 'completed', gen_random_uuid());
INSERT INTO applications VALUES ('${S1}', '${SIT}', 'accepted'), ('${S2}', '${SIT}', 'accepted'), ('${S3}', '${SIT}', 'accepted');
INSERT INTO keys_ledger(user_id, action_code, points, source_id) VALUES
  ('${SIT}', 'garde_realisee', 30, '${S1}'), ('${SIT}', 'garde_realisee', 30, '${S2}'), ('${SIT}', 'garde_realisee', 30, '${S3}');
INSERT INTO sit_pet_snapshots VALUES
  ('${S1}', gen_random_uuid(), 'Rio', 'dog', 'Beagle'), ('${S1}', gen_random_uuid(), 'Pistache', 'cat', NULL),
  ('${S1}', gen_random_uuid(), 'Cocotte', 'farm_animal', NULL), ('${S2}', gen_random_uuid(), 'Rio', 'dog', 'Beagle'),
  ('${S3}', gen_random_uuid(), 'Moka', 'cat', NULL);
INSERT INTO keys_vitrine VALUES ('${FOUNDER}', 3180, 40, 3, 30, '[{"species":"dog","n":3}]', 40, 35, 2, '2019-06-01', NULL, NULL, NULL);
INSERT INTO keys_member_stamps VALUES ('${FOUNDER}', 'Lyon', 45.764, 4.8357), ('${FOUNDER}', 'Quimper', 47.996, -4.1024);
INSERT INTO city_guides(slug, city, latitude, longitude) VALUES ('lyon', 'Lyon', 45.764, 4.8357);
INSERT INTO walks(id, author_id, kind, name, start_label, city, start_lat, start_lng, status, slug, guide_slug, published_at) VALUES
  ('${W1}', '${OWN2}', 'membre', 'Le tour du lac', 'Parc', 'Lyon', 45.777, 4.855, 'publiee', 'tour-du-lac', 'lyon', now()),
  ('${W2}', '${OWN2}', 'membre', 'Les berges', 'Berges', 'Lyon', 45.74, 4.83, 'publiee', 'berges', 'lyon', now());
`);

const one = async (sql, p) => (await db.query(sql, p)).rows[0];
const as = (u) => db.exec(`SELECT set_config('request.jwt.claim.sub', '${u ?? ''}', false)`);
const run = () => db.exec(m0225.replace(/^(GRANT|REVOKE|COMMENT ON).*$/gm, ''));

await run();
ok('migration appliquée');

const lvl = async (...a) => (await one('SELECT level, sitter_level, owner_level FROM keys_grade_level($1,$2,$3,$4,$5,$6,$7)', a));
assert.equal((await lvl(300, 0, 0, true, 0, false, 9)).level, 1);
assert.equal((await lvl(50, 1, 1, false, 0, false, 1)).level, 2);
assert.equal((await lvl(1000, 2, 1, true, 1, true, 9)).level, 2);
assert.equal((await lvl(150, 3, 1, false, 0, false, 4)).level, 3);
assert.equal((await lvl(150, 3, 1, false, 0, false, 3)).level, 2);
assert.equal((await lvl(400, 6, 1, false, 1, false, 9)).level, 3);
assert.equal((await lvl(400, 6, 1, false, 2, false, 9)).level, 4);
assert.equal((await lvl(1000, 12, 1, false, 5, false, 9)).level, 4);
assert.equal((await lvl(1000, 12, 2, false, 5, false, 9)).level, 5);
assert.equal((await lvl(2000, 25, 3, false, 10, false, 9)).level, 6);
const same = await lvl(400, 6, 1, true, 2, false, 9);
assert.ok(same.sitter_level === same.owner_level && same.owner_level === same.level);
ok('une seule échelle : points et gestes confirmés, gardes et familles aux grades hauts, les points seuls ne suffisent à aucune clé');

await db.exec(`INSERT INTO reviews VALUES ('${S1}', '${SIT}', '${OWN}', true, NULL, 'garde'), ('${S3}', '${SIT}', '${OWN2}', true, NULL, 'garde'), ('${S1}', '${OWN}', '${SIT}', true, NULL, 'garde')`);
await db.exec(`INSERT INTO keys_ledger(user_id, action_code, points, source_id) VALUES ('${OWN}', 'garde_realisee', 30, '${S1}')`);
const st = Object.fromEntries((await db.query('SELECT user_id, facts, owner_sits, level FROM keys_grade_stats')).rows.map((r) => [r.user_id, r]));
assert.equal(st[SIT].owner_sits, 2);
assert.equal(st[SIT].facts, 2);
assert.equal(st[SIT].level, 2);
assert.equal(st[OWN].owner_sits, 1);
assert.equal(st[FOUNDER].owner_sits, 35);
ok('keys_grade_stats : gardes confirmées des deux côtés, vitrine des fondateurs avec ses gardes');

await as(SIT);
const m = (await one('SELECT keys_my_menagerie() AS j')).j;
assert.equal(m.sitter.farthest.city, 'Annecy');
assert.ok(m.sitter.farthest.km >= 95 && m.sitter.farthest.km <= 110, `km ${m.sitter.farthest.km}`);
assert.equal(m.sitter.species_mix.count, 3);
assert.equal(m.sitter.loyal.count, 2);
assert.equal(m.sitter.loyal.first_name, 'Sophie');
assert.equal(m.sitter.longest.city, 'Annecy');
ok('records : la plus loin, le plus d’espèces, la famille fidèle, records de 0217 gardés');

await as(FOUNDER);
const f = (await one('SELECT keys_my_menagerie() AS j')).j;
assert.equal(f.sitter.farthest.city, 'Quimper');
assert.equal(f.sitter.days, 40);
ok('vitrine : la plus loin lue sur les timbres');

await as(SIT);
const c = (await one('SELECT walk_sit_context($1) AS j', [S1])).j;
assert.equal(c.has_dog, true);
assert.deepEqual(c.dog_names, ['Rio']);
assert.equal(c.walks.length, 2);
assert.equal(c.walks[0].slug, 'tour-du-lac');
assert.equal((await one('SELECT walk_sit_context($1) AS j', [S3])).j.has_dog, false);
await as(OWN2);
assert.equal((await one('SELECT walk_sit_context($1) AS j', [S1])).j, null);
ok('contexte : chien gardé, balades les plus proches du logement, réservé au gardien accepté');

await as(SIT);
await db.query('SELECT walk_thank_from_sit($1, $2)', [W1, S1]);
await db.query('SELECT walk_thank_from_sit($1, $2)', [W1, S1]);
assert.equal((await one(`SELECT count(*)::int n FROM notifications WHERE user_id = $1 AND type = 'walk_sit'`, [OWN])).n, 1);
assert.equal((await one('SELECT sit_id FROM walk_thanks WHERE walk_id = $1', [W1])).sit_id, S1);
assert.equal((await one('SELECT thanks_count FROM walks WHERE id = $1', [W1])).thanks_count, 1);
await as(OWN2);
await assert.rejects(db.query('SELECT walk_thank_from_sit($1, $2)', [W2, S1]), /WALK_SIT_NOT_YOURS/);
ok('merci après une garde : propriétaire prévenu une fois, garde notée, autre membre refusé');

await db.exec(`INSERT INTO walks(id, author_id, kind, source_sit_id, name, start_label, status) VALUES
  ('00000031-0000-0000-0000-000000000000', '${SIT}', 'membre', '${S1}', 'Le chemin des Gones', 'Départ', 'en_relecture')`);
assert.equal((await one(`SELECT count(*)::int n FROM notifications WHERE user_id = $1 AND type = 'walk_sit_shared'`, [OWN])).n, 1);
await db.exec(`UPDATE walks SET status = 'publiee', slug = 'chemin-des-gones', guide_slug = 'lyon' WHERE id = '00000031-0000-0000-0000-000000000000'`);
const pub = await one(`SELECT link FROM notifications WHERE user_id = $1 AND type = 'walk_sit_published'`, [OWN]);
assert.equal(pub.link, '/guides/lyon/balades/chemin-des-gones');
await db.exec(`UPDATE walks SET thanks_count = 3 WHERE id = '00000031-0000-0000-0000-000000000000'`);
assert.equal((await one(`SELECT count(*)::int n FROM notifications WHERE user_id = $1`, [OWN])).n, 3);
assert.equal((await one('SELECT count(*)::int n FROM errors')).n, 0);
ok('partage depuis une garde : propriétaire prévenu à l’envoi puis à la publication, rien sur un autre changement');

await run();
assert.equal((await one(`SELECT count(*)::int n FROM notifications`)).n, 3);
ok('rejouable');

console.log(`cle11 ménagerie et balades : ${passed.length} contrôles\n- ${passed.join('\n- ')}`);
