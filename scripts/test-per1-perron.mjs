// Test SQL du lot PER1 (29/12/2026) : le perron, de « Ça me dit » à la sortie.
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
const mig = read('drizzle/migrations/0286_per1_perron.sql');
assert.equal(mig, read('scripts/db/a-appliquer/per1.sql'), 'les deux copies de la migration diffèrent');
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
const M = await month(2), M3 = await month(3), M9 = await month(9);
const yes = (u, activity = 'randonnee', m = M, note = null, dest = null, cap = 6, pub = false, cat = 'balades') =>
  rpc(u, 'perron_say_yes($1,$2,$3,$4,$5,$6,$7)', [cat, activity, m, note, dest, cap, pub]);
const bell = async (u, type) => (await db.query(`SELECT title, body FROM public.notifications WHERE user_id = $1 AND type = $2 ORDER BY created_at`, [u, type])).rows;

// 1. Drapeau éteint.
assert.equal((await yes(INES)).reason, 'off');
assert.equal((await db.query(`SELECT * FROM public.public_perrons`)).rows.length, 0);
assert.equal((await yes(ADMIN, 'cinema', M, null, null, 6, true, 'culture')).state, 'waiting');
assert.equal((await db.query(`SELECT * FROM public.public_perrons`)).rows.length, 0);
assert.equal((await rpc(null, 'perrons_tick()')).off, true);
passed.push('drapeau éteint : rien pour les membres ni les visiteurs, essai possible pour un admin');
await db.exec(`DELETE FROM public.perrons; UPDATE public.feature_flags SET enabled = true WHERE key = 'perrons'`);

// 2. Une envie, puis deux.
assert.equal((await yes(null)).reason, 'off');
assert.equal((await yes(SANS)).reason, 'no_place');
assert.equal((await yes(INES, 'nimporte')).reason, 'activity');
assert.equal((await yes(INES, 'autre')).reason, 'activity');
assert.equal((await yes(INES, 'randonnee', M9)).reason, 'month');
assert.equal((await yes(INES, 'randonnee', '2020-01-01')).reason, 'month');
assert.equal((await yes(INES, 'autre', M, "garde d'enfants", null, 6, false, 'autre')).reason, 'child_care');
const a = await yes(INES);
assert.equal(a.state, 'waiting');
assert.equal((await db.query(`SELECT * FROM public.public_perrons`)).rows.length, 0);
assert.equal((await rpc(NADIA, 'perron_detail($1)', [a.slug])).reason, 'not_found');
assert.equal((await rpc(NADIA, 'perron_request($1)', [a.perron])).reason, 'not_found');
assert.equal((await yes(INES)).state, 'already');
passed.push('une envie seule reste privée, une seule par activité et par mois');
assert.equal((await yes(LOIN)).state, 'waiting');
const b = await yes(NADIA);
assert.deepEqual([b.state, b.perron], ['opened', a.perron]);
assert.equal((await bell(INES, 'perron_open')).length, 1);
assert.equal((await bell(NADIA, 'perron_open')).length, 1);
await as(null);
const pub = (await db.query(`SELECT * FROM public.public_perrons`)).rows;
assert.equal(pub.length, 1);
assert.match(pub[0].title, /^Une randonnée près de Lyon en \S+ \d{4}$/);
assert.equal(pub[0].people, 2);
assert.deepEqual(Object.keys(pub[0]).filter((k) => /name|lat|lng|user|member/.test(k)), []);
passed.push('à deux et à moins de 30 km, le perron s\'ouvre, l\'annonce paraît sans prénom ni position ; Annecy reste à part');
const days = (await db.query(`SELECT day::text AS d, extract(isodow FROM day)::int AS w FROM public.perron_days WHERE perron_id = $1 ORDER BY day`, [a.perron])).rows;
assert.equal(days.length, 3); assert.ok(days.every((d) => d.w >= 6 && d.d.slice(0, 7) === M.slice(0, 7)));
passed.push('trois jours de week-end proposés dans le mois');

