// Lot CLE6 (migration 0221), sur Postgres local (PGlite).
// Le coin d'un guide : gestes à 15 km sur 90 jours, garde-fous (contenus
// masqués, brouillons, annulées, coup de main de moins de 7 jours sans
// réponse, comptes exclus), saison et objectif (3 mois d'avant + 2, 3 au
// moins), objectif atteint : 20 points et timbre de saison une fois par saison
// et par membre, même dans deux coins qui se chevauchent ; lecture publique ;
// coin du membre connecté.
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
const m0203 = read('0203_cle1_registre.sql');
const m0215 = read('0215_cle4a_cartes_timbres.sql');
const m0218 = read('0218_cle5b2_balades_membres.sql');
const m0221 = read('0221_cle6_le_coin.sql');
const m0222 = read('0222_cle6b_region_du_coin.sql');

await db.exec(`
CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
CREATE SCHEMA auth;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
CREATE SCHEMA cron;
CREATE TABLE cron.job(jobname text, schedule text, command text);
CREATE FUNCTION cron.schedule(n text, s text, c text) RETURNS bigint LANGUAGE sql AS $$ INSERT INTO cron.job VALUES (n, s, c) RETURNING 1::bigint $$;
CREATE FUNCTION cron.unschedule(n text) RETURNS boolean LANGUAGE sql AS $$ SELECT true $$;
CREATE TABLE profiles(id uuid PRIMARY KEY, first_name text, city text, latitude double precision, longitude double precision,
  account_status text DEFAULT 'active', created_at timestamptz DEFAULT now() - interval '2 years');
CREATE TABLE sits(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, status text, published_at timestamptz,
  created_at timestamptz DEFAULT now(), moderation_hidden_at timestamptz, hidden_at timestamptz);
CREATE TABLE small_missions(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, latitude numeric, longitude numeric,
  status text DEFAULT 'open', created_at timestamptz DEFAULT now(), moderation_hidden_at timestamptz, hidden_at timestamptz);
CREATE TABLE small_mission_responses(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), mission_id uuid);
CREATE TABLE outings(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organizer_id uuid, latitude numeric, longitude numeric,
  created_at timestamptz DEFAULT now(), hidden_at timestamptz, cancelled_at timestamptz);
CREATE TABLE walks(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), author_id uuid, status text, start_lat double precision,
  start_lng double precision, reviewed_at timestamptz);
CREATE TABLE community_questions(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), author_id uuid, latitude double precision,
  longitude double precision, is_hidden boolean DEFAULT false, created_at timestamptz DEFAULT now());
CREATE TABLE city_guides(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), city text, slug text, department text, postal_code text,
  published boolean DEFAULT true, latitude double precision, longitude double precision);
CREATE TABLE outbox(path text);
CREATE FUNCTION public.enqueue_seo_url(p_path text) RETURNS void LANGUAGE sql AS $$ INSERT INTO outbox VALUES (p_path) $$;
CREATE TABLE excluded(id uuid PRIMARY KEY);
CREATE FUNCTION public.keys_is_excluded(p_user uuid) RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT p_user IS NULL OR EXISTS (SELECT 1 FROM excluded WHERE id = p_user) $$;
CREATE FUNCTION public.keys_rewards_open_for(p_viewer uuid) RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT true $$;
CREATE TABLE errors(where_ text, msg text);
CREATE FUNCTION public.keys_log_error(p_where text, p_state text, p_message text, p_context jsonb DEFAULT '{}'::jsonb, p_severity text DEFAULT 'error')
  RETURNS void LANGUAGE sql AS $$ INSERT INTO errors VALUES (p_where, p_message) $$;
CREATE FUNCTION public.haversine_km(lat1 double precision, lng1 double precision, lat2 double precision, lng2 double precision)
  RETURNS double precision LANGUAGE sql IMMUTABLE AS $$ SELECT 111.0 * sqrt(power(lat2 - lat1, 2) + power((lng2 - lng1) * cos(radians(lat1)), 2)) $$;
CREATE TABLE public.keys_actions(code text PRIMARY KEY, famille text, libelle text, points int, points_min int, points_max int,
  cap_count int, cap_period text, is_fact boolean DEFAULT false, confirme_par text, active boolean DEFAULT true);
CREATE TABLE public.keys_ledger(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, action_code text NOT NULL,
  points int NOT NULL, source_table text NOT NULL, source_id uuid NOT NULL, group_id uuid, occurred_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(), origin text NOT NULL, reverses_id uuid, reason text, created_by uuid);
CREATE UNIQUE INDEX keys_ledger_un_fait ON public.keys_ledger (action_code, user_id, source_id) WHERE reverses_id IS NULL;
`);
await db.exec(fnFrom(m0203, 'keys_award'));
await db.exec(fnFrom(m0215, 'keys_commune_key'));
await db.exec(fnFrom(m0215, 'keys_region'));
await db.exec(fnFrom(m0215, 'keys_dept_from_postal'));
await db.exec(fnFrom(m0218, 'walk_guide_for'));
await db.exec(fnFrom(m0221, 'keys_season_start'));

