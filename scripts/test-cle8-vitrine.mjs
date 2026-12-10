// Lot CLE8 (migration 0224), sur Postgres local (PGlite).
// Vitrine des fondateurs : grade, ménagerie, cartes et timbres lus dans
// keys_vitrine, registre et autres membres inchangés, rejouable sans doublon.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
const db = new PGlite();
const root = new URL('../', import.meta.url);
const m0224 = readFileSync(new URL('drizzle/migrations/0224_cle8_vitrine_fondateurs.sql', root), 'utf8');
const passed = [];
const ok = (name) => passed.push(name);
const J = '7bf29905-d372-4669-93b1-ec7def9b06d5';
const E = 'd593fac5-cf87-4696-8041-70fd3a8d3c76';
const ANA = '00000001-0000-0000-0000-000000000000';
const SIT = '00000009-0000-0000-0000-000000000000';

await db.exec(`
CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
CREATE SCHEMA auth;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
CREATE TABLE profiles(id uuid PRIMARY KEY, account_status text DEFAULT 'active', city text);
CREATE TABLE notification_preferences(user_id uuid PRIMARY KEY, profile_visibility text);
CREATE TABLE keys_member_settings(user_id uuid PRIMARY KEY, show_grade boolean DEFAULT true, show_menagerie boolean DEFAULT true);
CREATE FUNCTION profile_visible_to_viewer(u uuid, v text) RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT true $$;
CREATE FUNCTION keys_rewards_open_for(u uuid) RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT true $$;
CREATE FUNCTION keys_commune_key(c text) RETURNS text LANGUAGE sql IMMUTABLE AS $$ SELECT nullif(lower(c), '') $$;
CREATE FUNCTION keys_grade_level(p int, f int, fa int, pub boolean, os int, rs boolean, w int, OUT sitter_level int, OUT owner_level int, OUT level int)
  LANGUAGE sql IMMUTABLE AS $$ SELECT x, 1, x FROM (SELECT CASE WHEN p >= 3000 AND f >= 25 AND fa >= 3 THEN 6 WHEN p >= 200 THEN 3 WHEN p >= 50 THEN 2 ELSE 1 END AS x) y $$;
CREATE TABLE keys_ledger(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, action_code text, points int, source_id uuid,
  occurred_at timestamptz DEFAULT now(), reverses_id uuid);
CREATE TABLE reviews(sit_id uuid, reviewee_id uuid, reviewer_id uuid, published boolean, moderation_hidden_at timestamptz, review_type text);
CREATE TABLE sits(id uuid PRIMARY KEY, user_id uuid, published_at timestamptz, city text, start_date date, end_date date);
CREATE TABLE applications(sit_id uuid, sitter_id uuid, status text);
CREATE TABLE sit_pet_snapshots(sit_id uuid, pet_id uuid, name text, species text, breed text);
CREATE TABLE keys_cards(code text PRIMARY KEY);
INSERT INTO keys_cards SELECT unnest(ARRAY['cle_confiee','gamelle_a_son_nom','chien_garde','chat_garde','poules_gardees','maison_retrouvee','trois_clochers','longues_vacances','retour_maison','lettre_de_reponse','guide_de_la_maison','quatre_saisons','gardien_revenu','panier_partage','trajet_partage','chaussures_de_marche','laisse_et_chemin']);
CREATE TABLE keys_member_cards(user_id uuid, card_code text REFERENCES keys_cards(code), earned_at timestamptz, seen_at timestamptz,
  shown_on_profile boolean, origin text, PRIMARY KEY (user_id, card_code));
CREATE TABLE keys_member_stamps(user_id uuid, commune_key text, commune text, departement_code text, region text, latitude numeric,
  longitude numeric, first_at timestamptz, seen_at timestamptz, created_at timestamptz DEFAULT now(), PRIMARY KEY (user_id, commune_key));
CREATE VIEW keys_grade_stats AS SELECT l.user_id, sum(l.points)::int AS points, 0 AS facts, 0 AS families, false AS published, 0 AS owner_sits,
  false AS returning_sitter, 1 AS sitter_level, 1 AS owner_level, 1 AS level, 0 AS active_weeks FROM keys_ledger l GROUP BY l.user_id;
CREATE VIEW member_grades_public AS SELECT g.user_id, g.level, p.city AS commune FROM keys_grade_stats g JOIN profiles p ON p.id = g.user_id WHERE g.level >= 2;
CREATE VIEW member_menagerie_public AS SELECT NULL::uuid AS user_id, 0 AS animals, 0 AS breeds WHERE false;
CREATE FUNCTION keys_my_menagerie() RETURNS jsonb LANGUAGE sql STABLE AS $$ SELECT jsonb_build_object('base', true) $$;
`);
await db.exec(`INSERT INTO profiles(id, city) VALUES ('${J}', 'Lyon'), ('${E}', 'Lyon'), ('${ANA}', 'Écully');
  INSERT INTO sits VALUES ('${SIT}', '${J}', now(), 'Lyon', '2026-11-01', '2026-11-08');
  INSERT INTO keys_ledger(user_id, action_code, points, source_id) VALUES ('${ANA}', 'garde_realisee', 120, '${SIT}');
  INSERT INTO sit_pet_snapshots VALUES ('${SIT}', gen_random_uuid(), 'Rex', 'dog', 'Beagle');`);

