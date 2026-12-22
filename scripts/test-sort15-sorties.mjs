// Test SQL du lot SORT15 (22/12/2026) : lieu sur la carte, alerte élargie, emails à l'organisateur, suivi admin.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
const db = new PGlite();
const root = new URL('../', import.meta.url);
const read = (f) => readFileSync(new URL('drizzle/migrations/' + f, root), 'utf8');
const passed = [];
await db.exec(`
  CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role; CREATE SCHEMA auth;
  CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('fixture.uid', true), '')::uuid $$;
  CREATE TYPE public.app_role AS ENUM ('admin', 'user');
  CREATE TABLE public.profiles(id uuid PRIMARY KEY, first_name text, postal_code text, city text, avatar_url text, latitude double precision, longitude double precision,
    identity_verified boolean, created_at timestamptz NOT NULL DEFAULT now(), email text, account_status text DEFAULT 'active', last_seen_at timestamptz DEFAULT now());
  CREATE TABLE public.email_unsubscribe_tokens(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), token text UNIQUE, email text UNIQUE);
  CREATE TABLE public.user_roles(user_id uuid, role public.app_role);
  CREATE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean LANGUAGE sql STABLE AS $$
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
`);
for (const f of ['0145_sort1_sorties', '0146_sort2_modification_sortie', '0147_sort3_emails_sorties', '0148_sort4_alertes_sorties', '0149_sort5_admin_sorties',
  '0153_sort8_alerte_tous_les_membres', '0158_eml1_email_sortie_personne', '0214_cle5a_activite_sorties']) await db.exec(read(f + '.sql'));
const ann8 = read('0243_ann8_memoire_des_gestes.sql');
await db.exec(ann8.slice(ann8.indexOf('CREATE OR REPLACE FUNCTION public.admin_gesture_return_at'), ann8.indexOf('CREATE TABLE IF NOT EXISTS public.admin_listing_gestures')));
const mig = read('0245_sort15_sorties.sql');
await db.exec(mig); await db.exec(mig);
passed.push('migration rejouable');

const one = async (sql, p = []) => (await db.query(sql, p)).rows[0];
const as = (u) => db.exec(`SELECT set_config('fixture.uid', '${u ?? ''}', false)`);
const U = (n) => `00000000-0000-0000-0000-0000000000${String(n).padStart(2, '0')}`;
const [EME, ELI, ADMIN] = [1, 2, 3].map(U);
const member = (id, name, cp, la, lo, city) => db.query(`INSERT INTO public.profiles(id, first_name, email, postal_code, latitude, longitude, city) VALUES ($1,$2,$3,$4,$5,$6,$7)`,
  [id, name, `${name}@x.fr`, cp, la, lo, city]).then(() => db.query(`INSERT INTO auth.users VALUES ($1,$2)`, [id, `${name}@x.fr`]));
await member(EME, 'Emeline', '59670', 50.812345, 2.443210, 'Oxelaëre');
await member(ELI, 'Elisa', '59000', 50.63, 3.06, 'Lille');
await member(ADMIN, 'Jeremie', '69005', 45.76, 4.82, 'Lyon');
await db.query(`INSERT INTO public.user_roles VALUES ($1,'admin')`, [ADMIN]);
await db.exec(`UPDATE public.feature_flags SET enabled = true`);
const publish = (x) => one(`INSERT INTO public.outings(organizer_id, title, category, starts_at, place_kind, place_label, city, postal_code, capacity, reserved, latitude, longitude, place_exact)
  VALUES ($1,$2,'velo',$3,$4,$5,$6,$7,4,1,$8,$9,$10) RETURNING *`,
  [x.by ?? EME, x.title ?? 'Balade à Cassel', x.at, x.kind ?? 'public', x.label ?? 'Grand Place', x.city ?? 'Cassel', x.cp ?? '59670', x.la ?? null, x.lo ?? null, x.exact ?? false]);
const pub = (id) => one(`SELECT place_lat::float8 AS la, place_lng::float8 AS lo, place_exact AS e FROM public.public_outings WHERE id = $1`, [id]);
const AT = '2027-12-12 13:00:00+00';

