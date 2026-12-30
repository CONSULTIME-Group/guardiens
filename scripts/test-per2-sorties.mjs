// Test SQL du lot PER2 (30/12/2026) : la rubrique Sorties, ses pages de ville et d'activité.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
const db = new PGlite();
const root = new URL('../', import.meta.url);
const read = (f) => readFileSync(new URL(f, root), 'utf8');
const passed = [];
await db.exec(`
  CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role; CREATE SCHEMA auth;
  GRANT USAGE ON SCHEMA public, auth TO anon, authenticated, service_role;
  CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('fixture.uid', true), '')::uuid $$;
  CREATE TYPE public.app_role AS ENUM ('admin', 'user');
  CREATE TABLE public.profiles(id uuid PRIMARY KEY, first_name text, postal_code text, city text, avatar_url text, latitude double precision, longitude double precision,
    identity_verified boolean, created_at timestamptz NOT NULL DEFAULT now(), email text, account_status text DEFAULT 'active', last_seen_at timestamptz DEFAULT now());
  CREATE TABLE public.email_unsubscribe_tokens(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), token text UNIQUE, email text UNIQUE);
  CREATE TABLE public.user_roles(user_id uuid, role public.app_role);
  CREATE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER AS $$
    SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role) $$;
  CREATE TABLE public.notifications(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, type text NOT NULL DEFAULT 'info',
    title text NOT NULL DEFAULT '', body text NOT NULL DEFAULT '', link text, actor_name text, created_at timestamptz NOT NULL DEFAULT now());
  CREATE TABLE public.reports(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), reporter_id uuid NOT NULL, target_type text NOT NULL DEFAULT 'profile',
    target_id uuid NOT NULL, status text NOT NULL DEFAULT 'new');
  CREATE TABLE public.feature_flags(key text PRIMARY KEY, enabled boolean NOT NULL DEFAULT false, description text);
  CREATE TABLE auth.users(id uuid PRIMARY KEY, email text);
  CREATE TABLE public.email_deferred_queue(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), template_name text NOT NULL, recipient_email text NOT NULL,
    template_data jsonb, idempotency_key text, defer_reason text, scheduled_for timestamptz);
  CREATE TABLE public.analytics_events(id uuid DEFAULT gen_random_uuid(), user_id uuid, event_type text, created_at timestamptz DEFAULT now());
  CREATE TABLE public.admin_signals(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), signal_type text NOT NULL, severity text NOT NULL DEFAULT 'warning', entity_type text NOT NULL,
    entity_id uuid NOT NULL, resolved_at timestamptz, metadata jsonb NOT NULL DEFAULT '{}', action_taken text, admin_id uuid);
  CREATE UNIQUE INDEX ON public.admin_signals(signal_type, entity_id) WHERE resolved_at IS NULL;
  CREATE TABLE public.blocked_users(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), blocker_id uuid NOT NULL, blocked_id uuid NOT NULL, UNIQUE(blocker_id, blocked_id));
`);
for (const f of ['0145_sort1_sorties', '0146_sort2_modification_sortie', '0147_sort3_emails_sorties', '0148_sort4_alertes_sorties', '0149_sort5_admin_sorties',
  '0153_sort8_alerte_tous_les_membres', '0158_eml1_email_sortie_personne', '0214_cle5a_activite_sorties']) await db.exec(read(`drizzle/migrations/${f}.sql`));
