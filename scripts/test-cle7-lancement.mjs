// Lot CLE7 (migration 0223), sur Postgres local (PGlite).
// Accueil (keys_my_welcome, keys_mark_welcome_seen), niveau de départ posé
// sans notification, notifications du jeu drapeau ouvert seulement : quête,
// grade, cartes regroupées par jour, timbre, objectif du coin ; rien pour le
// rattrapage ni pour un compte exclu.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
const db = new PGlite();
const root = new URL('../', import.meta.url);
const m0223 = readFileSync(new URL('drizzle/migrations/0223_cle7_lancement.sql', root), 'utf8');
const passed = [];
const ok = (name) => passed.push(name);

await db.exec(`
CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
CREATE SCHEMA auth;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
CREATE TABLE profiles(id uuid PRIMARY KEY);
CREATE TABLE feature_flags(key text PRIMARY KEY, enabled boolean);
INSERT INTO feature_flags VALUES ('keys_enabled', false);
CREATE TABLE excluded(id uuid PRIMARY KEY);
CREATE FUNCTION public.keys_is_excluded(p_user uuid) RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT p_user IS NULL OR EXISTS (SELECT 1 FROM excluded WHERE id = p_user) $$;
CREATE FUNCTION public.keys_rewards_open_for(p_viewer uuid) RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT true $$;
CREATE TABLE errors(where_ text, msg text);
CREATE FUNCTION public.keys_log_error(p_where text, p_state text, p_message text, p_context jsonb DEFAULT '{}'::jsonb, p_severity text DEFAULT 'error')
  RETURNS void LANGUAGE sql AS $$ INSERT INTO errors VALUES (p_where, p_message) $$;
CREATE TABLE public.keys_ledger(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, action_code text NOT NULL,
  points int NOT NULL, source_table text DEFAULT 't', source_id uuid DEFAULT gen_random_uuid(), occurred_at timestamptz DEFAULT now(),
  origin text NOT NULL DEFAULT 'live', reverses_id uuid);
CREATE TABLE grade_level(user_id uuid PRIMARY KEY, level int);
CREATE VIEW public.keys_grade_stats AS SELECT user_id, level FROM grade_level;
CREATE TABLE public.keys_member_settings(user_id uuid PRIMARY KEY REFERENCES profiles(id), show_grade boolean DEFAULT true,
  show_stamps boolean DEFAULT true, updated_at timestamptz DEFAULT now());
CREATE TABLE public.keys_cards(code text PRIMARY KEY, titre text, position int);
INSERT INTO public.keys_cards VALUES ('chien_garde', 'Chien gardé', 1), ('cle_confiee', 'Clé confiée', 2), ('nappe', 'Nappe', 3);
CREATE TABLE public.keys_member_cards(user_id uuid, card_code text, earned_at timestamptz DEFAULT now(), seen_at timestamptz,
  PRIMARY KEY (user_id, card_code));
CREATE TABLE public.keys_member_stamps(user_id uuid, commune text, seen_at timestamptz);
CREATE TABLE public.keys_member_season_stamps(user_id uuid, season_start date, guide_slug text, city text, region text);
CREATE TABLE public.notifications(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, type text, title text, body text,
  link text, read_at timestamptz, created_at timestamptz DEFAULT now());
`);

const one = async (sql, p) => (await db.query(sql, p)).rows[0];
const all = async (sql, p) => (await db.query(sql, p)).rows;
const as = (u) => db.exec(`SELECT set_config('request.jwt.claim.sub', '${u ?? ''}', false)`);
const id = (n) => `0000000${n}-0000-0000-0000-000000000000`;
const [ana, ben, team] = [1, 2, 3].map(id);
await db.exec(`INSERT INTO profiles VALUES ('${ana}'), ('${ben}'), ('${team}');
  INSERT INTO excluded VALUES ('${team}');
  INSERT INTO grade_level VALUES ('${ana}', 2), ('${ben}', 1);`);

await db.exec(m0223.replace(/^(GRANT|REVOKE|COMMENT ON).*$/gm, ''));
assert.equal((await one(`SELECT notified_level FROM keys_member_settings WHERE user_id = $1`, [ana])).notified_level, 2);
assert.equal((await one(`SELECT count(*)::int n FROM notifications`)).n, 0);
ok('migration : niveau de départ posé pour chaque membre, aucune notification');

// Drapeau fermé : le niveau suit en silence.
await db.exec(`UPDATE grade_level SET level = 3 WHERE user_id = '${ana}'`);
await db.query(`INSERT INTO keys_ledger(user_id, action_code, points) VALUES ($1, 'candidature', 2)`, [ana]);
await db.query(`INSERT INTO keys_ledger(user_id, action_code, points) VALUES ($1, 'quete_terminee', 10)`, [ana]);
await db.query(`INSERT INTO keys_member_cards(user_id, card_code) VALUES ($1, 'nappe')`, [ana]);
assert.equal((await one(`SELECT count(*)::int n FROM notifications`)).n, 0);
assert.equal((await one(`SELECT notified_level FROM keys_member_settings WHERE user_id = $1`, [ana])).notified_level, 3);
ok('drapeau fermé : aucune notification, niveau suivi en silence (aucune vague à l\'ouverture)');

await db.exec(`UPDATE feature_flags SET enabled = true WHERE key = 'keys_enabled'; DELETE FROM keys_member_cards WHERE true;`);

