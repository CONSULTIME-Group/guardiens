// Lot CLE4a (migration 0215), sur Postgres local (PGlite).
// Chaîne des cartes et des timbres, avec keys_award de 0203 tel qu'en
// production : fait au registre -> déclencheur -> cartes remplies -> « Carte
// débloquée » payée une fois au barème de la carte ; timbre par commune, sans
// doublon d'écriture ; membre exclu -> carte sans point ; rattrapage sans
// moment « carte gagnée » ; activité de sortie lue par les cartes « Sortir ».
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
  const end = sql.indexOf('$function$;', sql.indexOf('AS $function$', i)) + '$function$;'.length;
  return sql.slice(i, end);
}
function blockFrom(sql, start, endMarker) {
  const i = sql.indexOf(start);
  assert.ok(i >= 0, `bloc ${start} introuvable`);
  return sql.slice(i, sql.indexOf(endMarker, i) + endMarker.length);
}

const m0203 = read('0203_cle1_registre.sql');
const m0215 = read('0215_cle4a_cartes_timbres.sql');

await db.exec(`
CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
CREATE SCHEMA auth;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
CREATE TYPE app_role AS ENUM('admin','user');
CREATE TABLE profiles(id uuid PRIMARY KEY, account_status text DEFAULT 'active', city text);
CREATE TABLE excluded(id uuid PRIMARY KEY);
CREATE FUNCTION public.keys_is_excluded(p_user uuid) RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT EXISTS (SELECT 1 FROM excluded WHERE id = p_user) $$;
CREATE TABLE errors(where_ text, msg text);
CREATE FUNCTION public.keys_log_error(p_where text, p_state text, p_message text, p_context jsonb DEFAULT '{}'::jsonb, p_severity text DEFAULT 'error')
  RETURNS void LANGUAGE sql AS $$ INSERT INTO errors VALUES (p_where, p_message) $$;
CREATE FUNCTION public.has_role(_user_id uuid, _role app_role) RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT false $$;
CREATE TABLE feature_flags(key text PRIMARY KEY, enabled boolean);
INSERT INTO feature_flags VALUES ('keys_enabled', true);
CREATE TABLE notification_preferences(user_id uuid PRIMARY KEY, profile_visibility text);
CREATE FUNCTION public.profile_visible_to_viewer(_subject uuid, _visibility text) RETURNS boolean LANGUAGE sql STABLE
  AS $$ SELECT coalesce(_visibility, 'all') = 'all' OR auth.uid() IS NOT NULL $$;
CREATE TABLE keys_member_settings(user_id uuid PRIMARY KEY, show_grade boolean DEFAULT true, show_stamps boolean DEFAULT true);
CREATE TABLE keys_member_quests(user_id uuid, week_start date, status text);
CREATE TABLE geocode_cache(id serial, city_name text, normalized_name text, lat double precision, lng double precision, created_at timestamptz DEFAULT now());
CREATE TABLE pets(id serial, property_id uuid, species text);
CREATE TABLE sits(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, status text, city text, departement_code text,
  start_date date, end_date date, property_id uuid);
CREATE TABLE applications(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), sit_id uuid, sitter_id uuid, status text);
CREATE TABLE small_missions(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, city text, postal_code text, mission_type text, category text);
CREATE TABLE outings(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organizer_id uuid, city text, postal_code text, category text,
  activity text, reserved int DEFAULT 1, place_kind text DEFAULT 'public');
CREATE TABLE outing_attendees(outing_id uuid, user_id uuid, status text);

CREATE TABLE public.keys_actions(code text PRIMARY KEY, points int, points_min int, points_max int, cap_count int, cap_period text, active boolean DEFAULT true);
INSERT INTO public.keys_actions VALUES
  ('garde_realisee', 30, NULL, NULL, NULL, NULL, true),
  ('coup_de_main_realise', 15, NULL, NULL, NULL, NULL, true),
  ('sortie_rejointe', 5, NULL, NULL, 8, 'month', true),
  ('reponse_72h', 5, NULL, NULL, 5, 'group', true),
  ('carte_debloquee', 10, 10, 30, NULL, NULL, true),
  ('quete_terminee', 10, 10, 30, NULL, NULL, true);
CREATE TABLE public.keys_ledger(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, action_code text NOT NULL,
  points int NOT NULL, source_table text NOT NULL, source_id uuid NOT NULL, group_id uuid, occurred_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(), origin text NOT NULL, reverses_id uuid, reason text, created_by uuid);
CREATE UNIQUE INDEX keys_ledger_un_fait ON public.keys_ledger (action_code, user_id, source_id) WHERE reverses_id IS NULL;
`);