// 1. Le lieu.
await as(EME);
const a = await publish({ at: AT, la: 50.799862, lo: 2.486045, exact: true });
let v = await pub(a.id);
assert.ok(v.e && Math.abs(v.la - 50.799862) < 1e-5 && Math.abs(v.lo - 2.486045) < 1e-5);
passed.push('lieu public : le point choisi est rendu exact');
const h = await publish({ at: AT, kind: 'home', la: 50.812345, lo: 2.44321, exact: true });
assert.deepEqual(await pub(h.id), { la: 50.81, lo: 2.44, e: false });
passed.push('chez un membre : point arrondi, même quand le client demande un point exact');
const other = await publish({ at: AT, city: 'Lille', cp: '59800', la: 50.6, lo: 3.1 });
assert.deepEqual(await pub(other.id), { la: null, lo: null, e: false });
await assert.doesNotReject(publish({ at: AT, la: 500, lo: 3, exact: true }));
const on = await publish({ at: AT, kind: 'online', la: 50.7, lo: 2.4, exact: true });
assert.deepEqual(await pub(on.id), { la: null, lo: null, e: false });
passed.push('autre commune sans point choisi, position impossible et sortie en ligne : aucune position transmise par le client');
await db.query(`UPDATE public.outings SET place_kind = 'home' WHERE id = $1`, [a.id]);
assert.deepEqual(await pub(a.id), { la: 50.81, lo: 2.44, e: false });
await db.query(`UPDATE public.outings SET place_kind = 'public', latitude = 50.799862, longitude = 2.486045, place_exact = true WHERE id = $1`, [a.id]);
assert.equal((await pub(a.id)).e, true);
await db.query(`UPDATE public.outings SET title = 'Balade à Cassel, le midi' WHERE id = $1`, [a.id]);
assert.equal((await pub(a.id)).e, true);
passed.push('modification : le point suit le lieu, un nouveau titre le laisse en place');

// 2. L'alerte.
const reach = async (la, lo, cp = '') => (await one(`SELECT public.outing_reach($1,$2,$3) AS r`, [la, lo, cp])).r;
for (let i = 0; i < 3; i++) await member(U(10 + i), `P${i}`, '59190', 50.80, 2.76, 'Hazebrouck'); // 19 km de Cassel
assert.deepEqual(await reach(50.80, 2.486), { members: 3, radius_km: 30 });
await db.query(`INSERT INTO public.outing_alert_preferences(user_id, enabled, radius) VALUES ($1, true, '15'), ($2, false, '15')`, [U(10), U(11)]);
assert.deepEqual(await reach(50.80, 2.486), { members: 1, radius_km: 30 });
passed.push('moins de 10 personnes à 15 km : 30 km pour qui n’a rien choisi, réglage et arrêt respectés');
for (let i = 0; i < 10; i++) await member(U(20 + i), `L${i}`, '69001', 45.767, 4.834, 'Lyon');
await member(U(31), 'Loin', '69700', 45.60, 4.77, 'Givors'); // environ 19 km de Lyon
assert.deepEqual(await reach(45.767, 4.834), { members: 11, radius_km: 15 });
assert.deepEqual(await reach(null, null, ''), { members: 0, radius_km: 15 });
await as(null); await assert.rejects(reach(45.7, 4.8), /AUTH_ONLY/);
passed.push('10 personnes ou plus : 15 km ; sans position, zéro ; visiteur refusé');
await as(EME);
await db.exec(`DELETE FROM public.outing_alert_log; DELETE FROM public.email_deferred_queue`);
const al = await publish({ at: AT, title: 'Marché de Cassel', la: 50.80, lo: 2.486, exact: true });
assert.equal((await one(`SELECT count(*)::int AS n FROM public.outing_alert_log WHERE outing_id = $1`, [al.id])).n, 1);
assert.deepEqual(await reach(50.80, 2.486), { members: 0, radius_km: 30 });
passed.push('publication : l’alerte part au même public que le compte annoncé');

// 3. Emails à l'organisateur.
const mail = async (kind, o) => (await db.query(`SELECT template_data AS d, recipient_email AS r FROM public.email_deferred_queue WHERE idempotency_key LIKE $1 ORDER BY idempotency_key`, [`outing-${kind}-${o}-%`])).rows;
await as(ELI);
await db.query(`SELECT public.outing_join($1)`, [a.id]);
await db.query(`SELECT public.outing_leave($1)`, [a.id]);
let m = await mail('left', a.id);
assert.equal(m.length, 1); assert.equal(m[0].r, 'Emeline@x.fr');
assert.equal(m[0].d.subject, 'Elisa a libéré sa place');
assert.match(m[0].d.after, /Il reste 3 places à prendre sur 4\. À cette heure, votre sortie attend son premier inscrit/);
assert.equal(m[0].d.moreLabel, 'Modifier ou annuler ma sortie');
await db.query(`SELECT public.outing_join($1)`, [a.id]);
m = await mail('joined', a.id);
assert.equal(m.length, 2); assert.equal(m[1].d.actor.id ?? m[1].d.actor.profileUrl.split('/').pop(), ELI);
passed.push('retrait annoncé avec les places restantes ; une personne qui revient est annoncée de nouveau');
await as(EME);
await db.query(`SELECT public.outing_remove_attendee($1,$2)`, [a.id, ELI]);
assert.equal((await mail('left', a.id)).length, 1);
passed.push('retrait décidé par l’organisateur : aucun email à lui-même');
const cron = async (t) => (await one(`SELECT public.outing_enqueue_reminders($1) AS n`, [t])).n;
await cron('2027-12-11 17:05:00+00'); await cron('2027-12-11 18:05:00+00');
m = await mail('alone', a.id);
assert.equal(m.length, 1); assert.equal(m[0].d.subject, 'Demain à Cassel : votre sortie attend son premier inscrit');
assert.match(m[0].d.moreLink, /proposer\?modifier=/);
assert.equal((await mail('repropose', a.id)).length, 0);
await cron('2027-12-13 07:00:00+00'); assert.equal((await mail('repropose', a.id)).length, 0);
await cron('2027-12-13 09:05:00+00'); await cron('2027-12-13 10:05:00+00');
m = await mail('repropose', a.id);
assert.equal(m.length, 1); assert.match(m[0].d.link, /proposer\?depuis=/);
assert.equal((await db.query(`SELECT template_data::text AS t FROM public.email_deferred_queue`)).rows.some((x) => /[\u2013\u2014]/.test(x.t)), false);
passed.push('veille sans inscrit et lendemain : un email chacun, aux bonnes heures');