const one = async (sql, p) => (await db.query(sql, p)).rows[0];
const as = (u) => db.exec(`SELECT set_config('request.jwt.claim.sub', '${u ?? ''}', false)`);
const id = (n) => `0000000${n}-0000-0000-0000-000000000000`;
const [ana, ben, cle, dan, eve, team] = [1, 2, 3, 4, 5, 6].map(id);

// Lyon (centre 45.76, 4.835) et Villeurbanne (45.77, 4.88) se chevauchent ; Colmar loin.
await db.exec(`
INSERT INTO city_guides(city, slug, department, postal_code, latitude, longitude) VALUES
  ('Lyon', 'lyon', 'Rhône', '69000', 45.76, 4.835), ('Villeurbanne', 'villeurbanne', '69', '69100', 45.77, 4.88), ('Colmar', 'colmar', 'Haut-Rhin', '68000', 48.08, 7.36);
INSERT INTO profiles(id, first_name, city, latitude, longitude) VALUES
  ('${ana}', 'Ana', 'Lyon', 45.765, 4.84), ('${ben}', 'Ben', 'Lyon', 45.75, 4.83), ('${cle}', 'Clé', 'Lyon', 45.77, 4.85),
  ('${dan}', 'Dan', 'Colmar', 48.08, 7.36), ('${eve}', 'Ève', 'Lyon', 45.76, 4.84), ('${team}', 'Équipe', 'Lyon', 45.76, 4.835);
INSERT INTO excluded VALUES ('${team}');
`);

// Gestes de la saison d'avant (automne) : 2 gardes à Lyon, objectif = 4.
const season = (await one(`SELECT public.keys_season_start((now() AT TIME ZONE 'Europe/Paris')::date) AS s`)).s;
const seasonIso = season.toISOString().slice(0, 10);
await db.query(`INSERT INTO sits(user_id, status, published_at) VALUES
  ($1, 'completed', $3::date - interval '20 days'), ($2, 'expired', $3::date - interval '40 days')`, [ana, ben, seasonIso]);

await db.exec(m0221
  .replace(/^(GRANT|REVOKE|ALTER TABLE|DROP POLICY|CREATE POLICY|COMMENT ON).*$/gm, '')
  .replace(/^\s+USING \(user_id = auth\.uid\(\)\);$/m, ''));
ok('migration 0221 appliquée, premier calcul et tâche keys-coin-daily posés');
assert.equal((await one(`SELECT region FROM public.keys_coin_stats WHERE guide_slug = 'lyon'`)).region, 'inconnue', 'département écrit en toutes lettres');
await db.exec(m0222.replace(/^(GRANT|REVOKE|COMMENT ON).*$/gm, ''));
assert.equal((await one(`SELECT region FROM public.keys_coin_stats WHERE guide_slug = 'lyon'`)).region, 'auvergne_rhone_alpes');
assert.equal((await one(`SELECT region FROM public.keys_coin_stats WHERE guide_slug = 'colmar'`)).region, 'grand_est');
await db.query(`SELECT public.keys_coin_refresh()`);
assert.equal((await one(`SELECT region FROM public.keys_coin_stats WHERE guide_slug = 'lyon'`)).region, 'auvergne_rhone_alpes');
ok('migration 0222 : région lue sur le code postal du guide, gardée au calcul suivant');