await db.exec(fnFrom(m0203, 'keys_award'));
await db.exec(blockFrom(m0215, 'CREATE TABLE IF NOT EXISTS public.keys_cards', 'ON CONFLICT (code) DO NOTHING;').replace(/^GRANT.*$|^REVOKE.*$|^ALTER TABLE.*$|^DROP POLICY.*$|^CREATE POLICY.*$/gm, ''));
await db.exec(blockFrom(m0215, 'CREATE TABLE IF NOT EXISTS public.keys_member_cards', 'PRIMARY KEY (user_id, card_code)\n);'));
await db.exec(blockFrom(m0215, 'CREATE TABLE IF NOT EXISTS public.keys_member_stamps', 'PRIMARY KEY (user_id, commune_key)\n);'));
for (const f of ['keys_commune_key', 'keys_dept_from_postal', 'keys_region', 'keys_quest_best_streak', 'keys_card_conditions',
  'keys_refresh_rewards', 'keys_on_ledger_rewards', 'keys_rewards_open_for', 'keys_my_rewards', 'keys_mark_rewards_seen', 'keys_set_profile_cards']) {
  await db.exec(fnFrom(m0215, f));
}
await db.exec(`CREATE TRIGGER trg_keys_ledger_rewards AFTER INSERT ON public.keys_ledger FOR EACH ROW EXECUTE FUNCTION public.keys_on_ledger_rewards();`);
await db.exec(blockFrom(m0215, 'CREATE OR REPLACE VIEW public.member_stamps_public', 'public.keys_rewards_open_for(auth.uid());'));

const one = async (sql, params) => (await db.query(sql, params)).rows[0];
const all = async (sql, params) => (await db.query(sql, params)).rows;
const cards = async (u) => (await all(`SELECT card_code FROM keys_member_cards WHERE user_id = $1 ORDER BY card_code`, [u])).map((r) => r.card_code);
const cardPoints = async (u) => Number((await one(`SELECT coalesce(sum(points),0) AS p FROM keys_ledger WHERE user_id=$1 AND action_code='carte_debloquee'`, [u])).p);
const as = async (u) => db.exec(`SELECT set_config('request.jwt.claim.sub', '${u ?? ''}', false)`);

const sitter = '11111111-1111-1111-1111-111111111111';
const owner = '22222222-2222-2222-2222-222222222222';
const team = '33333333-3333-3333-3333-333333333333';
const prop = '55555555-5555-5555-5555-555555555555';
await db.exec(`INSERT INTO profiles(id) VALUES ('${sitter}'), ('${owner}'), ('${team}');
  INSERT INTO excluded VALUES ('${team}');
  INSERT INTO pets(property_id, species) VALUES ('${prop}', 'dog');
  INSERT INTO geocode_cache(city_name, normalized_name, lat, lng) VALUES ('Écully, France', 'ecully|france', 45.7754, 4.7786);`);

// 1. Une garde réalisée au registre : cartes du gardien et du propriétaire, payées une fois.
const sit1 = (await one(`INSERT INTO sits(user_id, status, city, departement_code, start_date, end_date, property_id)
  VALUES ($1, 'completed', 'Écully', '69', '2026-11-01', '2026-11-20', $2) RETURNING id`, [owner, prop])).id;
await db.query(`INSERT INTO applications(sit_id, sitter_id, status) VALUES ($1, $2, 'accepted')`, [sit1, sitter]);
await db.query(`SELECT public.keys_award($1, 'garde_realisee', 'sits', $2)`, [sitter, sit1]);
await db.query(`SELECT public.keys_award($1, 'garde_realisee', 'sits', $2)`, [owner, sit1]);
assert.deepEqual(await cards(sitter), ['chien_garde', 'cle_confiee', 'gamelle_a_son_nom', 'longues_vacances']);
assert.equal(await cardPoints(sitter), 10 + 10 + 10 + 20);
assert.deepEqual(await cards(owner), ['retour_maison']);
ok('garde au registre : cartes du gardien (dont 19 jours, longues vacances) et du propriétaire, barème de chaque carte');

// 2. Un second passage ne double ni les cartes ni les points.
await db.query(`SELECT public.keys_refresh_rewards($1, 'daily')`, [sitter]);
assert.equal((await cards(sitter)).length, 4);
assert.equal(await cardPoints(sitter), 50);
ok('second passage : aucune carte ni aucun point en double');

// 3. Timbre : une commune, centre lu dans geocode_cache, même commune écrite autrement sans doublon.
const st = await all(`SELECT commune, region, latitude FROM keys_member_stamps WHERE user_id = $1`, [sitter]);
assert.equal(st.length, 1);
assert.equal(st[0].region, 'auvergne_rhone_alpes');
assert.ok(Math.abs(Number(st[0].latitude) - 45.7754) < 0.001);
const sit2 = (await one(`INSERT INTO sits(user_id, status, city, departement_code, start_date, end_date, property_id)
  VALUES ($1, 'completed', 'ECULLY', '69', '2026-12-01', '2026-12-03', $2) RETURNING id`, [owner, prop])).id;
await db.query(`INSERT INTO applications(sit_id, sitter_id, status) VALUES ($1, $2, 'accepted')`, [sit2, sitter]);
await db.query(`SELECT public.keys_award($1, 'garde_realisee', 'sits', $2)`, [sitter, sit2]);
assert.equal(Number((await one(`SELECT count(*) AS n FROM keys_member_stamps WHERE user_id = $1`, [sitter])).n), 1);
ok('timbre : une commune, une ligne, centre de la commune, région');

