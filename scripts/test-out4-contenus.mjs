// Test SQL du lot OUT4 (24/12/2026) : versions gardées, listes de contenus, alerte du lundi juste.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
const db = new PGlite();
const ADMIN = '00000000-0000-0000-0000-000000000099';
const u = (n) => `10000000-0000-0000-0000-0000000000${String(n).padStart(2, '0')}`;
const base = readFileSync(new URL('../supabase/migrations/20260914153417_f150032d-7d0a-48d2-9828-4664a1d65d28.sql', import.meta.url), 'utf8');
await db.exec(`
  CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role; CREATE SCHEMA auth;
  GRANT USAGE ON SCHEMA auth, public TO anon, authenticated, service_role;
  CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('fixture.uid', true), '')::uuid $$;
  CREATE TYPE public.app_role AS ENUM ('admin', 'user');
  CREATE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT _user_id = '${ADMIN}' $$;
  CREATE TABLE profiles(id uuid PRIMARY KEY, first_name text); INSERT INTO profiles VALUES ('${ADMIN}', 'Jérémie');
  CREATE TABLE redirects(slug_from text, slug_to text, scope text);
  CREATE TABLE articles(id uuid PRIMARY KEY, title text, slug text, excerpt text, content text, category text, published boolean, noindex boolean, meta_title text, meta_description text, cover_image_url text, hero_image_alt text);
  CREATE TABLE seo_city_pages(id uuid PRIMARY KEY, city text, department text, slug text, h1_title text, intro_text text, content text, excerpt text, meta_title text, meta_description text, cover_image_url text, hero_image_alt text, sitter_count int, published boolean, noindex boolean);
  CREATE TABLE seo_department_pages(id uuid PRIMARY KEY, department text, region text, slug text, h1_title text, intro_text text, highlights text, meta_title text, meta_description text, sitter_count int, published boolean, noindex boolean);
  CREATE TABLE city_guides(id uuid PRIMARY KEY, city text, department text, slug text, intro text, ideal_for text, leash_rule text, published boolean, publish_when_sourced boolean);
  CREATE TABLE city_guide_places(id uuid DEFAULT gen_random_uuid(), city_guide_id uuid);
  CREATE TYPE public.pet_species AS ENUM ('dog', 'cat');
  CREATE TABLE breed_profiles(id uuid PRIMARY KEY, species public.pet_species, breed text, temperament text, exercise_needs text, grooming text, stranger_behavior text, sitter_tips text, ideal_for text, alimentation text, health_notes text, compatibility text, difficulty_level text, rich_content text, image_url text, image_credit text, image_alt text);
  CREATE TABLE faq_entries(id uuid PRIMARY KEY, question text, answer text, category text, published boolean);
  CREATE TABLE animal_associations(id uuid PRIMARY KEY, name text, city text, slug text, status text, consent_status text, consent_requested_at timestamptz);
  CREATE TABLE site_visits(visit_id text, started_at timestamptz, channel text, landing_path text, member boolean);
  CREATE TABLE guide_requests(id uuid PRIMARY KEY, city text, slug text, country text, status text, active_sits_count int, first_requested_at timestamptz);
  CREATE TABLE admin_action_logs(id uuid DEFAULT gen_random_uuid(), admin_id uuid, action text, target_type text, target_id uuid, metadata jsonb);
  CREATE TABLE cron_run_log(edge_name text, started_at timestamptz, status text);
  CREATE TABLE content_quality_alerts(id bigserial PRIMARY KEY, article_id uuid, slug text, rule_code text, excerpt text, detected_at timestamptz DEFAULT now(), resolved_at timestamptz, source_table text);
  CREATE TABLE content_defect_test_cases(id serial, regle_attendue text, doit_matcher boolean, texte text, origine text);
  ${base.slice(0, base.indexOf('INSERT INTO public.content_defect_test_cases'))}
  INSERT INTO content_defect_test_cases(regle_attendue, doit_matcher, texte, origine) VALUES
    ('promesse_hors_baseline', true, 'Publiez une annonce gratuite en deux minutes.', 'x'),
    ('promesse_hors_baseline', true, 'Guardiens est et restera gratuit pour les propriétaires.', 'x'),
    ('rencontre_obligatoire', true, 'Une rencontre physique est obligatoire avant toute confirmation de garde.', 'x'),
    ('rencontre_obligatoire', true, 'Cette rencontre à domicile est une condition non négociable de notre plateforme.', 'x'),
    ('stat_non_sourcee', true, 'Un appel de quinze minutes lève 90 % des doutes.', 'x'),
    ('stat_non_sourcee', true, 'La commune compte 74,6 % d''appartements et 23,3 % de maisons.', 'x');
  CREATE VIEW v_content_defects AS SELECT 'articles'::text source_table, a.id::text row_id, a.slug label, d.rule_code, d.excerpt FROM articles a, LATERAL detect_content_defects(coalesce(a.content, '')) d(rule_code, excerpt) WHERE a.published;
  INSERT INTO articles(id, title, slug, content, published) VALUES
    ('${u(1)}', 'Noël', 'noel', 'Un texte écrit à la main, long de plus de quarante signes, bien sûr.', true),
    ('${u(2)}', 'Ancien', 'ancien', 'Seuls 12 % des gens le savent.', true),
    ('${u(3)}', 'Chiffré', 'chiffre', 'On dit que 80 % des chats dorment.', true);
  INSERT INTO redirects VALUES ('ancien', 'noel', 'article');
  INSERT INTO seo_city_pages(id, city, slug, content, published, sitter_count) VALUES ('${u(4)}', 'Lyon', 'lyon', 'L''inscription gratuite prend deux minutes, et la page de Lyon parle de Lyon.', true, 63), ('${u(5)}', 'Test', 'test', 'x', false, 0);
  INSERT INTO breed_profiles(id, species, breed, rich_content) VALUES ('${u(6)}', 'dog', 'loulou de poméranie', 'Une fiche écrite à la main, longue de plus de quarante signes.');
  INSERT INTO faq_entries VALUES ('${u(7)}', 'Question ?', 'Une réponse assez longue pour être gardée en version précédente.', 'Tarifs', true);
  INSERT INTO animal_associations VALUES ('${u(8)}', 'Le Repère', 'Champéon', 'le-repere', 'published', 'requested', now() - interval '16 days');
  INSERT INTO guide_requests VALUES ('${u(9)}', 'Essaouira', 'essaouira', 'MA', 'pending', 1, now());
  INSERT INTO site_visits VALUES ('a', now(), 'recherche_naturelle', '/house-sitting/lyon', false), ('b', now(), 'ia', '/house-sitting/lyon/', false), ('c', now(), 'direct', '/house-sitting/lyon', true),
    ('d', now() - interval '40 days', 'direct', '/house-sitting/lyon', false), ('e', now(), 'direct', '/races/dog-loulou-de-pomeranie', false), ('f', now(), 'direct', '/actualites/ancien', false), ('g', now(), 'direct', '/faq', false);
  INSERT INTO content_quality_alerts(article_id, slug, rule_code, excerpt, source_table) VALUES ('${u(2)}', 'ancien', 'stat_non_sourcee', 'Seuls 12 % des gens le savent.', 'articles'), ('${u(3)}', 'chiffre', 'stat_non_sourcee', 'On dit que 80 % des chats dorment.', 'articles');
`);
const sql = readFileSync(new URL('../drizzle/migrations/0262_out4_contenus.sql', import.meta.url), 'utf8');
assert.equal(readFileSync(new URL('./db/a-appliquer/out4.sql', import.meta.url), 'utf8'), sql);
await db.exec(sql); await db.exec(sql);
const as = async (role, q, p = [], uid = '') => { await db.exec(`SELECT set_config('fixture.uid', '${uid}', false); SET ROLE ${role}`); try { return (await db.query(q, p)).rows; } catch (e) { return e.message; } finally { await db.exec(`RESET ROLE; SELECT set_config('fixture.uid', '', false)`); } };
const admin = (q, p) => as('authenticated', q, p, ADMIN);
const one = async (q) => Object.values((await db.query(q)).rows[0])[0];

