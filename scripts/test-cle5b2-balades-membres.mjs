// Lot CLE5b2a (migration 0218), sur Postgres local (PGlite).
// Balade d'un membre : départ à 300 m du domicile et du logement gardé, texte
// de 120 signes, numéros retirés et signalés, trois en attente au plus, garde
// d'un autre refusée ; relecture (correction avec un mot, publication, adresse,
// file Prerender, message) ; lectures publiques ; merci.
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
const m0216 = read('0216_cle5b1_balades.sql');
const m0218 = read('0218_cle5b2_balades_membres.sql');

await db.exec(`
CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
CREATE SCHEMA auth;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
CREATE TYPE app_role AS ENUM('admin','user');
CREATE TABLE admins(id uuid PRIMARY KEY);
CREATE FUNCTION public.has_role(_user_id uuid, _role app_role) RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT EXISTS (SELECT 1 FROM admins WHERE id = _user_id) $$;
CREATE TABLE profiles(id uuid PRIMARY KEY, first_name text, latitude double precision, longitude double precision,
  account_status text DEFAULT 'active', last_seen_at timestamptz DEFAULT now());
CREATE TABLE notification_preferences(user_id uuid PRIMARY KEY, profile_visibility text);
CREATE FUNCTION public.profile_visible_to_viewer(_subject uuid, _visibility text) RETURNS boolean LANGUAGE sql STABLE
  AS $$ SELECT coalesce(_visibility, 'all') = 'all' OR auth.uid() IS NOT NULL $$;
CREATE TABLE properties(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid);
CREATE TABLE sits(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, property_id uuid, status text, city text);
CREATE TABLE applications(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), sit_id uuid, sitter_id uuid, status text);
CREATE TABLE city_guides(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), city text, slug text, published boolean DEFAULT true,
  latitude double precision, longitude double precision);
CREATE TABLE city_guide_places(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), city_guide_id uuid, name text, category text,
  latitude numeric, longitude numeric, address text);
CREATE TABLE notifications(user_id uuid, type text, title text, body text, link text);
CREATE TABLE outbox(path text);
CREATE FUNCTION public.enqueue_seo_url(p_path text) RETURNS void LANGUAGE sql AS $$ INSERT INTO outbox VALUES (p_path) $$;
CREATE TABLE excluded(id uuid PRIMARY KEY);
CREATE FUNCTION public.keys_is_excluded(p_user uuid) RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT EXISTS (SELECT 1 FROM excluded WHERE id = p_user) $$;
CREATE TABLE errors(where_ text, msg text);
CREATE FUNCTION public.keys_log_error(p_where text, p_state text, p_message text, p_context jsonb DEFAULT '{}'::jsonb, p_severity text DEFAULT 'error')
  RETURNS void LANGUAGE sql AS $$ INSERT INTO errors VALUES (p_where, p_message) $$;
CREATE FUNCTION public.haversine_km(lat1 double precision, lng1 double precision, lat2 double precision, lng2 double precision)
  RETURNS double precision LANGUAGE sql IMMUTABLE AS $$ SELECT 111.0 * sqrt(power(lat2 - lat1, 2) + power((lng2 - lng1) * cos(radians(lat1)), 2)) $$;
CREATE TABLE public.keys_actions(code text PRIMARY KEY, famille text, libelle text, points int, points_min int, points_max int,
  cap_count int, cap_period text, is_fact boolean DEFAULT false, confirme_par text, active boolean DEFAULT true);
INSERT INTO public.keys_actions(code, famille, libelle, points, cap_count, cap_period, is_fact, confirme_par) VALUES
  ('balade_publiee', 'balades', 'Balade publiée', 10, 4, 'month', true, 'équipe'),
  ('merci_recu', 'balades', 'Merci reçu', 1, 20, 'group', false, 'membre actif');
CREATE TABLE public.keys_ledger(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, action_code text NOT NULL,
  points int NOT NULL, source_table text NOT NULL, source_id uuid NOT NULL, group_id uuid, occurred_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(), origin text NOT NULL, reverses_id uuid, reason text, created_by uuid);
CREATE UNIQUE INDEX keys_ledger_un_fait ON public.keys_ledger (action_code, user_id, source_id) WHERE reverses_id IS NULL;
`);
await db.exec(fnFrom(m0203, 'keys_award'));
await db.exec(fnFrom(m0215, 'keys_commune_key'));
await db.exec(m0216.replace(/^(GRANT|REVOKE|ALTER TABLE|DROP POLICY|CREATE POLICY|COMMENT ON).*$/gm, '')
  .replace(/^\s+USING \(author_id = auth\.uid\(\).*$/m, ''));
await db.exec(m0218.replace(/^(GRANT|REVOKE|ALTER TABLE public\.walk_thanks|COMMENT ON).*$/gm, ''));

const one = async (sql, p) => (await db.query(sql, p)).rows[0];
const as = (u) => db.exec(`SELECT set_config('request.jwt.claim.sub', '${u ?? ''}', false)`);
const fails = async (sql, p, code) => {
  try { await db.query(sql, p); } catch (e) { assert.match(String(e.message), new RegExp(code)); return; }
  assert.fail(`attendu ${code}`);
};
const claire = '11111111-1111-1111-1111-111111111111';
const owner = '22222222-2222-2222-2222-222222222222';
const admin = '33333333-3333-3333-3333-333333333333';
const marc = '44444444-4444-4444-4444-444444444444';
await db.exec(`INSERT INTO profiles(id, first_name, latitude, longitude) VALUES
  ('${claire}', 'Claire', 45.80, 4.80), ('${owner}', 'Paul', 45.76, 4.83), ('${admin}', 'Équipe', NULL, NULL), ('${marc}', 'Marc', 45.70, 4.90);
  INSERT INTO admins VALUES ('${admin}');
  INSERT INTO city_guides(city, slug, latitude, longitude) VALUES ('Lyon', 'lyon', 45.76, 4.835);`);
const sit = (await one(`INSERT INTO sits(user_id, status, city) VALUES ($1, 'completed', 'Lyon') RETURNING id`, [owner])).id;
await db.query(`INSERT INTO applications(sit_id, sitter_id, status) VALUES ($1, $2, 'accepted')`, [sit, claire]);
const photo = `https://x.supabase.co/storage/v1/object/public/mission-photos/${claire}/a.webp`;
const walk = (o = {}) => JSON.stringify({
  name: 'Du Rosaire aux jardins', city: 'Lyon', guide_slug: 'lyon', start_label: 'Chemin du Rosaire', start_lat: 45.762, start_lng: 4.822,
  duration_min: 45, distance_band: '2_4', shape: 'boucle', leash: 'laisse', water: true, shade: true,
  body: 'Une montée à l\'ombre par le chemin du Rosaire jusqu\'à l\'esplanade, puis le retour par les jardins. Bonnes chaussures conseillées, la pente est raide.',
  photos: [photo, 'https://ailleurs.fr/b.jpg'], ...o });

// 1. Garde d'un autre membre refusée ; départ trop près du logement gardé refusé.
await as(marc);
await fails(`SELECT public.walk_save_member($1::jsonb, $2)`, [walk(), sit], 'WALK_SIT_NOT_YOURS');
await as(claire);
await fails(`SELECT public.walk_save_member($1::jsonb, $2)`, [walk({ start_lat: 45.761, start_lng: 4.831 }), sit], 'WALK_START_TOO_CLOSE');
await fails(`SELECT public.walk_save_member($1::jsonb, NULL)`, [walk({ body: 'Trop court.' })], 'WALK_BODY_TOO_SHORT');
ok('garde d\'un autre, départ près du logement gardé, texte court : refusés');

// 2. Enregistrement : numéro retiré et signalé, photo d'ailleurs écartée, guide trouvé.
const w1 = (await one(`SELECT public.walk_save_member($1::jsonb, $2) AS w`, [walk({ body: walk() && JSON.parse(walk()).body + ' Appelez le 06 12 34 56 78.' }), sit])).w;
assert.equal(w1.status, 'en_relecture');
assert.equal(w1.guide_slug, 'lyon');
assert.ok(!w1.body.includes('06 12'));
assert.deepEqual(w1.auto_flags, ['coordonnees_retirees']);
assert.deepEqual(w1.photos, [photo]);
ok('numéro retiré et signalé, photo hors du dossier du membre écartée, guide de Lyon');

// 3. Trois en attente au plus.
await one(`SELECT public.walk_save_member($1::jsonb, NULL)`, [walk({ name: 'Deuxième balade' })]);
await one(`SELECT public.walk_save_member($1::jsonb, NULL)`, [walk({ name: 'Troisième balade' })]);
await fails(`SELECT public.walk_save_member($1::jsonb, NULL)`, [walk({ name: 'Quatrième balade' })], 'WALK_TOO_MANY_PENDING');
ok('trois balades en attente au plus');

// 4. File d'équipe ; correction avec un mot ; publication.
await as(claire);
assert.equal((await one(`SELECT public.walk_admin_queue() AS q`)).q, null);
await as(admin);
const q = (await one(`SELECT public.walk_admin_queue() AS q`)).q;
assert.equal(q.length, 3);
assert.equal(q.find((x) => x.id === w1.id).from_sit, true);
await fails(`SELECT public.walk_review($1, 'a_corriger', NULL)`, [w1.id], 'WALK_NOTE_REQUIRED');
await one(`SELECT public.walk_review($1, 'a_corriger', 'Où est le point d''eau ?')`, [w1.id]);
await as(claire);
const w1b = (await one(`SELECT public.walk_save_member($1::jsonb, $2, $3) AS w`, [walk(), sit, w1.id])).w;
assert.equal(w1b.status, 'en_relecture');
await as(admin);
const r = (await one(`SELECT public.walk_review($1, 'publiee', NULL) AS r`, [w1.id])).r;
assert.equal(r.guide_slug, 'lyon');
assert.match(r.slug, /^du-rosaire-aux-jardins-[0-9a-f]{6}$/);
assert.deepEqual((await db.query(`SELECT path FROM outbox ORDER BY path`)).rows.map((x) => x.path), ['/guides/lyon', `/guides/lyon/balades/${r.slug}`]);
assert.equal(Number((await one(`SELECT count(*) AS n FROM notifications WHERE user_id = $1`, [claire])).n), 2);
assert.equal(Number((await one(`SELECT sum(points) AS n FROM keys_ledger WHERE user_id = $1 AND action_code = 'balade_publiee'`, [claire])).n), 10);
ok('file d\'équipe, correction avec un mot, publication : adresse, file Prerender, message, 10 points');

// 5. Lectures publiques (visiteur).
await as(null);
const list = (await one(`SELECT public.get_city_walks('lyon', 6) AS l`)).l;
assert.equal(list.total, 1);
assert.equal(list.walks[0].from_sit, true);
const fiche = (await one(`SELECT public.get_public_walk('lyon', $1) AS f`, [r.slug])).f;
assert.equal(fiche.author_first_name, 'Claire');
assert.equal(fiche.indexable, false);
assert.equal((await one(`SELECT public.get_public_walk('lyon', 'inconnue') AS f`)).f, null);
await db.query(`INSERT INTO notification_preferences VALUES ($1, 'members')`, [claire]);
assert.equal((await one(`SELECT public.get_public_walk('lyon', $1) AS f`, [r.slug])).f.author_first_name, null);
ok('lectures publiques : liste du guide, fiche, prénom caché selon la visibilité du profil');

// 6. Merci : jamais sur sa balade, un par membre, point à l'autrice.
await as(claire);
await fails(`SELECT public.walk_thank($1)`, [w1.id], 'WALK_OWN_WALK');
await as(marc);
assert.equal((await one(`SELECT public.walk_thank($1) AS n`, [w1.id])).n, 1);
assert.equal((await one(`SELECT public.walk_thank($1) AS n`, [w1.id])).n, 1);
await as(owner);
assert.equal((await one(`SELECT public.walk_thank($1) AS n`, [w1.id])).n, 2);
assert.equal(Number((await one(`SELECT count(*) AS n FROM keys_ledger WHERE user_id = $1 AND action_code = 'merci_recu'`, [claire])).n), 2);
ok('merci : un par membre, jamais sur sa propre balade, un point par merci');

// 7. Lot CLE5b2b (migration 0219) : sitemap, carte « Le carnet de balades »,
// quête « Partagez votre balade ». Fonctions de 0210 et 0215 remplacées par
// des doublures, renommées en _base par la migration.
await db.exec(`
ALTER TABLE profiles ADD COLUMN city text, ADD COLUMN role text;
UPDATE profiles SET city = 'Lyon', role = 'sitter' WHERE first_name = 'Claire';
UPDATE profiles SET city = 'Lyon', role = 'owner' WHERE first_name IN ('Marc', 'Paul');
CREATE TABLE pets(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), property_id uuid, species text);
CREATE TABLE public.keys_cards(code text PRIMARY KEY, active boolean);
INSERT INTO public.keys_cards VALUES ('carnet_de_balades', false), ('cle_confiee', true);
CREATE TABLE public.keys_quests(code text PRIMARY KEY, famille text, role text, title text, why text, points int, cta_label text,
  cta_href text, completion_kind text, completion_actions text[], priority int, season_start date, season_end date, active boolean DEFAULT true);
CREATE FUNCTION public.keys_card_conditions(p_user uuid) RETURNS TABLE(code text) LANGUAGE sql STABLE AS $f$ SELECT 'cle_confiee'::text $f$;
CREATE FUNCTION public.keys_quest_candidates(p_user uuid, p_week date) RETURNS TABLE (code text, priority integer, context jsonb)
  LANGUAGE sql STABLE AS $f$ SELECT 'lancer'::text, 70, '{}'::jsonb $f$;
CREATE FUNCTION public.keys_quest_profile_done(p_user uuid, p_code text, p_week date) RETURNS boolean LANGUAGE sql STABLE AS $f$ SELECT p_code = 'lancer' $f$;
`);
await db.exec(read('0219_cle5b2b_balades_suite.sql'));
await as(admin);
const copy = async (city, slug, extra = {}) => {
  await db.query(`INSERT INTO walks SELECT (jsonb_populate_record(w, $2::jsonb)).* FROM walks w WHERE w.id = $1`,
    [w1.id, JSON.stringify({ id: crypto.randomUUID(), city, slug, ...extra })]);
};
assert.equal(Number((await one(`SELECT count(*) AS n FROM public_walk_sitemap`)).n), 0);
await copy('Écully', 'ecully-balade', { body: 'x'.repeat(320), photos: [photo] });
const sm = (await db.query(`SELECT guide_slug, slug FROM public_walk_sitemap`)).rows;
assert.deepEqual(sm, [{ guide_slug: 'lyon', slug: 'ecully-balade' }]);
ok('sitemap : seule la fiche de 300 signes avec une photo');

const cards = async (u) => (await db.query(`SELECT code FROM public.keys_card_conditions($1)`, [u])).rows.map((x) => x.code).sort();
assert.deepEqual(await cards(claire), ['cle_confiee']);
await copy('Caluire-et-Cuire', 'caluire-balade');
assert.deepEqual(await cards(claire), ['carnet_de_balades', 'cle_confiee']);
assert.equal((await one(`SELECT active FROM keys_cards WHERE code = 'carnet_de_balades'`)).active, true);
ok('carte « Le carnet de balades » : balades publiées dans 3 communes, conditions de 0215 gardées');

const week = (await one(`SELECT date_trunc('week', now() AT TIME ZONE 'Europe/Paris')::date AS w`)).w;
const quests = async (u) => (await db.query(`SELECT code, context FROM public.keys_quest_candidates($1, $2)`, [u, week])).rows;
assert.deepEqual((await quests(claire)).map((x) => x.code), ['lancer']);
assert.deepEqual((await quests(marc)).map((x) => x.code), ['lancer']);
const prop = (await one(`INSERT INTO properties(user_id) VALUES ($1) RETURNING id`, [marc])).id;
await db.query(`INSERT INTO pets(property_id, species) VALUES ($1, 'dog')`, [prop]);
const mq = await quests(marc);
assert.deepEqual(mq.map((x) => x.code), ["partager_balade", "lancer"]);
assert.deepEqual(mq[0].context, { guide_slug: 'lyon', city: 'Lyon' });
ok('quête : membre avec un chien ou gardien, guide trouvé, aucune balade en attente (Claire en a deux)');

const done = async (u, c) => (await one(`SELECT public.keys_quest_profile_done($1, $2, $3) AS d`, [u, c, week])).d;
assert.equal(await done(marc, 'partager_balade'), false);
assert.equal(await done(claire, 'partager_balade'), true);
assert.equal(await done(marc, 'lancer'), true);
ok('0219 : quête faite à l\'envoi (remplacé par 0220), relevés de 0210 gardés');

// 8. Lot CLE5b2c (migration 0220) : règles d'une balade de membre à l'envoi
// et à la publication ; quête faite à la publication, même la semaine suivante.
await db.exec(`
INSERT INTO public.keys_actions(code, famille, libelle, points, cap_count, cap_period) VALUES ('quete_terminee', 'quetes', 'Quête terminée', 10, NULL, NULL);
CREATE TABLE public.keys_member_quests(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, week_start date, quest_code text,
  rank smallint, status text DEFAULT 'open', context jsonb DEFAULT '{}'::jsonb, done_at timestamptz, created_at timestamptz DEFAULT now());
`);
await db.exec(fnFrom(read('0207_cle3_quetes.sql'), 'keys_week_start'));
await db.exec(fnFrom(read('0207_cle3_quetes.sql'), 'keys_complete_quest'));
await db.exec(read('0220_cle5b2c_regles_balades.sql'));
const longBody = 'Une montée à l\'ombre par le chemin du Rosaire jusqu\'à l\'esplanade de Fourvière, puis le retour tranquille par les jardins du Rosaire. '
  + 'Bonnes chaussures conseillées, la pente est raide au départ et la fontaine du haut permet au chien de boire.';
await as(marc);
await fails(`SELECT public.walk_save_member($1::jsonb, NULL)`, [walk({ name: 'Bof !', body: longBody })], 'WALK_NAME_REQUIRED');
await fails(`SELECT public.walk_save_member($1::jsonb, NULL)`, [walk({ shape: null, body: longBody })], 'WALK_DETAILS_REQUIRED');
await fails(`SELECT public.walk_save_member($1::jsonb, NULL)`, [walk({ body: 'a'.repeat(160) })], 'WALK_MEMBER_BODY_SHORT');
await fails(`SELECT public.walk_save_member($1::jsonb, NULL)`, [walk()], 'WALK_MEMBER_BODY_SHORT');
ok('envoi refusé : nom de moins de 6 signes, parcours manquant, texte de moins de 25 mots');

// Une balade en relecture d'avant les règles ne se publie pas telle quelle.
await as(admin);
const old = (await one(`SELECT id FROM walks WHERE name = 'Deuxième balade'`)).id;
await fails(`SELECT public.walk_review($1, 'publiee', NULL)`, [old], 'WALK_MEMBER_BODY_SHORT');
ok('publication refusée par la base quand la balade ne passe pas les règles');

// Quête de la semaine d'envoi, relecture la semaine suivante.
await as(marc);
const wm = (await one(`SELECT public.walk_save_member($1::jsonb, NULL) AS w`, [walk({ body: longBody })])).w;
const lastWeek = (await one(`SELECT (public.keys_week_start() - 7) AS w`)).w;
await db.query(`UPDATE walks SET created_at = now() - interval '7 days' WHERE id = $1`, [wm.id]);
const mqid = (await one(`INSERT INTO keys_member_quests(user_id, week_start, quest_code, rank) VALUES ($1, $2, 'partager_balade', 3) RETURNING id`, [marc, lastWeek])).id;
assert.equal(await done(marc, 'partager_balade'), false);
await as(admin);
await one(`SELECT public.walk_review($1, 'publiee', NULL)`, [wm.id]);
assert.equal((await one(`SELECT status FROM keys_member_quests WHERE id = $1`, [mqid])).status, 'done');
assert.equal(await done(marc, 'partager_balade'), true);
const thanked = (await one(`SELECT public.walk_review($1, 'retiree', NULL) AS r`, [wm.id])).r;
assert.ok(thanked);
ok('quête faite à la publication : celle de la semaine d\'envoi se valide quand la relecture passe la semaine suivante');

assert.equal((await db.query(`SELECT * FROM errors`)).rows.length, 0);
ok('aucune erreur journalisée');
console.log(`test-cle5b2-balades-membres OK (${passed.length} contrôles)`);
for (const p of passed) console.log(`  - ${p}`);