assert.equal((await one(`SELECT schedule FROM cron.job WHERE jobname = 'keys-coin-daily'`)).schedule, '51 3 * * *');
assert.equal(String(await one(`SELECT public.keys_season_start('2027-01-15') AS s`).then((r) => r.s.toISOString().slice(0, 10))), '2026-12-01');
assert.equal(String(await one(`SELECT public.keys_season_start('2027-03-02') AS s`).then((r) => r.s.toISOString().slice(0, 10))), '2027-03-01');
assert.equal(String(await one(`SELECT public.keys_season_start('2026-11-30') AS s`).then((r) => r.s.toISOString().slice(0, 10))), '2026-09-01');
ok('saisons : hiver de décembre à février, printemps en mars, automne en septembre');

let lyon = await one(`SELECT * FROM public.public_coin_stats WHERE guide_slug = 'lyon'`);
assert.equal(lyon.season_target, 4);
assert.equal(lyon.season_done, 0);
assert.equal(lyon.region, 'auvergne_rhone_alpes');
assert.equal((await one(`SELECT season_target FROM public.public_coin_stats WHERE guide_slug = 'colmar'`)).season_target, 3);
ok('objectif : 2 gestes avant la saison + 2 = 4 à Lyon, 3 au moins à Colmar');

// Gestes de la saison : garde-fous.
await db.query(`INSERT INTO sits(user_id, status, published_at, moderation_hidden_at) VALUES
  ($1, 'published', now(), NULL), ($1, 'draft', now(), NULL), ($1, 'cancelled', now(), NULL), ($1, 'published', now(), now()),
  ($2, 'published', now(), NULL)`, [ana, team]);
const fresh = (await one(`INSERT INTO small_missions(user_id, latitude, longitude) VALUES ($1, 45.76, 4.84) RETURNING id`, [ben])).id;
await db.query(`INSERT INTO small_missions(user_id, latitude, longitude, created_at) VALUES ($1, 45.76, 4.84, now() - interval '8 days')`, [cle]);
const answered = (await one(`INSERT INTO small_missions(user_id, latitude, longitude, status) VALUES ($1, 45.76, 4.84, 'cancelled') RETURNING id`, [eve])).id;
await db.query(`INSERT INTO small_mission_responses(mission_id) VALUES ($1)`, [answered]);
await db.query(`INSERT INTO walks(author_id, status, start_lat, start_lng, reviewed_at) VALUES ($1, 'publiee', 45.76, 4.83, now()), ($1, 'en_relecture', 45.76, 4.83, NULL)`, [ben]);
await db.query(`INSERT INTO community_questions(author_id, latitude, longitude, is_hidden) VALUES ($1, 45.76, 4.83, false), ($1, 45.76, 4.83, true)`, [cle]);
await db.query(`INSERT INTO outings(organizer_id, latitude, longitude, cancelled_at) VALUES ($1, 48.08, 7.36, NULL)`, [dan]);
await db.query(`INSERT INTO profiles(id, first_name, latitude, longitude, created_at) VALUES ($1, 'Nouvelle', 45.76, 4.835, now())`, [id(7)]);

await db.query(`SELECT public.keys_coin_refresh()`);
lyon = await one(`SELECT * FROM public.public_coin_stats WHERE guide_slug = 'lyon'`);
const lyonRow = await one(`SELECT gardes, coups_de_main, sorties, balades, questions, nouveaux, gestes, season_done FROM public.keys_coin_stats WHERE guide_slug = 'lyon'`);
assert.equal(lyonRow.coups_de_main, 2, 'coup de main de 8 jours et coup de main annulé mais répondu ; celui du jour attend');
assert.equal(lyonRow.balades, 1);
assert.equal(lyonRow.questions, 1);
assert.equal(lyonRow.sorties, 0);
assert.ok(lyonRow.nouveaux >= 1);
assert.equal(lyonRow.season_done, 5, 'garde publiée, 2 coups de main, balade, question');
assert.equal(lyonRow.gardes, 3, '2 gardes d\'automne dans les 90 jours et 1 de la saison');
assert.equal(lyonRow.gestes, 7);
ok('garde-fous : brouillon, annulée, masquée, compte exclu, coup de main du jour sans réponse, balade en relecture, question masquée hors du compte');