// 4. Un même gardien revient : carte du propriétaire.
await db.query(`SELECT public.keys_award($1, 'garde_realisee', 'sits', $2)`, [owner, sit2]);
assert.ok((await cards(owner)).includes('gardien_revenu'));
ok('gardien revenu : carte du propriétaire à la deuxième garde du même gardien');

// 5. Membre exclu : carte enregistrée, aucun point.
const sit3 = (await one(`INSERT INTO sits(user_id, status, city, start_date, end_date) VALUES ($1, 'completed', 'Lyon', '2026-10-01', '2026-10-03') RETURNING id`, [owner])).id;
await db.query(`SELECT public.keys_refresh_rewards($1, 'live')`, [team]);
await db.query(`INSERT INTO keys_ledger(user_id, action_code, points, source_table, source_id, occurred_at, origin) VALUES ($1, 'garde_realisee', 0, 'sits', $2, now(), 'live')`, [team, sit3]);
assert.ok((await cards(team)).includes('cle_confiee'));
assert.equal(await cardPoints(team), 0);
ok('membre exclu : carte cochée, 0 point');

// 6. Activité de sortie : une randonnée rejointe ouvre « Les chaussures de marche » ; le rattrapage ne crée aucun moment « carte gagnée ».
const walker = '66666666-6666-6666-6666-666666666666';
await db.exec(`INSERT INTO profiles(id) VALUES ('${walker}')`);
const out = (await one(`INSERT INTO outings(organizer_id, city, postal_code, category, activity) VALUES ($1, 'Saint-Cyr-au-Mont-d''Or', '69450', 'velo', 'randonnee') RETURNING id`, [owner])).id;
await db.query(`INSERT INTO keys_ledger(user_id, action_code, points, source_table, source_id, occurred_at, origin) VALUES ($1, 'sortie_rejointe', 5, 'outings', $2, now(), 'backfill')`, [walker, out]);
await db.query(`SELECT public.keys_refresh_rewards($1, 'backfill')`, [walker]);
assert.deepEqual(await cards(walker), ['ballon', 'chaussures_de_marche']);
assert.equal(Number((await one(`SELECT count(*) AS n FROM keys_member_cards WHERE user_id = $1 AND seen_at IS NULL`, [walker])).n), 0);
const ws = await one(`SELECT commune, departement_code FROM keys_member_stamps WHERE user_id = $1`, [walker]);
assert.equal(ws.departement_code, '69');
ok('sortie randonnée : cartes Sortir ; rattrapage sans moment « carte gagnée » ; département lu du code postal');

// 7. Lecture du membre : nouveautés, puis vues ; trois cartes au plus sur le profil.
await as(sitter);
const mine = (await one(`SELECT public.keys_my_rewards() AS r`)).r;
assert.ok(mine.cards.some((c) => c.code === 'cle_confiee' && c.earned && c.new));
assert.ok(mine.cards.some((c) => c.code === 'cartes_du_jeudi' && !c.earned));
assert.ok(!mine.cards.some((c) => c.code === 'fontaine'));
await db.query(`SELECT public.keys_mark_rewards_seen()`);
const again = (await one(`SELECT public.keys_my_rewards() AS r`)).r;
assert.ok(again.cards.every((c) => !c.new));
await assert.rejects(db.query(`SELECT public.keys_set_profile_cards(ARRAY['a','b','c','d'])`), /KEYS_PROFILE_CARDS_MAX_3/);
assert.equal((await one(`SELECT public.keys_set_profile_cards(ARRAY['cle_confiee','chien_garde']) AS n`)).n, 2);
ok('lecture du membre : nouveautés puis vues, cartes inactives absentes, trois cartes au plus');

// 8. Timbres publics : réglage coupé ou profil réservé aux connectés.
await as(null);
assert.equal(Number((await one(`SELECT count(*) AS n FROM member_stamps_public WHERE user_id = $1`, [sitter])).n), 1);
await db.query(`INSERT INTO keys_member_settings(user_id, show_stamps) VALUES ($1, false)`, [sitter]);
assert.equal(Number((await one(`SELECT count(*) AS n FROM member_stamps_public WHERE user_id = $1`, [sitter])).n), 0);
await db.query(`INSERT INTO notification_preferences(user_id, profile_visibility) VALUES ($1, 'members')`, [walker]);
assert.equal(Number((await one(`SELECT count(*) AS n FROM member_stamps_public WHERE user_id = $1`, [walker])).n), 0);
ok('timbres publics : réglage et visibilité du profil respectés');

const errs = await all(`SELECT * FROM errors`);
assert.equal(errs.length, 0, `erreurs journalisées : ${JSON.stringify(errs)}`);
ok('aucune erreur journalisée');

console.log(`test-cle4a-cartes OK (${passed.length} contrôles)`);
for (const p of passed) console.log(`  - ${p}`);