// Accès : équipe seule, rien en direct.
for (const f of ['admin_contents_board()', 'admin_content_list()', `admin_content_versions('articles', '${u(1)}')`]) {
  assert.match(await as('anon', `SELECT ${f}`), /permission denied/);
  assert.match(await as('authenticated', `SELECT ${f}`, [], u(1)), /ADMIN_ONLY/);
}
assert.match(await admin('SELECT * FROM content_versions'), /permission denied/);
assert.match(await admin('SELECT * FROM content_pages()'), /permission denied/);

// Versions : l'ancien texte est gardé, remis, et la version remplacée est gardée à son tour.
await admin('SELECT 1'); await db.exec(`UPDATE articles SET published = false WHERE id = '${u(1)}'; UPDATE articles SET published = true WHERE id = '${u(1)}'`);
assert.equal(await one('SELECT count(*)::int FROM content_versions'), 0);
await db.exec(`SELECT set_config('fixture.uid', '${ADMIN}', false); UPDATE articles SET content = 'Texte neuf écrit par une machine, qui fait lui aussi plus de quarante signes.' WHERE id = '${u(1)}'`);
let v = (await admin(`SELECT admin_content_versions('articles', '${u(1)}') r`))[0].r;
assert.equal(v.length, 1); assert.equal(v[0].by, 'Jérémie'); assert.match(v[0].snapshot.content, /^Un texte écrit à la main/);
assert.match(await as('authenticated', 'SELECT admin_restore_content_version($1)', [v[0].id], u(1)), /ADMIN_ONLY/);
await admin('SELECT admin_restore_content_version($1)', [v[0].id]);
assert.match(await one(`SELECT content FROM articles WHERE id = '${u(1)}'`), /^Un texte écrit à la main/);
v = (await admin(`SELECT admin_content_versions('articles', '${u(1)}') r`))[0].r;
assert.equal(v.length, 2); assert.match(v[0].snapshot.content, /^Texte neuf/);
await db.exec(`UPDATE breed_profiles SET rich_content = 'Écrasé' WHERE id = '${u(6)}'`);
v = (await admin(`SELECT admin_content_versions('breed_profiles', '${u(6)}') r`))[0].r;
await admin('SELECT admin_restore_content_version($1)', [v[0].id]);
assert.match(await one(`SELECT rich_content FROM breed_profiles WHERE id = '${u(6)}'`), /^Une fiche écrite/);
for (let i = 0; i < 25; i++) await db.exec(`UPDATE faq_entries SET answer = 'Une réponse assez longue pour être gardée, essai numéro ${i}.' WHERE id = '${u(7)}'`);
assert.equal(await one(`SELECT count(*)::int FROM content_versions WHERE source_table = 'faq_entries'`), 20);
await db.exec(`DELETE FROM faq_entries WHERE id = '${u(7)}'`);
assert.equal(await one(`SELECT snapshot->>'question' FROM content_versions WHERE reason = 'delete'`), 'Question ?');