assert.equal((await one(`SELECT sorties FROM public.keys_coin_stats WHERE guide_slug = 'colmar'`)).sorties, 1);
assert.equal((await one(`SELECT season_target FROM public.keys_coin_stats WHERE guide_slug = 'lyon'`)).season_target, 4, 'objectif fixé au premier calcul de la saison');
ok('sortie comptée à Colmar seulement, objectif de la saison inchangé');

// Objectif atteint (5 sur 4) : 20 points et timbre à chaque contributeur, une fois.
const paid = (await db.query(`SELECT user_id, points FROM public.keys_ledger WHERE action_code = 'objectif_coin' ORDER BY user_id`)).rows;
assert.deepEqual(paid.map((r) => r.user_id).sort(), [ana, ben, cle, eve].sort());
assert.ok(paid.every((r) => r.points === 20));
assert.equal((await one(`SELECT count(*)::int AS n FROM public.keys_member_season_stamps`)).n, 4);
assert.equal((await one(`SELECT count(*)::int AS n FROM public.keys_member_season_stamps WHERE region = 'auvergne_rhone_alpes'`)).n, 4);
assert.equal((await one(`SELECT count(*)::int AS n FROM public.keys_ledger WHERE user_id = $1`, [team])).n, 0);
assert.equal((await one(`SELECT season_reached FROM public.public_coin_stats WHERE guide_slug = 'lyon'`)).season_reached, true);
ok('objectif atteint : 20 points et timbre aux 4 contributeurs, rien pour un compte exclu');

// Villeurbanne chevauche Lyon : objectif atteint aussi, mais aucun second paiement.
const vil = await one(`SELECT season_done, season_target, season_reached FROM public.public_coin_stats WHERE guide_slug = 'villeurbanne'`);
assert.ok(vil.season_reached && vil.season_done >= vil.season_target);
await db.query(`SELECT public.keys_coin_refresh()`);
assert.equal((await one(`SELECT count(*)::int AS n FROM public.keys_ledger WHERE action_code = 'objectif_coin'`)).n, 4);
assert.equal((await one(`SELECT count(*)::int AS n FROM public.keys_member_season_stamps`)).n, 4);
ok('coins qui se chevauchent et calcul relancé : une seule fois par saison et par membre');

// Copie robots : guide remis en file quand ses chiffres changent.
assert.ok((await one(`SELECT count(*)::int AS n FROM outbox WHERE path = '/guides/lyon'`)).n >= 1);
await db.exec(`DELETE FROM outbox WHERE true`);
await db.query(`SELECT public.keys_coin_refresh()`);
assert.equal((await one(`SELECT count(*)::int AS n FROM outbox`)).n, 0);
ok('guide remis en file Prerender seulement quand ses chiffres changent');

// Coin du membre connecté.
await as(ana);
const mine = (await one(`SELECT public.keys_my_coin() AS c`)).c;
assert.equal(mine.guide_slug, 'lyon');
assert.equal(mine.mine, 1);
assert.equal(mine.season_stamp, true);
await as(dan);
const theirs = (await one(`SELECT public.keys_my_coin() AS c`)).c;
assert.equal(theirs.guide_slug, 'colmar');
assert.equal(theirs.mine, 1, 'sa sortie de la saison à Colmar');
await as(null);
assert.equal((await one(`SELECT public.keys_my_coin() AS c`)).c, null);
ok('coin du membre : guide le plus proche, ses gestes de la saison, son timbre ; rien sans session');

// Lecture publique sans prénom ni identifiant de membre.
const cols = (await db.query(`SELECT column_name FROM information_schema.columns WHERE table_name = 'public_coin_stats'`)).rows.map((r) => r.column_name);
assert.ok(!cols.some((c) => /user|name|first|email|address/.test(c)), cols.join(','));
ok('lecture publique : totaux anonymes seulement');

assert.equal((await one(`SELECT count(*)::int AS n FROM errors`)).n, 0, JSON.stringify((await db.query('SELECT * FROM errors')).rows));
console.log(`CLE6 le coin : ${passed.length} contrôles passés`);
for (const p of passed) console.log(`  ok ${p}`);
