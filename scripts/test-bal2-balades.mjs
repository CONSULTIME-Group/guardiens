// Test SQL du lot BAL2 (22/12/2026) : file à relire, onglet Balades, lien de précision, un bassin par ville.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
const db = new PGlite();
const read = (f) => readFileSync(new URL('../drizzle/migrations/' + f, import.meta.url), 'utf8');
const passed = [];
await db.exec(`
  CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role; CREATE SCHEMA auth;
  CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('fixture.uid', true), '')::uuid $$;
  CREATE TYPE public.app_role AS ENUM ('admin', 'user');
  CREATE TABLE public.user_roles(user_id uuid, role public.app_role);
  CREATE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean LANGUAGE sql STABLE AS $$
    SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role) $$;
  CREATE TABLE public.profiles(id uuid PRIMARY KEY, first_name text, city text, latitude double precision, longitude double precision,
    account_status text DEFAULT 'active', last_seen_at timestamptz DEFAULT now());
  CREATE TABLE public.city_guides(slug text, city text, published boolean, latitude double precision, longitude double precision);
  CREATE TABLE public.sits(id uuid DEFAULT gen_random_uuid(), property_id uuid, user_id uuid, status text);
  CREATE TABLE public.pets(property_id uuid, species text);
  CREATE TABLE public.walks(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), author_id uuid, kind text, property_id uuid, source_sit_id uuid, name text, city text,
    start_place_id uuid, start_label text, start_lat double precision, start_lng double precision, duration_min integer, distance_band text, shape text, leash text,
    water boolean, shade boolean, body text, photos text[] DEFAULT '{}', share_in_guide boolean DEFAULT false, status text, slug text, review_note text, reviewed_by uuid,
    reviewed_at timestamptz, published_at timestamptz, created_at timestamptz DEFAULT now(), updated_at timestamptz DEFAULT now(), guide_slug text, auto_flags text[] DEFAULT '{}', thanks_count integer DEFAULT 0);
  CREATE TABLE public.notifications(user_id uuid, type text, title text, body text, link text);
  CREATE TABLE public.analytics_events(user_id uuid, event_type text, source text, created_at timestamptz DEFAULT now());
  CREATE TABLE public.outing_alert_preferences(user_id uuid, enabled boolean);
  CREATE TABLE public.error_logs(resolved_at timestamptz, severity text, first_seen_at timestamptz);
  CREATE FUNCTION public.haversine_km(a double precision, b double precision, c double precision, d double precision) RETURNS double precision LANGUAGE sql IMMUTABLE AS $$ SELECT 0::float8 $$;
  CREATE FUNCTION public.keys_commune_key(t text) RETURNS text LANGUAGE sql IMMUTABLE AS $$ SELECT lower(t) $$;
  CREATE FUNCTION public.walk_guide_for(t text, a double precision, b double precision) RETURNS text LANGUAGE sql STABLE AS $$ SELECT slug FROM public.city_guides WHERE lower(city) = lower(t) $$;
  CREATE FUNCTION public.keys_award(uuid, text, text, uuid, timestamptz, text, text, text) RETURNS void LANGUAGE sql AS $$ SELECT $$;
  CREATE FUNCTION public.enqueue_seo_url(text) RETURNS void LANGUAGE sql AS $$ SELECT $$;
  CREATE FUNCTION public.keys_log_error(text, text, text, jsonb) RETURNS void LANGUAGE sql AS $$ SELECT $$;
  CREATE FUNCTION public.admin_human_queues() RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT jsonb_build_array(
    (SELECT jsonb_build_object('key', 'errorsOld', 'count', count(*), 'oldest', min(first_seen_at)) FROM error_logs WHERE resolved_at IS NULL)) $$;
`);
const cut = (src, name) => { const i = src.indexOf(`CREATE OR REPLACE FUNCTION public.${name}(`); return src.slice(i, src.indexOf('$function$;', i) + 11); };
const cle = read('0218_cle5b2_balades_membres.sql');
await db.exec(cut(cle, 'walk_review')); await db.exec(cut(cle, 'walk_admin_queue'));
const s4 = read('0148_sort4_alertes_sorties.sql');
const i = s4.indexOf('CREATE OR REPLACE FUNCTION public.outing_distance_km');
const tag = /AS (\$\w*\$)/.exec(s4.slice(i))[1];
const start = s4.indexOf(tag, i) + tag.length;
await db.exec(s4.slice(i, s4.indexOf(';', s4.indexOf(tag, start)) + 1));
const mig = read('0246_bal2_balades.sql');
await db.exec(mig); await db.exec(mig);
passed.push('migration rejouable');