// Listes : visiteurs sur 28 jours, membres exclus, barre finale ignorée, états lus.
const list = (await admin('SELECT admin_content_list() r'))[0].r; const row = (k, l) => list.find((r) => r.kind === k && r.label === l);
assert.deepEqual([row('cities', 'Lyon').visits, row('cities', 'Lyon').google, row('cities', 'Lyon').ai, row('cities', 'Lyon').extra], [2, 1, 1, 63]);
assert.equal(row('cities', 'Test').state, 'hidden'); assert.equal(row('articles', 'Ancien').state, 'redirected');
assert.deepEqual([row('breeds', 'loulou de poméranie').path, row('breeds', 'loulou de poméranie').visits], ['/races/dog-loulou-de-pomeranie', 1]);
assert.equal((await admin(`SELECT admin_content_list('cities') r`))[0].r.length, 2);
let b = (await admin('SELECT admin_contents_board() r'))[0].r; const kind = (k) => b.kinds.find((x) => x.kind === k);
assert.deepEqual([kind('cities').online, kind('cities').visits], [1, 2]); assert.deepEqual([kind('articles').online, kind('articles').visits], [2, 0]);
assert.equal(b.consents.waiting, 1); assert.equal(b.guides[0].city, 'Essaouira'); assert.equal(b.guides[0].creating, false);

// Alertes : l'article redirigé se tait, « C'est juste » ferme pour de bon, les règles tiennent leurs essais.
assert.deepEqual(b.alerts.map((a) => a.slug), ['chiffre']);
await admin('SELECT admin_accept_content_alert($1)', [b.alerts[0].id]);
await db.exec(`INSERT INTO content_quality_alerts(article_id, slug, rule_code, excerpt, source_table) VALUES ('${u(3)}', 'chiffre', 'stat_non_sourcee', 'On dit que 80 % des chats dorment.', 'articles')`);
b = (await admin('SELECT admin_contents_board() r'))[0].r; assert.equal(b.alerts.length, 0);
await db.exec(`INSERT INTO content_quality_alerts(article_id, slug, rule_code, excerpt, source_table) VALUES ('${u(3)}', 'chiffre', 'stat_non_sourcee', 'Un autre passage, 40 %.', 'articles')`);
assert.equal((await admin('SELECT admin_contents_board() r'))[0].r.alerts.length, 1);
const ko = (await db.query(`SELECT texte, regle_attendue FROM content_defect_test_cases t WHERE doit_matcher <> EXISTS (SELECT 1 FROM detect_content_defects(t.texte) d(rule_code, excerpt) WHERE d.rule_code = t.regle_attendue)`)).rows;
assert.deepEqual(ko, []);
assert.equal(await one(`SELECT count(*)::int FROM content_defect_test_cases WHERE origine LIKE 'OUT4%'`), 4);
assert.equal(await one(`SELECT count(*)::int FROM detect_content_defects('Voir [ici](/actualites/ancien-lien).')`), 1);
assert.equal(await one(`SELECT count(*)::int FROM admin_action_logs WHERE action IN ('content_restore', 'content_alert_accept')`), 3);
console.log('OUT4 : versions, listes et contrôle des textes, tout tient.');