// 3. Demandes.
const c = await yes(LOIC);
assert.deepEqual([c.state, c.perron], ['exists', a.perron]);
const out = await rpc(LOIC, 'perron_detail($1)', [a.slug]);
assert.equal(out.inside, false); assert.equal(out.days, undefined); assert.equal(out.requests, undefined); assert.equal(out.people.length, 2);
const rq = await rpc(LOIC, 'perron_request($1,$2)', [a.perron, 'Je connais bien le coin']);
assert.equal((await rpc(LOIC, 'perron_request($1)', [a.perron])).already, true);
assert.equal((await bell(INES, 'perron_request')).length, 1);
assert.equal((await rpc(LOIC, 'perron_answer($1,true)', [rq.request])).reason, 'not_found');
assert.equal((await rpc(RANIA, 'perron_answer($1,true)', [rq.request])).reason, 'not_found');
assert.equal((await rpc(LOIC, 'perron_choose_days($1,$2)', [a.perron, [days[0].d]])).reason, 'not_found');
assert.equal((await rpc(INES, 'perron_answer($1,true)', [rq.request])).state, 'accepted');
assert.equal((await rpc(LOIC, 'perron_detail($1)', [a.slug])).inside, true);
passed.push('un oui suffit, une personne extérieure ne lit ni jours ni demandes et ne s\'accepte pas elle-même');
const rr = await rpc(RANIA, 'perron_request($1,$2)', [a.perron, 'Bonjour']);
assert.equal((await rpc(INES, 'perron_answer($1,false)', [rr.request])).state, 'pending');
assert.equal((await rpc(NADIA, 'perron_answer($1,true)', [rr.request])).state, 'pending');
assert.equal((await rpc(LOIC, 'perron_answer($1,true)', [rr.request])).state, 'pending');
await rpc(null, `perrons_tick(now() + interval '2 hours')`);
assert.equal((await one(`SELECT status FROM public.perron_requests WHERE id = $1`, [rr.request])).status, 'pending');
await rpc(null, `perrons_tick(now() + interval '25 hours')`);
assert.equal((await one(`SELECT status FROM public.perron_requests WHERE id = $1`, [rr.request])).status, 'accepted');
passed.push('un non fait attendre 24 h, puis la majorité décide');
await rpc(RANIA, 'perron_leave($1)', [a.perron]);
const rk = await rpc(KARIM, 'perron_request($1)', [a.perron]);
for (const u of [INES, NADIA]) assert.equal((await rpc(u, 'perron_answer($1,false)', [rk.request])).state, 'pending');
assert.equal((await rpc(LOIC, 'perron_answer($1,false)', [rk.request])).state, 'later');
assert.equal((await rpc(KARIM, 'perron_request($1)', [a.perron])).reason, 'later');
assert.equal((await yes(KARIM)).state, 'waiting');
passed.push('« Une prochaine fois » de tous clôt la demande, la personne peut relancer son idée ailleurs');

// 4. Blocage.
await db.query(`INSERT INTO public.blocked_users(blocker_id, blocked_id) VALUES ($1,$2)`, [NADIA, RANIA]);
assert.equal((await rpc(RANIA, 'perron_request($1)', [a.perron])).reason, 'not_found');
assert.equal((await rpc(RANIA, 'perron_detail($1)', [a.slug])).reason, 'not_found');
await as(RANIA);
assert.equal((await db.query(`SELECT * FROM public.public_perrons WHERE id = $1`, [a.perron])).rows.length, 0);
const bl = await yes(NADIA, 'cinema', M, null, null, 6, false, 'culture');
assert.equal((await yes(RANIA, 'cinema', M, null, null, 6, false, 'culture')).state, 'waiting');
assert.equal((await one(`SELECT count(*)::int AS n FROM public.perron_members WHERE perron_id = $1`, [bl.perron])).n, 1);
passed.push('deux personnes dont l\'une a bloqué l\'autre ne se croisent jamais');