const one = async (q, p = []) => (await db.query(q, p)).rows[0];
const as = (u) => db.exec(`SELECT set_config('fixture.uid', '${u ?? ''}', false)`);
const U = (n) => `00000000-0000-0000-0000-0000000000${String(n).padStart(2, '0')}`;
const [CLAIRE, MARC, ADMIN, HOUSE] = [1, 2, 3, 9].map(U);
await db.exec(`INSERT INTO public.profiles(id, first_name) VALUES ('${CLAIRE}','Claire'),('${MARC}','Marc'),('${ADMIN}','Jeremie');
  INSERT INTO public.user_roles VALUES ('${ADMIN}','admin'); INSERT INTO public.city_guides VALUES ('lyon','Lyon',true,45.7,4.8),('nice','Nice',true,43.7,7.2);
  INSERT INTO public.pets VALUES ('${HOUSE}','dog'); INSERT INTO public.sits(property_id,user_id,status) VALUES ('${HOUSE}','${CLAIRE}','published');
  INSERT INTO public.analytics_events(user_id,event_type,source,created_at) VALUES ('${CLAIRE}','page_view','/balades/partager','2026-12-15'),('${CLAIRE}','page_view','/balades/partager','2026-12-16'),
    ('${ADMIN}','page_view','/balades/partager','2026-12-16'),('${MARC}','walk_share_form_shown',null,'2026-12-23')`);
const walk = (by, kind, status, at, prop = null) => one(`INSERT INTO public.walks(author_id,kind,property_id,name,city,start_label,duration_min,body,status,share_in_guide,updated_at)
  VALUES ($1,$2,$5,$6,'Lyon','Parc',60,'x',$3,true,$4) RETURNING id`, [by, kind, status, at, prop, kind === 'chien' ? null : 'Le tour du lac']);
const queue = async () => (await one(`SELECT q FROM jsonb_array_elements(public.admin_human_queues()) q WHERE q->>'key' = 'walks'`)).q;

assert.equal((await queue()).count, 0);
const m = await walk(MARC, 'membre', 'en_relecture', '2026-12-20T10:00:00Z');
const d = await walk(CLAIRE, 'chien', 'en_relecture', '2026-12-21T10:00:00Z', HOUSE);
await walk(CLAIRE, 'membre', 'a_corriger', '2026-12-01T10:00:00Z');
const q = await queue();
assert.equal(q.count, 2); assert.equal(new Date(q.oldest).toISOString(), '2026-12-20T10:00:00.000Z');
assert.equal((await one(`SELECT jsonb_array_length(public.admin_human_queues()) n`)).n, 2);
passed.push('une balade à relire entre dans la file, la plus ancienne en tête, les autres files restent');

await as(ADMIN);
await db.query(`SELECT public.walk_review($1,'a_corriger','Précisez le départ')`, [d.id]);
await db.query(`SELECT public.walk_review($1,'a_corriger','Précisez le départ')`, [m.id]);
const links = (await db.query(`SELECT link FROM public.notifications ORDER BY link`)).rows.map((r) => r.link);
assert.deepEqual(links, [`/balades/partager?chien=${HOUSE}`, `/balades/partager?modifier=${m.id}`]);
passed.push('chaque précision mène à son écran');

await db.query(`SELECT public.walk_review($1,'publiee',null)`, [m.id]);
const o = (await one(`SELECT public.admin_walks_overview() o`)).o;
assert.deepEqual(o.counters, { opened: 1, form_shown: 1, sent: 2, published: 1, guides: 2, guides_with_walk: 1, dog_sits: 1, dog_sits_with_walk: 1 });
assert.equal(o.published.length, 1); assert.equal(o.published[0].author_first_name, 'Marc'); assert.ok(o.published[0].slug.startsWith('le-tour-du-lac-'));
assert.equal(o.queue.length, 2);
await db.query(`SELECT public.walk_review($1,'retiree',null)`, [m.id]);
assert.equal((await one(`SELECT public.admin_walks_overview() o`)).o.published.length, 0);
passed.push('onglet : à relire, publiées, compteurs hors équipe, retrait');

await as(MARC);
await assert.rejects(db.query(`SELECT public.admin_walks_overview()`), /ADMIN_ONLY/);
assert.equal((await one(`SELECT has_function_privilege('anon','public.admin_walks_overview()','EXECUTE') p`)).p, false);
passed.push('réservé à l\'équipe');

await as(ADMIN);
await db.exec(`DELETE FROM public.profiles;
  INSERT INTO public.profiles(id, city, latitude, longitude) SELECT gen_random_uuid(), 'Paris', 48.857, 2.352 FROM generate_series(1,5);
  INSERT INTO public.profiles(id, city, latitude, longitude) SELECT gen_random_uuid(), 'Aubervilliers', 48.914, 2.383 FROM generate_series(1,2);
  INSERT INTO public.profiles(id, city, latitude, longitude) SELECT gen_random_uuid(), 'Lyon', 45.764, 4.835 FROM generate_series(1,3);`);
const cities = (await db.query(`SELECT * FROM public.admin_outing_cities(6)`)).rows;
assert.deepEqual(cities, [{ city: 'Paris', reach: 7, active: 7 }, { city: 'Lyon', reach: 3, active: 3 }]);
passed.push('une ville par bassin de 15 km');
console.log(passed.map((p) => `ok ${p}`).join('\n'));