const ann8 = read('drizzle/migrations/0243_ann8_memoire_des_gestes.sql');
await db.exec(ann8.slice(ann8.indexOf('CREATE OR REPLACE FUNCTION public.admin_gesture_return_at'), ann8.indexOf('CREATE TABLE IF NOT EXISTS public.admin_listing_gestures')));
await db.exec(read('drizzle/migrations/0245_sort15_sorties.sql'));
await db.exec(read('drizzle/migrations/0286_per1_perron.sql'));
await db.exec(`
  CREATE TABLE public.seo_city_pages(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), city text, department text, slug text UNIQUE, sitter_count integer DEFAULT 0,
    published boolean DEFAULT true, noindex boolean DEFAULT false, latitude double precision, longitude double precision);
  CREATE TABLE public.city_guides(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), slug text, city text, published boolean DEFAULT true);
  CREATE TABLE public.city_guide_places(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), city_guide_id uuid, category text, name text, google_rating_count integer, verified_at timestamptz);
  INSERT INTO public.seo_city_pages(city, department, slug, sitter_count, latitude, longitude, published, noindex) VALUES
    ('Lyon','Rhône','lyon',63,45.758,4.835,true,false), ('Écully','Rhône','ecully',3,45.7825,4.777,true,false), ('Annecy','Haute-Savoie','annecy',11,45.9016,6.12,true,false),
    ('Brouillon','Rhône','brouillon',900,45.76,4.84,false,false), ('Masquée','Rhône','masquee',900,45.76,4.84,true,true);
  INSERT INTO public.city_guides(slug, city) VALUES ('lyon','Lyon');
  INSERT INTO public.city_guide_places(city_guide_id, category, name, verified_at) SELECT id, 'walk_trail', 'Chemin du Rosaire', now() FROM public.city_guides;
  INSERT INTO public.city_guide_places(city_guide_id, category, name) SELECT id, 'walk_trail', 'Chemin à vérifier' FROM public.city_guides;
`);
const mig = read('drizzle/migrations/0290_per2_sorties.sql');
assert.equal(mig, read('scripts/db/a-appliquer/per2.sql'), 'les deux copies de la migration diffèrent');
await db.exec(mig); await db.exec(mig);
passed.push('migration rejouable, deux copies identiques');

const one = async (sql, p = []) => (await db.query(sql, p)).rows[0];
const as = (u) => db.exec(`SELECT set_config('fixture.uid', '${u ?? ''}', false)`);
const rpc = async (u, call, p = []) => { await as(u); return (await one(`SELECT public.${call} AS r`, p)).r; };
const U = (n) => `00000000-0000-0000-0000-0000000000${String(n).padStart(2, '0')}`;
const [INES, NADIA, LOIC, RANIA, KARIM, LOIN, ADMIN, SANS] = [1, 2, 3, 4, 5, 6, 7, 8].map(U);
for (const [id, n, city, la, lo] of [[INES, 'Ines', 'Lyon', 45.76, 4.84], [NADIA, 'Nadia', 'Écully', 45.77, 4.78], [LOIC, 'Loic', 'Lyon', 45.75, 4.85],
  [RANIA, 'Rania', 'Lyon', 45.74, 4.83], [KARIM, 'Karim', 'Lyon', 45.73, 4.86], [LOIN, 'Marc', 'Annecy', 45.9, 6.12], [ADMIN, 'Admin', 'Lyon', 45.76, 4.84], [SANS, 'Zoe', null, null, null]]) {
  await db.query(`INSERT INTO public.profiles(id, first_name, email, city, latitude, longitude) VALUES ($1,$2,$3,$4,$5,$6)`, [id, n, `${n}@x.fr`, city, la, lo]);
  await db.query(`INSERT INTO auth.users VALUES ($1,$2)`, [id, `${n}@x.fr`]);
}
await db.query(`INSERT INTO public.user_roles VALUES ($1,'admin')`, [ADMIN]);
const month = (n) => one(`SELECT (date_trunc('month', (now() AT TIME ZONE 'Europe/Paris')) + make_interval(months => $1))::date::text AS m`, [n]).then((r) => r.m);
const M = await month(2);
const yes = (u, activity = 'randonnee', m = M, note = null, dest = null, cap = 6, pub = false, cat = 'balades') =>
  rpc(u, 'perron_say_yes($1,$2,$3,$4,$5,$6,$7)', [cat, activity, m, note, dest, cap, pub]);