// 5. Jours, capitaine, date.
const D = days[0].d, D2 = days[1].d;
// Le passage à 25 h du point 3 a déjà clos un vote : on repart d'un vote neuf.
await db.query(`UPDATE public.perrons SET offered_id = NULL, offered_at = NULL, captain_id = NULL, captain_open_at = NULL, opened_at = now() WHERE id = $1`, [a.perron]);
await db.exec(`UPDATE public.perron_members SET captain_ok = true; DELETE FROM public.perron_captain_votes; DELETE FROM public.notifications WHERE type LIKE 'perron_captain%'`);
assert.equal((await rpc(INES, 'perron_choose_days($1,$2)', [a.perron, [M3]])).reason, 'day');
assert.equal((await rpc(INES, 'perron_choose_days($1,$2)', [a.perron, [D, D2]])).ok, true);
// Trois présents : Ines, Nadia, Loic. Vote secret, jamais pour soi.
const cap = () => one(`SELECT captain_id, offered_id FROM public.perrons WHERE id = $1`, [a.perron]);
assert.equal((await rpc(INES, 'perron_captain($1,true)', [a.perron])).reason, 'vote');
assert.equal((await rpc(INES, 'perron_vote_captain($1,$2)', [a.perron, INES])).reason, 'self');
assert.equal((await rpc(INES, 'perron_vote_captain($1,$2)', [a.perron, KARIM])).reason, 'choice');
assert.equal((await rpc(KARIM, 'perron_vote_captain($1,$2)', [a.perron, INES])).reason, 'not_found');
assert.equal((await rpc(INES, 'perron_vote_captain($1,$2)', [a.perron, LOIC])).ok, true);
assert.equal((await rpc(NADIA, 'perron_vote_captain($1,$2)', [a.perron, LOIC])).ok, true);
assert.equal((await cap()).offered_id, null);
assert.equal((await rpc(LOIC, 'perron_vote_captain($1,$2)', [a.perron, INES])).ok, true);
assert.equal((await cap()).offered_id, LOIC);
assert.equal((await bell(LOIC, 'perron_captain_offer')).length, 1);
assert.equal((await bell(INES, 'perron_captain_offer')).length, 0);
const seen = await rpc(NADIA, 'perron_detail($1)', [a.slug]);
assert.equal(seen.captain_vote, 'asking'); assert.equal(seen.captain_offered_to_me, false);
assert.equal(JSON.stringify({ ...seen, my_captain_vote: null }).includes('offered_id'), false);
assert.equal((await rpc(NADIA, 'perron_vote_captain($1,$2)', [a.perron, INES])).reason, 'done');
passed.push('capitaine élu à la majorité, vote secret, personne ne vote pour soi, seule la personne choisie est prévenue');
assert.equal((await rpc(NADIA, 'perron_captain($1,true)', [a.perron])).reason, 'vote');
assert.equal((await rpc(LOIC, 'perron_captain($1,false)', [a.perron])).ok, true);
assert.equal((await cap()).offered_id, INES);
assert.equal((await rpc(NADIA, 'perron_fix($1,$2,$3,$4)', [a.perron, D, '10:00', 'Mairie'])).reason, 'not_captain');
assert.equal((await rpc(INES, 'perron_captain($1,true)', [a.perron])).ok, true);
assert.equal((await bell(NADIA, 'perron_captain')).length, 1);
passed.push('la personne choisie peut passer son tour, le brassard va à la suivante sans que les autres le sachent');
assert.equal((await rpc(INES, 'perron_fix($1,$2,$3,$4)', [a.perron, D, '10:00', 'Mairie de Limonest'])).reason, 'two_needed');
assert.equal((await rpc(INES, 'perron_fix($1,$2,$3,$4)', [a.perron, M3, '10:00', 'Mairie de Limonest'])).reason, 'two_needed');
assert.equal((await rpc(NADIA, 'perron_choose_days($1,$2)', [a.perron, [D]])).ok, true);
assert.equal((await rpc(NADIA, 'perron_say_how($1,2,true,$2,$3)', [a.perron, 'tranquille', 'les_deux'])).ok, true);
assert.equal((await rpc(NADIA, 'perron_say_how($1,3)', [a.perron])).reason, 'value');
const fx = await rpc(INES, 'perron_fix($1,$2,$3,$4,$5,$6)', [a.perron, D, '10:00', 'Mairie de Limonest', 45.83, 4.77]);
assert.equal(fx.ok, true, JSON.stringify(fx));
const o = await one(`SELECT *, (starts_at AT TIME ZONE 'Europe/Paris')::text AS s, latitude::float8 AS la FROM public.outings WHERE id = $1`, [fx.outing]);
assert.equal(o.s, `${D} 10:00:00`); assert.equal(o.organizer_id, INES); assert.equal(o.la, 45.83); assert.equal(o.title, 'Une randonnée près de Lyon');
const att = (await db.query(`SELECT user_id, source FROM public.outing_attendees WHERE outing_id = $1 AND status = 'going'`, [fx.outing])).rows;
assert.deepEqual(att, [{ user_id: NADIA, source: 'perron' }]);
assert.equal(o.reserved + att.length, 3);
assert.equal((await rpc(LOIC, 'outing_join($1)', [fx.outing])).ok, true);
const shown = async (id) => (await db.query(`SELECT people, places_left, status, outing_slug, starts_at FROM public.public_perrons WHERE id = $1`, [id])).rows[0];
await as(null);
const pd = await shown(a.perron);
assert.deepEqual([pd.people, pd.places_left, pd.status, pd.outing_slug], [4, 2, 'dated', fx.slug]);
passed.push('le capitaine fixe un jour qui va à deux personnes : la sortie est créée à l\'heure de Paris, places à deux comptées, la page publique du perron affiche la date et les places');

