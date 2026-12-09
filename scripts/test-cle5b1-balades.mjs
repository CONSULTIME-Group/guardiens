// Lot CLE5b1 (migration 0216), sur Postgres local (PGlite).
// Balade préférée du chien : enregistrement par le propriétaire seul, départ à
// 300 m au moins du domicile, texte nettoyé, 10 points une fois par logement ;
// lecture selon le lecteur (visiteur sans départ ni texte) ; relecture par
// l'équipe et « balade publiée » payée une fois.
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

const m0203 = read('0203_cle1_registre.sql');
const m0215 = read('0215_cle4a_cartes_timbres.sql');
const m0216 = read('0216_cle5b1_balades.sql');

await db.exec(`
CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
CREATE SCHEMA auth;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
CREATE TYPE app_role AS ENUM('admin','user');
CREATE TABLE admins(id uuid PRIMARY KEY);
CREATE FUNCTION public.has_role(_user_id uuid, _role app_role) RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT EXISTS (SELECT 1 FROM admins WHERE id = _user_id) $$;
CREATE TABLE profiles(id uuid PRIMARY KEY, latitude double precision, longitude double precision);
CREATE TABLE properties(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid);
CREATE TABLE sits(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, property_id uuid, status text);
CREATE TABLE city_guides(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), city text);
CREATE TABLE city_guide_places(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), city_guide_id uuid, name text, category text,
  latitude numeric, longitude numeric, address text);
CREATE TABLE excluded(id uuid PRIMARY KEY);
CREATE FUNCTION public.keys_is_excluded(p_user uuid) RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT EXISTS (SELECT 1 FROM excluded WHERE id = p_user) $$;
CREATE TABLE errors(where_ text, msg text);
CREATE FUNCTION public.keys_log_error(p_where text, p_state text, p_message text, p_context jsonb DEFAULT '{}'::jsonb, p_severity text DEFAULT 'error')
  RETURNS void LANGUAGE sql AS $$ INSERT INTO errors VALUES (p_where, p_message) $$;
CREATE FUNCTION public.haversine_km(lat1 double precision, lng1 double precision, lat2 double precision, lng2 double precision)
  RETURNS double precision LANGUAGE sql IMMUTABLE AS $$ SELECT 111.0 * sqrt(power(lat2 - lat1, 2) + power((lng2 - lng1) * cos(radians(lat1)), 2)) $$;
CREATE TABLE public.keys_actions(code text PRIMARY KEY, famille text, libelle text, points int, points_min int, points_max int,
  cap_count int, cap_period text, is_fact boolean DEFAULT false, confirme_par text, active boolean DEFAULT true);
INSERT INTO public.keys_actions(code, famille, libelle, points, cap_count, cap_period, is_fact, confirme_par)
  VALUES ('balade_publiee', 'balades', 'Balade publiée', 10, 4, 'month', true, 'équipe');
CREATE TABLE public.keys_ledger(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, action_code text NOT NULL,
  points int NOT NULL, source_table text NOT NULL, source_id uuid NOT NULL, group_id uuid, occurred_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(), origin text NOT NULL, reverses_id uuid, reason text, created_by uuid);
CREATE UNIQUE INDEX keys_ledger_un_fait ON public.keys_ledger (action_code, user_id, source_id) WHERE reverses_id IS NULL;
`);
await db.exec(fnFrom(m0203, 'keys_award'));
await db.exec(fnFrom(m0215, 'keys_commune_key'));
const body = m0216.replace(/^(GRANT|REVOKE|ALTER TABLE|DROP POLICY|CREATE POLICY|COMMENT ON).*$/gm, '')
  .replace(/^\s+USING \(author_id = auth\.uid\(\).*$/m, '');
await db.exec(body);

const one = async (sql, params) => (await db.query(sql, params)).rows[0];
const as = (u) => db.exec(`SELECT set_config('request.jwt.claim.sub', '${u ?? ''}', false)`);
const points = async (u, code) => Number((await one(`SELECT coalesce(sum(points),0) AS p FROM keys_ledger WHERE user_id=$1 AND action_code=$2`, [u, code])).p);

const owner = '11111111-1111-1111-1111-111111111111';
const member = '22222222-2222-2222-2222-222222222222';
const admin = '33333333-3333-3333-3333-333333333333';
const prop = '55555555-5555-5555-5555-555555555555';
await db.exec(`INSERT INTO profiles VALUES ('${owner}', 45.7750, 4.7780), ('${member}', 45.76, 4.83), ('${admin}', NULL, NULL);
  INSERT INTO admins VALUES ('${admin}');
  INSERT INTO properties VALUES ('${prop}', '${owner}');
  INSERT INTO city_guides(id, city) VALUES ('66666666-6666-6666-6666-666666666666', 'Écully');
  INSERT INTO city_guide_places(city_guide_id, name, category, latitude, longitude, address) VALUES
    ('66666666-6666-6666-6666-666666666666', 'Parc du Vivier', 'general_park', 45.7800, 4.7700, '1,0 km du centre de Écully'),
    ('66666666-6666-6666-6666-666666666666', 'Chemin des Calettes', 'walk_trail', 45.7810, 4.7720, '900 m du centre de Écully'),
    ('66666666-6666-6666-6666-666666666666', 'Vétérinaire', 'vet', 45.77, 4.77, NULL);`);

const walk = (over = {}) => JSON.stringify({
  city: 'Écully', start_label: 'Parc du Vivier', start_lat: 45.78, start_lng: 4.77, duration_min: 60,
  distance_band: '2_4', shape: 'boucle', leash: 'liberte', water: true, shade: false,
  body: 'Le tour du parc puis le chemin des Calettes. Appelez le 06 12 34 56 78 ou www.exemple.fr', share_in_guide: false, ...over,
});

// 1. Départs proposés : sentiers d'abord, parcs ensuite, jamais un vétérinaire.
await as(owner);
const places = (await db.query(`SELECT name, category FROM public.walk_start_places('ECULLY')`)).rows;
assert.deepEqual(places.map((p) => p.name), ['Chemin des Calettes', 'Parc du Vivier']);
ok('départs : lieux du guide de la commune, sentiers puis parcs, commune écrite autrement');

// 2. Le propriétaire enregistre : texte nettoyé, privé, 10 points une fois.
const saved = (await one(`SELECT public.walk_save_dog($1, $2::jsonb) AS w`, [prop, walk()])).w;
assert.equal(saved.status, 'prive');
assert.ok(!/06 12|www/.test(saved.body), saved.body);
assert.equal(await points(owner, 'balade_du_chien'), 10);
await db.query(`SELECT public.walk_save_dog($1, $2::jsonb)`, [prop, walk({ duration_min: 90 })]);
assert.equal(Number((await one(`SELECT count(*) AS n FROM walks`)).n), 1);
assert.equal(await points(owner, 'balade_du_chien'), 10);
ok('enregistrement : une balade par logement, numéro et lien retirés, 10 points une seule fois');

// 3. Départ à moins de 300 m du domicile : refusé.
await assert.rejects(db.query(`SELECT public.walk_save_dog($1, $2::jsonb)`, [prop, walk({ start_lat: 45.7751, start_lng: 4.7781 })]), /WALK_START_TOO_CLOSE/);
ok('départ à moins de 300 m du domicile : refusé');

// 4. Un autre membre ne peut pas écrire la balade de ce logement.
await as(member);
await assert.rejects(db.query(`SELECT public.walk_save_dog($1, $2::jsonb)`, [prop, walk()]), /WALK_NOT_OWNER/);
ok('écriture réservée au propriétaire du logement');

// 5. Lecture : rien tant qu'aucune annonce du logement n'est publiée ; puis selon le lecteur.
assert.equal((await one(`SELECT public.get_property_walk($1) AS w`, [prop])).w, null);
await db.exec(`INSERT INTO sits(user_id, property_id, status) VALUES ('${owner}', '${prop}', 'published')`);
const forMember = (await one(`SELECT public.get_property_walk($1) AS w`, [prop])).w;
assert.equal(forMember.viewer, 'member');
assert.equal(forMember.start_label, 'Parc du Vivier');
assert.ok(forMember.body.length > 10);
assert.equal(forMember.share_in_guide, undefined);
await as(null);
const forVisitor = (await one(`SELECT public.get_property_walk($1) AS w`, [prop])).w;
assert.equal(forVisitor.viewer, 'visitor');
for (const k of ['start_label', 'start_lat', 'start_lng', 'body', 'leash', 'author_id']) assert.equal(forVisitor[k], undefined, k);
assert.equal(forVisitor.duration_min, 90);
ok('lecture : membre avec départ et texte, visiteur sans départ, texte ni laisse');

// 6. Partage : en relecture, refus pour un membre, publication par l'équipe, 10 points une fois.
await as(owner);
const shared = (await one(`SELECT public.walk_save_dog($1, $2::jsonb) AS w`, [prop, walk({ share_in_guide: true })])).w;
assert.equal(shared.status, 'en_relecture');
await as(member);
await assert.rejects(db.query(`SELECT public.walk_review($1, 'publiee')`, [shared.id]), /Réservé/);
await as(admin);
const reviewed = (await one(`SELECT public.walk_review($1, 'publiee') AS r`, [shared.id])).r;
assert.equal(reviewed.status, 'publiee');
assert.match(reviewed.slug, /^parc-du-vivier-[0-9a-f]{6}$/);
await db.query(`SELECT public.walk_review($1, 'publiee')`, [shared.id]);
assert.equal(await points(owner, 'balade_publiee'), 10);
ok('partage : relecture, refus hors équipe, publication avec adresse lisible, 10 points une fois');

// 7. Une balade privée n'entre pas en relecture.
await as(owner);
await db.query(`SELECT public.walk_save_dog($1, $2::jsonb)`, [prop, walk({ share_in_guide: false })]);
await as(admin);
await assert.rejects(db.query(`SELECT public.walk_review($1, 'publiee')`, [shared.id]), /WALK_NOT_FOUND/);
ok('balade gardée privée : hors relecture');

const errs = (await db.query(`SELECT * FROM errors`)).rows;
assert.equal(errs.length, 0, JSON.stringify(errs));
ok('aucune erreur journalisée');

console.log(`test-cle5b1-balades OK (${passed.length} contrôles)`);
for (const p of passed) console.log(`  - ${p}`);