const page = (u, town = null, activity = null) => rpc(u, 'perrons_page($1,$2)', [town, activity]);
const townOf = async (id) => (await one(`SELECT town_slug AS t FROM public.perrons WHERE id = $1`, [id])).t;
const pages = async () => (await db.query(`SELECT town_slug || coalesce('/' || activity, '') AS p FROM public.public_perron_pages ORDER BY 1`)).rows.map((r) => r.p);

// 1. Drapeau éteint : l'équipe seule.
const idea = await yes(ADMIN, 'cinema', M, null, null, 6, true, 'culture');
assert.equal((await page(null)).reason, 'off'); assert.equal((await page(INES)).reason, 'off');
assert.equal((await page(ADMIN)).perrons.length, 1);
assert.deepEqual(await pages(), []);
passed.push("drapeau éteint : l'équipe seule lit la rubrique, le plan du site reste vide");
await db.exec(`DELETE FROM public.perrons; UPDATE public.feature_flags SET enabled = true WHERE key = 'perrons'`);
assert.ok(idea.ok);

// 2. Rattachement.
const a = await yes(NADIA);
assert.equal(await townOf(a.perron), 'lyon');
assert.equal(await townOf((await yes(LOIN)).perron), 'annecy');
const ski = await yes(KARIM, 'autre', M, 'Une journée de ski', 'Annecy', 6, true, 'velo');
assert.equal(await townOf(ski.perron), 'annecy');
assert.equal(await townOf((await yes(KARIM, 'autre', M, 'Une journée de ski', 'Val Thorens', 6, true, 'velo')).perron), null);
passed.push('un perron d\'Écully vit sur la page de Lyon, une destination sur sa ville quand elle a une page');

// 3. Une envie seule reste privée.
let p = await page(null, 'lyon', 'randonnee');
assert.deepEqual([p.ok, p.perrons.length, p.lived, p.town.city, p.me], [true, 0, false, 'Lyon', null]);
assert.deepEqual(p.guide, { slug: 'lyon', places: ['Chemin du Rosaire'] });
assert.equal((await yes(INES)).state, 'opened');
p = await page(null, 'lyon', 'randonnee');
assert.deepEqual([p.perrons.length, p.lived, p.perrons[0].people, p.perrons[0].places_left], [1, true, 2, 4]);
assert.equal(/Ines|Nadia|latitude|user_id/.test(JSON.stringify(p)), false);
assert.equal((await page(null, 'annecy', 'randonnee')).lived, false);
assert.deepEqual(await pages(), ['lyon', 'lyon/randonnee']);
passed.push('à deux, la page de la ville et celle de l\'activité vivent, sans prénom ni position');
assert.equal((await page(null, 'paris')).reason, 'town'); assert.equal((await page(null, 'brouillon')).reason, 'town');
assert.equal((await page(null, 'lyon', 'nimporte')).reason, 'activity'); assert.equal((await page(null, 'lyon', 'autre')).reason, 'activity');
passed.push('ville sans page ou activité inconnue : refusées');

// 4. Vu par un membre.
let m = await page(INES, 'lyon', 'randonnee');
assert.deepEqual([m.me.near, m.me.city, m.perrons[0].mine], [true, 'Lyon', true]);
m = await page(LOIN, 'lyon'); assert.deepEqual([m.me.near, m.me.city, m.perrons[0].mine], [false, 'Annecy', false]);
assert.equal((await page(SANS, 'lyon')).me.near, false);
await rpc(LOIC, 'perron_request($1)', [a.perron]); assert.equal((await page(LOIC)).perrons.find((x) => x.id === a.perron).asked, true);
assert.equal((await page(LOIC)).perrons[0].id, a.perron);
await db.query(`INSERT INTO public.blocked_users(blocker_id, blocked_id) VALUES ($1,$2)`, [NADIA, RANIA]);
assert.equal((await page(RANIA, 'lyon')).perrons.length, 0);
passed.push('un membre voit son coin d\'abord, ses perrons et sa demande ; deux personnes bloquées ne se croisent pas');