// 5 bis. La place se libère, la conversation reste ; le capitaine empêché laisse le brassard.
assert.equal((await rpc(NADIA, 'perron_sorry($1)', [a.perron])).state, 'freed');
await as(null);
assert.deepEqual([(await shown(a.perron)).people, (await shown(a.perron)).places_left], [2, 4]);
assert.equal((await rpc(NADIA, 'perron_detail($1)', [a.slug])).inside, true);
passed.push('« Désolé, ça ne me convient pas » libère la place, les deux quand on venait à deux, et la conversation reste ouverte');
assert.equal((await rpc(NADIA, 'outing_join($1)', [fx.outing])).ok, true);
assert.equal((await rpc(LOIC, 'perron_captain($1,true)', [a.perron])).reason, 'taken');
await as(INES);
await assert.rejects(db.query(`UPDATE public.outings SET organizer_id = $1 WHERE id = $2`, [LOIC, fx.outing]), /OUTING_FIELD_LOCKED/);
assert.equal((await rpc(INES, 'perron_sorry($1)', [a.perron])).state, 'relay');
assert.equal((await rpc(NADIA, 'perron_detail($1)', [a.slug])).captain_vote, 'open_to_all');
assert.match((await bell(LOIC, 'perron_relay'))[0].title, /la sortie tient/);
assert.equal((await rpc(INES, 'perron_captain($1,true)', [a.perron])).reason, 'not_going');
assert.equal((await rpc(LOIC, 'perron_captain($1,true)', [a.perron])).state, 'relay');
assert.equal((await rpc(NADIA, 'perron_captain($1,true)', [a.perron])).reason, 'taken');
const o2 = await one(`SELECT organizer_id, status, reserved, starts_at FROM public.outings WHERE id = $1`, [fx.outing]);
assert.deepEqual([o2.organizer_id, o2.status, o2.reserved, +o2.starts_at], [LOIC, 'open', 1, +o.starts_at]);
await as(null); assert.equal((await shown(a.perron)).people, 2);
await as(LOIC);
await assert.rejects(db.query(`UPDATE public.outings SET organizer_id = $1 WHERE id = $2`, [NADIA, fx.outing]), /OUTING_FIELD_LOCKED/);
passed.push('capitaine empêché : la sortie tient au même endroit, une personne inscrite prend le brassard, personne ne change l\'organisateur autrement');
assert.equal((await rpc(LOIC, 'perron_sorry($1)', [a.perron])).state, 'reopened');
const back = await one(`SELECT status, outing_id, captain_id FROM public.perrons WHERE id = $1`, [a.perron]);
assert.deepEqual(back, { status: 'open', outing_id: null, captain_id: null });
assert.equal((await one(`SELECT status FROM public.outings WHERE id = $1`, [fx.outing])).status, 'cancelled');
assert.equal((await rpc(LOIC, 'perron_detail($1)', [a.slug])).inside, false);
passed.push('capitaine empêché et une seule personne restante : la sortie s\'annule, l\'idée reste visible');