// Quête et grade.
await db.query(`INSERT INTO keys_ledger(user_id, action_code, points) VALUES ($1, 'quete_terminee', 20)`, [ana]);
await db.exec(`UPDATE grade_level SET level = 4 WHERE user_id = '${ana}'`);
await db.query(`INSERT INTO keys_ledger(user_id, action_code, points) VALUES ($1, 'garde_realisee', 30)`, [ana]);
let n = await all(`SELECT type, title, body, link FROM notifications WHERE user_id = $1 ORDER BY created_at, type`, [ana]);
assert.deepEqual(n.map((r) => r.title).sort(), ['Quête terminée : +20 points', 'Vous voilà Pilier'].sort());
assert.ok(n.every((r) => r.link === '/recompenses'));
await db.query(`INSERT INTO keys_ledger(user_id, action_code, points) VALUES ($1, 'candidature', 2)`, [ana]);
assert.equal((await one(`SELECT count(*)::int n FROM notifications WHERE type = 'keys_grade'`)).n, 1);
ok('quête terminée et grade gagné notifiés, une fois');

// Rattrapage et niveau 1 : rien.
await db.query(`INSERT INTO keys_ledger(user_id, action_code, points, origin) VALUES ($1, 'quete_terminee', 10, 'backfill')`, [ben]);
await db.query(`INSERT INTO keys_ledger(user_id, action_code, points) VALUES ($1, 'candidature', 2)`, [ben]);
assert.equal((await one(`SELECT count(*)::int n FROM notifications WHERE user_id = $1`, [ben])).n, 0);
ok('rattrapage et grade 1 : aucune notification');

// Cartes : une ligne par jour, mise à jour.
await db.query(`INSERT INTO keys_member_cards(user_id, card_code) VALUES ($1, 'chien_garde')`, [ana]);
assert.equal((await one(`SELECT title FROM notifications WHERE type = 'keys_card'`)).title, 'Nouvelle carte : Chien gardé');
await db.query(`INSERT INTO keys_member_cards(user_id, card_code) VALUES ($1, 'cle_confiee')`, [ana]);
await db.query(`INSERT INTO keys_member_cards(user_id, card_code, seen_at) VALUES ($1, 'nappe', now())`, [ana]);
const cards = await all(`SELECT title, body FROM notifications WHERE type = 'keys_card'`);
assert.equal(cards.length, 1);
assert.equal(cards[0].title, '2 nouvelles cartes');
assert.equal(cards[0].body, 'Chien gardé et Clé confiée entrent dans votre album.');
ok('cartes du jour regroupées en une ligne, carte rattrapée ignorée');

// Timbre et objectif du coin.
await db.query(`INSERT INTO keys_member_stamps(user_id, commune) VALUES ($1, 'Écully')`, [ana]);
await db.query(`INSERT INTO keys_member_stamps(user_id, commune, seen_at) VALUES ($1, 'Lyon', now())`, [ana]);
await db.query(`INSERT INTO keys_member_season_stamps(user_id, season_start, guide_slug, city, region) VALUES ($1, '2026-12-01', 'lyon', 'Lyon', 'auvergne_rhone_alpes')`, [ana]);
const st = await one(`SELECT title, body FROM notifications WHERE type = 'keys_stamp'`);
assert.equal(st.title, 'Nouveau timbre : Écully');
assert.equal((await one(`SELECT count(*)::int n FROM notifications WHERE type = 'keys_stamp'`)).n, 1);
const co = await one(`SELECT title, body FROM notifications WHERE type = 'keys_coin'`);
assert.equal(co.title, 'Le coin de Lyon a fait son hiver');
assert.equal(co.body, '+20 points et le timbre « Lyon, hiver 2026-2027 » sont à vous.');
ok('timbre et objectif du coin notifiés');

// Compte exclu : rien.
await db.query(`INSERT INTO keys_member_cards(user_id, card_code) VALUES ($1, 'nappe')`, [team]);
await db.query(`INSERT INTO keys_member_stamps(user_id, commune) VALUES ($1, 'Lyon')`, [team]);
assert.equal((await one(`SELECT count(*)::int n FROM notifications WHERE user_id = $1`, [team])).n, 0);
ok('compte exclu : aucune notification');

// Accueil.
await db.query(`INSERT INTO keys_ledger(user_id, action_code, points) VALUES ($1, 'profil_60', 20)`, [ana]);
await as(ana);
let w = (await one(`SELECT public.keys_my_welcome() AS w`)).w;
assert.equal(w.seen_at, null);
assert.equal(w.level, 4);
assert.equal(w.gardes, 1);
assert.equal(w.profil, true);
assert.equal(w.identite, false);
await db.query(`SELECT public.keys_mark_welcome_seen()`);
const first = (await one(`SELECT public.keys_my_welcome() AS w`)).w.seen_at;
assert.ok(first);
await db.query(`SELECT public.keys_mark_welcome_seen()`);
assert.equal((await one(`SELECT public.keys_my_welcome() AS w`)).w.seen_at, first);
await as(null);
assert.equal((await one(`SELECT public.keys_my_welcome() AS w`)).w, null);
ok('accueil : grade et historique, vu une fois, rien sans session');

assert.equal((await one(`SELECT count(*)::int n FROM errors`)).n, 0, JSON.stringify(await all('SELECT * FROM errors')));
console.log(`CLE7 lancement : ${passed.length} contrôles passés`);
for (const p of passed) console.log(`  ok ${p}`);