// 5. Date fixée, puis sortie passée.
const D = (await one(`SELECT min(day)::text AS d FROM public.perron_days WHERE perron_id = $1`, [a.perron])).d;
await rpc(INES, 'perron_choose_days($1,$2)', [a.perron, [D]]); await rpc(NADIA, 'perron_choose_days($1,$2)', [a.perron, [D]]);
const cap = (await one(`SELECT offered_id AS o FROM public.perrons WHERE id = $1`, [a.perron])).o;
await rpc(cap, 'perron_captain($1,true)', [a.perron]);
const fx = await rpc(cap, 'perron_fix($1,$2,$3,$4)', [a.perron, D, '10:00', 'Mairie de Limonest']); assert.equal(fx.ok, true);
p = await page(null, 'lyon');
assert.deepEqual([p.perrons[0].status, p.perrons[0].outing_slug, p.perrons[0].meeting, p.perrons[0].people], ['dated', fx.slug, 'Mairie de Limonest', 2]);
assert.equal(p.outings.length, 0);
passed.push('jour fixé : la page montre la date et le lieu, une seule fois');
await db.exec(`ALTER TABLE public.outings DISABLE TRIGGER USER; UPDATE public.outings SET starts_at = now() - interval '2 days'; ALTER TABLE public.outings ENABLE TRIGGER USER`);
p = await page(null, 'lyon', 'randonnee');
assert.deepEqual([p.perrons.length, p.past.length, p.past[0].people, p.lived], [0, 1, 2, true]);
assert.deepEqual(await pages(), ['lyon', 'lyon/randonnee']);
assert.deepEqual((await page(null)).towns, [{ slug: 'lyon', city: 'Lyon' }]);
assert.deepEqual((await page(null, 'lyon')).activities, ['randonnee']); assert.deepEqual((await page(null, 'lyon', 'randonnee')).activities, []);
passed.push('la sortie passée reste sur la page, qui garde son adresse');
await as(LOIC);
await db.query(`INSERT INTO public.outings(organizer_id, slug, title, category, activity, starts_at, place_kind, place_label, city, latitude, longitude, place_exact, capacity) VALUES ($1,'','Belote au café','jeux','belote', now() + interval '9 days','public','Café','Lyon',45.75,4.85,true,4)`, [LOIC]);
assert.equal((await page(null, 'lyon')).outings.length, 1); assert.equal((await page(null, 'annecy')).outings.length, 0); assert.equal((await page(null, 'lyon', 'randonnee')).outings.length, 0);
await db.exec(`UPDATE public.perrons SET hidden_at = now()`);
assert.deepEqual(await pages(), []); assert.equal((await page(null)).past.length, 0);
passed.push('les sorties proposées directement paraissent dans leur ville ; un perron masqué quitte tout');

// 6. Droits.
const priv = async (role, f) => (await one(`SELECT has_function_privilege($1, $2, 'EXECUTE') AS r`, [role, f])).r;
for (const f of ['public.perron_town(text,text,numeric,numeric)', 'public.perron_shown(public.perrons)', 'public.perron_lived(public.perrons)', 'public.perrons_set_town()'])
  for (const r of ['anon', 'authenticated']) assert.equal(await priv(r, f), false, `${r} ${f}`);
await as(null); await db.exec('SET ROLE anon');
assert.equal((await db.query(`SELECT public.perrons_page('lyon') AS r`)).rows[0].r.ok, true);
await db.query('SELECT * FROM public.public_perron_pages');
await assert.rejects(db.exec('DELETE FROM public.public_perron_pages'), /permission denied|cannot delete/);
await db.exec('RESET ROLE');
passed.push('droits : la page et le plan du site sont lisibles, le reste est fermé');
const contract = JSON.parse(read('scripts/db/production-contracts.json')).contracts.find((c) => c.migration === '0290_per2_sorties.sql');
for (const check of contract.checks) assert.equal((await one(check.sql)).ok, true, check.name);
passed.push('contrat de production vrai après la migration');
for (const x of passed) console.log('ok ', x);
console.log(`${passed.length} contrôles PER2 passés`);