const one = async (sql, p) => (await db.query(sql, p)).rows[0];
const as = (u) => db.exec(`SELECT set_config('request.jwt.claim.sub', '${u ?? ''}', false)`);
const run = () => db.exec(m0224.replace(/^(GRANT|REVOKE|COMMENT ON).*$/gm, ''));

const ledgerBefore = (await one('SELECT count(*)::int n FROM keys_ledger')).n;
await run();
ok('migration appliquée');

const jg = await one('SELECT * FROM keys_grade_stats WHERE user_id = $1', [J]);
assert.equal(jg.level, 6);
assert.equal(jg.points, 3180);
const ag = await one('SELECT * FROM keys_grade_stats WHERE user_id = $1', [ANA]);
assert.equal(ag.points, 120);
assert.equal((await one('SELECT count(*)::int n FROM member_grades_public WHERE user_id = $1', [E])).n, 1);
ok('grade : vitrine pour les fondateurs, calcul du registre pour les autres');

const mm = await one('SELECT * FROM member_menagerie_public WHERE user_id = $1', [J]);
assert.equal(mm.animals, 238);
assert.ok(mm.breeds >= 30);
const ma = await one('SELECT * FROM member_menagerie_public WHERE user_id = $1', [ANA]);
assert.equal(ma.animals, 1);
ok('ménagerie publique : 238 animaux pour Jérémie, le membre garde son calcul');

await as(J);
const myJ = (await one('SELECT keys_my_menagerie() AS m')).m;
assert.equal(myJ.sitter.animals, 238);
assert.equal(myJ.sitter.gardes, 35);
assert.equal(myJ.sitter.by_species.dog, 92);
assert.equal(myJ.sitter.longest.city, 'Annecy');
await as(ANA);
assert.deepEqual((await one('SELECT keys_my_menagerie() AS m')).m, { base: true });
ok('keys_my_menagerie : vitrine pour un fondateur, fonction de 0217 sinon');

assert.equal((await one('SELECT count(*)::int n FROM keys_member_stamps WHERE user_id = $1', [J])).n, 16);
assert.equal((await one('SELECT count(*)::int n FROM keys_member_stamps WHERE user_id = $1 AND seen_at IS NULL', [E])).n, 0);
assert.equal((await one('SELECT count(*)::int n FROM keys_member_cards WHERE user_id = $1', [J])).n, 17);
assert.equal((await one('SELECT count(*)::int n FROM keys_member_cards WHERE user_id = $1 AND shown_on_profile', [J])).n, 3);
ok('timbres et cartes posés, déjà vus, trois cartes sur le profil, carte inconnue ignorée');

await db.exec(m0224.replace(/^(GRANT|REVOKE|COMMENT ON|ALTER FUNCTION).*$/gm, '').replace(/CREATE OR REPLACE FUNCTION public\.keys_my_menagerie\(\)[\s\S]*?\$function\$;/, ''));
assert.equal((await one('SELECT count(*)::int n FROM keys_vitrine')).n, 2);
assert.equal((await one('SELECT count(*)::int n FROM keys_member_stamps WHERE user_id = $1', [J])).n, 16);
assert.equal((await one('SELECT count(*)::int n FROM keys_ledger')).n, ledgerBefore);
ok('rejouable sans doublon, registre intact');

console.log(`cle8 vitrine : ${passed.length} contrôles\n- ${passed.join('\n- ')}`);