// 6. Retrait à deux, report, fermeture.
const p1 = await yes(LOIC, 'velo', M, null, null, 6, false, 'velo'); await yes(RANIA, 'velo', M, null, null, 6, false, 'velo');
const vd = (await db.query(`SELECT day::text AS d FROM public.perron_days WHERE perron_id = $1 ORDER BY day`, [p1.perron])).rows[0].d;
await rpc(LOIC, 'perron_vote_captain($1,NULL,false)', [p1.perron]);
await rpc(LOIC, 'perron_choose_days($1,$2)', [p1.perron, [vd]]);
await rpc(RANIA, 'perron_choose_days($1,$2)', [p1.perron, [vd]]);
assert.equal((await one(`SELECT offered_id FROM public.perrons WHERE id = $1`, [p1.perron])).offered_id, RANIA);
assert.equal((await bell(RANIA, 'perron_captain_offer'))[0].title, 'Le sort est tombé sur vous');
await rpc(RANIA, 'perron_captain($1,true)', [p1.perron]);
passed.push('à deux : pas de vote, « Plutôt pas moi » respecté, l\'appli propose le brassard dès que les jours sont choisis');
assert.equal((await rpc(RANIA, 'perron_leave($1)', [p1.perron])).left, 1);
const st = await one(`SELECT status, captain_id FROM public.perrons WHERE id = $1`, [p1.perron]);
assert.deepEqual(st, { status: 'waiting', captain_id: null });
assert.equal((await bell(LOIC, 'perron_alone')).length, 1);
await as(null);
assert.equal((await db.query(`SELECT * FROM public.public_perrons WHERE id = $1`, [p1.perron])).rows.length, 1);
await rpc(null, `perrons_tick(now() + interval '8 days')`);
assert.equal((await db.query(`SELECT * FROM public.public_perrons WHERE id = $1`, [p1.perron])).rows.length, 0);
passed.push('retrait à deux : l\'autre est prévenu, le brassard se libère, l\'annonce tient sept jours');
assert.equal((await yes(INES, 'velo', M, null, null, 6, false, 'velo')).state, 'opened');
assert.equal((await rpc(KARIM, 'perron_postpone($1)', [p1.perron])).reason, 'not_found');
assert.equal((await rpc(INES, 'perron_postpone($1)', [p1.perron])).ok, true);
assert.equal((await one(`SELECT month::text AS m FROM public.perrons WHERE id = $1`, [p1.perron])).m, M3);
assert.ok((await db.query(`SELECT day::text AS d FROM public.perron_days WHERE perron_id = $1`, [p1.perron])).rows.every((x) => x.d.startsWith(M3.slice(0, 7))));
await rpc(LOIC, 'perron_postpone($1)', [p1.perron]);
assert.equal((await rpc(INES, 'perron_postpone($1)', [p1.perron])).reason, 'twice');
const end = (await one(`SELECT public.perron_closes_on(month)::text AS d FROM public.perrons WHERE id = $1`, [p1.perron])).d;
const at = (n) => `('${end}'::date + ${n} + time '10:00') AT TIME ZONE 'Europe/Paris'`;
await db.exec(`DELETE FROM public.notifications`);
await rpc(null, `perrons_tick(${at(-7)})`); await rpc(null, `perrons_tick(${at(-7)})`);
assert.equal((await bell(INES, 'perron_closing')).length, 1);
await rpc(null, `perrons_tick(${at(-1)})`); await rpc(null, `perrons_tick(${at(-1)})`);
assert.deepEqual((await bell(INES, 'perron_closing')).map((x) => x.title)[1], 'Le perron se ferme demain soir');
assert.equal((await bell(INES, 'perron_closing')).length, 2);
await rpc(null, `perrons_tick(${at(0)})`);
assert.equal((await one(`SELECT status FROM public.perrons WHERE id = $1`, [p1.perron])).status, 'open');
await rpc(null, `perrons_tick(${at(1)})`);
assert.equal((await one(`SELECT status FROM public.perrons WHERE id = $1`, [p1.perron])).status, 'closed');
passed.push('report deux fois au plus, deux préavis (sept jours, la veille), fermeture le lendemain du dernier jour');