// 4. Suivi admin.
const signals = async (o) => (await db.query(`SELECT severity, action_taken, resolved_at FROM public.admin_signals WHERE entity_id = $1 ORDER BY resolved_at NULLS LAST`, [o])).rows;
await db.exec(`DELETE FROM public.admin_signals`);
await as(EME);
const near = await publish({ at: new Date(Date.now() + 60 * 36e5).toISOString(), la: 50.8, lo: 2.48, exact: true, title: 'Sortie proche' });
await one(`SELECT public.detect_outings_alone()`);
assert.equal((await signals(near.id))[0].severity, 'warning');
await one(`SELECT public.detect_outings_alone(now() + interval '30 hours')`);
assert.equal((await signals(near.id))[0].severity, 'critical');
await assert.rejects(db.query(`SELECT public.admin_log_outing_gesture($1,'shared')`, [near.id]), /Not authorized/);
await as(ADMIN);
assert.equal((await one(`SELECT public.admin_log_outing_gesture($1,'shared') AS n`, [near.id])).n, 1);
await one(`SELECT public.detect_outings_alone()`);
assert.equal((await signals(near.id)).filter((s) => !s.resolved_at).length, 0);
passed.push('sortie proche sans inscrit : remonte, passe en urgent, se ferme au geste et attend son retour');
await db.exec(`DELETE FROM public.admin_outing_gestures`);
await one(`SELECT public.detect_outings_alone()`);
await as(ELI); await db.query(`SELECT public.outing_join($1)`, [near.id]);
await one(`SELECT public.detect_outings_alone()`);
assert.equal((await signals(near.id)).filter((s) => !s.resolved_at).length, 0);
assert.equal((await one(`SELECT public.admin_signal_sit_start('outing',$1,'{}') = ($2::timestamptz AT TIME ZONE 'Europe/Paris')::date AS ok`, [near.id, near.starts_at])).ok, true);
passed.push('une inscription ferme l’alerte ; la date de retour suit la sortie');
await as(ADMIN);
await db.query(`INSERT INTO public.analytics_events(user_id, event_type) VALUES ($1,'outing_form_opened'),($1,'outing_form_opened'),($2,'outing_form_opened')`, [EME, ADMIN]);
await db.query(`SELECT public.admin_log_outing_gesture($1,'organizer_written')`, [a.id]);
const ov = (await one(`SELECT public.admin_outings_overview() AS r`)).r;
assert.deepEqual([ov.counters.forms_opened, ov.counters.members_published, ov.counters.members_joined], [1, 1, 1]);
const row = ov.outings.find((x) => x.id === a.id);
assert.equal(row.gesture_kind, 'organizer_written'); assert.ok(row.return_at); assert.equal(row.left_told, true);
passed.push('vue admin : tunnel hors équipe, geste, date de retour, retrait prévenu');
const cities = (await db.query(`SELECT * FROM public.admin_outing_cities(3)`)).rows;
assert.equal(cities[0].city, 'Lyon'); assert.equal(cities[0].reach, 11); assert.equal(cities.length, 3);
await as(EME); await assert.rejects(db.query(`SELECT * FROM public.admin_outing_cities()`), /Not authorized/);
passed.push('villes : personnes à prévenir à 15 km, réservé à l’équipe');

// 5. Droits réels.
await db.exec(`GRANT USAGE ON SCHEMA public, auth TO anon, authenticated; SET ROLE anon`);
assert.ok((await db.query(`SELECT place_lat FROM public.public_outings`)).rows.length > 0);
await assert.rejects(db.query(`SELECT latitude FROM public.outings`), /permission denied/);
await assert.rejects(db.query(`SELECT public.outing_reach(1,1,'')`), /permission denied/);
await db.exec(`SET ROLE authenticated`);
await assert.rejects(db.query(`SELECT * FROM public.outing_alert_audience(1,1,'')`), /permission denied/);
await db.exec(`RESET ROLE`);
passed.push('droits : vue ouverte, positions, destinataires et portée fermés aux visiteurs');
for (const p of passed) console.log(`ok  ${p}`);