// 6 bis. Silences.
await db.exec(`DELETE FROM public.perrons; DELETE FROM public.notifications`);
const q = await yes(INES, 'yoga', M, null, null, 6, false, 'velo'); await yes(LOIC, 'yoga', M, null, null, 6, false, 'velo');
const who = async () => one(`SELECT captain_id AS c, offered_id AS o FROM public.perrons WHERE id = $1`, [q.perron]);
await rpc(null, `perrons_tick(now() + interval '23 hours')`); assert.equal((await who()).o, null);
await rpc(null, `perrons_tick(now() + interval '25 hours')`); const first = (await who()).o; assert.ok(first);
const other = first === INES ? LOIC : INES;
assert.equal((await rpc(other, 'perron_captain($1,true)', [q.perron])).reason, 'vote');
await rpc(null, `perrons_tick(now() + interval '50 hours')`);
assert.deepEqual(await who(), { c: null, o: null });
assert.equal((await bell(INES, 'perron_no_captain')).length, 1);
assert.equal((await rpc(other, 'perron_detail($1)', [q.slug])).captain_vote, 'open_to_all');
await rpc(null, `perrons_tick(now() + interval '51 hours')`); assert.equal((await bell(INES, 'perron_no_captain')).length, 1);
assert.equal((await rpc(other, 'perron_captain($1,true)', [q.perron])).ok, true); assert.equal((await who()).c, other);
await rpc(null, `perrons_tick(now() + interval '49 hours')`); assert.deepEqual(await who(), { c: null, o: null });
passed.push('silence : vote clos à 24 h, brassard libre après 24 h sans réponse ou deux jours sans date, un seul rappel');
await rpc(INES, 'perron_captain($1,true)', [q.perron]);
await rpc(INES, 'perron_captain($1,false)', [q.perron]); assert.equal((await who()).o, LOIC);
await rpc(LOIC, 'perron_captain($1,false)', [q.perron]);
assert.equal((await rpc(LOIC, 'perron_detail($1)', [q.slug])).captain_vote, 'open_to_all');
passed.push('tout le monde passe son tour : le brassard est à qui le prend');

// 7. Destination, activité libre, annonce lancée par un membre.
await db.exec(`DELETE FROM public.perrons`);
const s1 = await yes(INES, 'autre', M, 'Une journée de ski', 'Val Thorens', 6, true, 'velo');
await as(null);
assert.match((await one(`SELECT title FROM public.public_perrons WHERE id = $1`, [s1.perron])).title, /^Une journée de ski à Val Thorens en /);
assert.equal((await yes(LOIN, 'autre', M, 'une journée  de ski', 'val thorens', 6, false, 'velo')).state, 'exists');
const rs = await rpc(LOIN, 'perron_request($1)', [s1.perron]);
assert.equal((await rpc(INES, 'perron_answer($1,true)', [rs.request])).state, 'accepted');
assert.equal((await one(`SELECT status FROM public.perrons WHERE id = $1`, [s1.perron])).status, 'open');
passed.push('destination ouverte à toute la France, activité libre reconnue malgré la casse');
const c2 = await yes(NADIA, 'belote', M, null, null, 2, true, 'jeux');
const r2 = await rpc(LOIC, 'perron_request($1)', [c2.perron]);
await rpc(NADIA, 'perron_answer($1,true)', [r2.request]);
assert.equal((await rpc(KARIM, 'perron_request($1)', [c2.perron])).reason, 'full');
assert.equal((await rpc(LOIC, 'perron_say_how($1,2)', [c2.perron])).reason, 'full');
passed.push('complet : ni demande ni place de plus');
await rpc(KARIM, 'perron_say_yes($1,$2,$3)', ['jardin', 'jardinage', M]).then(async (k) => {
  assert.equal((await rpc(KARIM, 'perron_say_how($1,2)', [k.perron])).ok, true);
  assert.equal((await rpc(RANIA, 'perron_say_yes($1,$2,$3)', ['jardin', 'jardinage', M])).state, 'opened');
});
passed.push('une envie annoncée « à deux » s\'ouvre comme les autres');
const lab = async (s, l) => (await one(`SELECT public.perron_place($1,$2) AS r`, [s, l])).r;
assert.deepEqual([await lab('near', 'Annecy'), await lab('near', 'Le Mans'), await lab('destination', 'Le Havre'), await lab('destination', 'Les Sables-d\'Olonne'), await lab('near', 'Écully')],
  ["près d'Annecy", 'près du Mans', 'au Havre', "aux Sables-d'Olonne", "près d'Écully"]);
passed.push('« près d\'Annecy », « près du Mans », « au Havre »');

// 8. Compte supprimé, droits.
await db.query(`DELETE FROM public.profiles WHERE id = $1`, [LOIN]);
await rpc(null, 'perrons_tick()');
assert.equal((await one(`SELECT status FROM public.perrons WHERE id = $1`, [s1.perron])).status, 'waiting');
passed.push('compte supprimé : le perron redevient une envie');
const priv = async (role, f) => (await one(`SELECT has_function_privilege($1, $2, 'EXECUTE') AS r`, [role, f])).r;
for (const f of ['public.perrons_tick(timestamptz)', 'public.perron_accept(uuid,timestamptz)', 'public.perron_elect(uuid,timestamptz)', 'public.perron_try_elect(uuid)', 'public.perron_open(uuid,timestamptz)', 'public.perron_notify(uuid,text,text,text,uuid,uuid)', 'public.perron_blocked(uuid,uuid)', 'public.perron_relay(uuid,uuid)', 'public.perron_free_seats()'])
  for (const r of ['anon', 'authenticated']) assert.equal(await priv(r, f), false, `${r} ${f}`);
assert.equal(await priv('anon', 'public.perron_say_yes(text,text,date,text,text,integer,boolean)'), false);
assert.equal(await priv('authenticated', 'public.perron_detail(text)'), true);
await as(INES);
await db.exec('SET ROLE authenticated');
for (const t of ['perrons', 'perron_members', 'perron_requests', 'perron_request_votes', 'perron_days', 'perron_day_votes', 'perron_captain_votes']) {
  assert.equal((await db.query(`SELECT * FROM public.${t}`)).rows.length, 0, t);
  await assert.rejects(db.exec(`DELETE FROM public.${t}`), /permission denied/);
}
assert.ok((await db.query('SELECT * FROM public.public_perrons')).rows.length > 0);
assert.ok((await db.query('SELECT * FROM public.my_perrons()')).rows.length > 0);
await db.exec('RESET ROLE; SET ROLE anon');
await assert.rejects(db.query('SELECT * FROM public.perron_members'), /permission denied/);
await db.query('SELECT * FROM public.public_perrons');
await db.exec('RESET ROLE');
passed.push('droits : aucune table lisible ni modifiable en direct, fonctions internes fermées');
const contract = JSON.parse(read('scripts/db/production-contracts.json')).contracts.find((c) => c.migration === '0286_per1_perron.sql');
for (const check of contract.checks) assert.equal((await one(check.sql)).ok, true, check.name);
passed.push('contrat de production vrai après la migration');
for (const p of passed) console.log('ok ', p);
console.log(`${passed.length} contrôles PER1 passés`);
