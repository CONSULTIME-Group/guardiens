// Test SQL du lot BLK1 (30/12/2026) : le blocage tient en base, partout.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
const db = new PGlite();
const root = new URL('../', import.meta.url);
const read = (f) => readFileSync(new URL(f, root), 'utf8');
const passed = [];
// Même socle que le lot PER2, tables de garde et d'entraide en plus.
const per2 = read('scripts/test-per2-sorties.mjs');
await db.exec(per2.slice(per2.indexOf('await db.exec(`') + 15, per2.indexOf('`);\nfor (const f of')));
await db.exec(`
  ALTER TABLE public.blocked_users ADD COLUMN created_at timestamptz NOT NULL DEFAULT now();
  CREATE TYPE public.sit_status AS ENUM ('draft','published','confirmed','in_progress','completed','cancelled','archived','expired');
  CREATE TYPE public.small_mission_status AS ENUM ('open','in_progress','completed','cancelled');
  CREATE TABLE public.sits(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, title text, status public.sit_status DEFAULT 'published', start_date date, end_date date, moderation_hidden_at timestamptz);
  CREATE TABLE public.applications(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), sit_id uuid, sitter_id uuid, status text DEFAULT 'pending', message text);
  CREATE TABLE public.small_missions(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, title text, status public.small_mission_status DEFAULT 'open', moderation_hidden_at timestamptz, hidden_at timestamptz);
  CREATE TABLE public.small_mission_responses(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), mission_id uuid, responder_id uuid, status text DEFAULT 'pending');
  CREATE TABLE public.conversations(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), owner_id uuid, sitter_id uuid);
  CREATE TABLE public.messages(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), conversation_id uuid, sender_id uuid, content text, is_system boolean DEFAULT false);
  CREATE TABLE public.sit_invitations(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), sit_id uuid, owner_id uuid, sitter_id uuid);
  CREATE FUNCTION public.has_accepted_application(p_sit_id uuid, p_user_id uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER AS $$
    SELECT EXISTS (SELECT 1 FROM public.applications WHERE sit_id = p_sit_id AND sitter_id = p_user_id AND status = 'accepted') $$;
  CREATE FUNCTION public.can_view_restricted_profile(_subject uuid) RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT false $$;
  CREATE FUNCTION public.profile_visible_to_viewer(_subject uuid, _visibility text) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER AS $$ SELECT true $$;
  CREATE FUNCTION public.filter_blocked_partners(p_other_ids uuid[]) RETURNS SETOF uuid LANGUAGE sql STABLE SECURITY DEFINER AS $$ SELECT NULL::uuid WHERE false $$;
  CREATE VIEW public.public_open_sits AS SELECT s.id, s.user_id, s.title FROM public.sits s WHERE s.status = 'published'::public.sit_status AND s.moderation_hidden_at IS NULL;
  CREATE VIEW public.public_small_missions AS SELECT id, user_id, title FROM public.small_missions WHERE status = 'open'::public.small_mission_status AND moderation_hidden_at IS NULL AND hidden_at IS NULL;
  CREATE VIEW public.public_profiles AS SELECT p.id, p.first_name FROM public.profiles p WHERE public.profile_visible_to_viewer(p.id, NULL);
  GRANT SELECT ON public.public_open_sits, public.public_small_missions, public.public_profiles TO anon, authenticated;
  ALTER TABLE public.sits ENABLE ROW LEVEL SECURITY; ALTER TABLE public.small_missions ENABLE ROW LEVEL SECURITY;
  GRANT SELECT ON public.sits, public.small_missions TO authenticated;
  CREATE POLICY "Authenticated can view relevant sits" ON public.sits FOR SELECT TO authenticated USING (true);
  CREATE POLICY "Authenticated can read open or own missions" ON public.small_missions FOR SELECT TO authenticated USING (true);
`);
for (const f of ['0145_sort1_sorties', '0146_sort2_modification_sortie', '0147_sort3_emails_sorties', '0148_sort4_alertes_sorties', '0149_sort5_admin_sorties',
  '0153_sort8_alerte_tous_les_membres', '0158_eml1_email_sortie_personne', '0214_cle5a_activite_sorties']) await db.exec(read(`drizzle/migrations/${f}.sql`));
const ann8 = read('drizzle/migrations/0243_ann8_memoire_des_gestes.sql');
await db.exec(ann8.slice(ann8.indexOf('CREATE OR REPLACE FUNCTION public.admin_gesture_return_at'), ann8.indexOf('CREATE TABLE IF NOT EXISTS public.admin_listing_gestures')));
await db.exec(read('drizzle/migrations/0245_sort15_sorties.sql'));
await db.exec(read('drizzle/migrations/0286_per1_perron.sql'));
const mig = read('drizzle/migrations/0293_blk1_blocage.sql');
assert.equal(mig, read('scripts/db/a-appliquer/blk1.sql'), 'les deux copies de la migration diffèrent');
await db.exec(mig); await db.exec(mig);
passed.push('migration rejouable, deux copies identiques');

const one = async (sql, p = []) => (await db.query(sql, p)).rows[0];
const as = (u) => db.exec(`SELECT set_config('fixture.uid', '${u ?? ''}', false)`);
const rpc = async (u, call, p = []) => { await as(u); return (await one(`SELECT public.${call} AS r`, p)).r; };
const U = (n) => `00000000-0000-0000-0000-0000000000${String(n).padStart(2, '0')}`;
const [INES, LOIC, NADIA, RANIA, ADMIN] = [1, 2, 3, 4, 5].map(U);
for (const [id, n] of [[INES, 'Ines'], [LOIC, 'Loic'], [NADIA, 'Nadia'], [RANIA, 'Rania'], [ADMIN, 'Admin']]) {
  await db.query(`INSERT INTO public.profiles(id, first_name, email, city, postal_code, latitude, longitude) VALUES ($1,$2,$3,'Lyon','69005',45.76,4.84)`, [id, n, `${n}@x.fr`]);
  await db.query(`INSERT INTO auth.users VALUES ($1,$2)`, [id, `${n}@x.fr`]);
}
await db.query(`INSERT INTO public.user_roles VALUES ($1,'admin')`, [ADMIN]);
await db.exec(`UPDATE public.feature_flags SET enabled = true WHERE key = 'perrons'`);
const id = async (sql, p) => (await one(`${sql} RETURNING id`, p)).id;
const no = (p) => assert.rejects(p, /MEMBER_UNAVAILABLE/);
const say = (u, c, sys = false) => as(u).then(() => db.query(`INSERT INTO public.messages(conversation_id, sender_id, content, is_system) VALUES ($1,$2,'Bonjour',$3)`, [c, u, sys]));
const seen = async (u, sql) => { await as(u); await db.exec('SET ROLE authenticated'); const r = (await db.query(sql)).rows.length; await db.exec('RESET ROLE'); return r; };
const outing = async (u, title) => { await as(u); return id(`INSERT INTO public.outings(organizer_id, slug, title, category, activity, starts_at, place_kind, place_label, city, postal_code, latitude, longitude, place_exact, capacity)
  VALUES ($1,'',$2,'jeux','belote', now() + interval '9 days','public','Café','Lyon','69005',45.75,4.85,true,6)`, [u, title]); };

const conv = await id(`INSERT INTO public.conversations(owner_id, sitter_id) VALUES ($1,$2)`, [INES, LOIC]);
const convTeam = await id(`INSERT INTO public.conversations(owner_id, sitter_id) VALUES ($1,$2)`, [ADMIN, INES]);
const sit = await id(`INSERT INTO public.sits(user_id, title, start_date, end_date) VALUES ($1,'Chez Ines', current_date + 20, current_date + 30)`, [INES]);
const mission = await id(`INSERT INTO public.small_missions(user_id, title) VALUES ($1,'Arroser')`, [INES]);
await say(LOIC, conv);

// Sorties communes : une d'Ines avec Loic, une de Nadia avec les deux.
const oInes = await outing(INES, 'Belote chez Ines'); const oNadia = await outing(NADIA, 'Belote de Nadia');
assert.ok((await rpc(LOIC, 'outing_join($1)', [oInes])).ok); assert.ok((await rpc(LOIC, 'outing_join($1)', [oNadia])).ok); assert.ok((await rpc(INES, 'outing_join($1)', [oNadia])).ok);
// Un groupe à trois.
const M = (await one(`SELECT (date_trunc('month', (now() AT TIME ZONE 'Europe/Paris')) + interval '2 months')::date::text AS m`)).m;
const yes = (u) => rpc(u, 'perron_say_yes($1,$2,$3)', ['balades', 'randonnee', M]);
const g = await yes(INES); await yes(LOIC); await yes(NADIA);
await db.query(`INSERT INTO public.perron_members(perron_id, user_id) VALUES ($1,$2) ON CONFLICT DO NOTHING`, [g.perron, NADIA]);
let sh = await rpc(INES, 'shared_with_member($1)', [LOIC]);
assert.deepEqual([sh.sit, sh.groups.length, sh.outings.map((o) => o.mine).sort()], [null, 1, [false, true]]);
assert.equal((await rpc(INES, 'shared_with_member($1)', [RANIA])).outings.length, 0);
passed.push('avant de bloquer : le groupe et les deux sorties en commun sont listés');

// 1. Bloquer en gardant sa place, puis débloquer.
assert.equal((await rpc(INES, 'block_member($1,false)', [LOIC])).ok, true);
assert.equal((await rpc(INES, 'shared_with_member($1)', [LOIC])).outings.length, 2);
await as(INES); assert.equal((await db.query('SELECT * FROM public.my_blocked_members()')).rows[0].first_name, 'Loic');
await db.exec('DELETE FROM public.blocked_users');
// 2. Bloquer en évitant la personne.
const b = await rpc(INES, 'block_member($1)', [LOIC]); assert.deepEqual([b.ok, b.already], [true, false]);
assert.equal((await rpc(INES, 'block_member($1)', [LOIC])).already, true);
sh = await rpc(INES, 'shared_with_member($1)', [LOIC]); assert.deepEqual([sh.groups.length, sh.outings.length], [0, 0]);
assert.equal((await one(`SELECT status FROM public.outing_attendees WHERE outing_id=$1 AND user_id=$2`, [oInes, LOIC])).status, 'removed');
assert.equal((await one(`SELECT status FROM public.outing_attendees WHERE outing_id=$1 AND user_id=$2`, [oNadia, INES])).status, 'left');
assert.equal((await one(`SELECT status FROM public.perron_members WHERE perron_id=$1 AND user_id=$2`, [g.perron, INES])).status, 'left');
assert.equal((await one(`SELECT status FROM public.perron_members WHERE perron_id=$1 AND user_id=$2`, [g.perron, LOIC])).status, 'in');
assert.equal((await rpc(INES, 'block_member($1)', [INES])).ok, false); assert.equal((await rpc(null, 'block_member($1)', [LOIC])).reason, 'auth');
passed.push('bloquer : je quitte le groupe et la sortie de Nadia, Loic perd sa place dans la mienne');

// 3. Écrire, candidater, répondre, proposer.
await no(say(LOIC, conv)); await no(say(INES, conv)); await say(LOIC, conv, true); await say(ADMIN, convTeam);
await as(LOIC);
await no(db.query(`INSERT INTO public.conversations(owner_id, sitter_id) VALUES ($1,$2)`, [LOIC, INES]));
await as(LOIC);
await no(db.query(`INSERT INTO public.applications(sit_id, sitter_id) VALUES ($1,$2)`, [sit, LOIC]));
await no(db.query(`INSERT INTO public.small_mission_responses(mission_id, responder_id) VALUES ($1,$2)`, [mission, LOIC]));
await no(db.query(`INSERT INTO public.sit_invitations(sit_id, owner_id, sitter_id) VALUES ($1,$2,$3)`, [sit, INES, LOIC]));
await as(RANIA);
await db.query(`INSERT INTO public.applications(sit_id, sitter_id) VALUES ($1,$2)`, [sit, RANIA]);
await db.query(`INSERT INTO public.small_mission_responses(mission_id, responder_id) VALUES ($1,$2)`, [mission, RANIA]);
passed.push('messages, conversations, candidatures, entraide et propositions refusés ; système, équipe et autres membres passent');

// 4. Sorties.
assert.equal((await rpc(INES, 'outing_join($1)', [oNadia])).reason, 'blocked_there');
const oRania = await outing(RANIA, 'Belote de Rania'); assert.ok((await rpc(INES, 'outing_join($1)', [oRania])).ok);
assert.equal((await rpc(LOIC, 'outing_join($1)', [oRania])).reason, 'not_found'); assert.ok((await rpc(NADIA, 'outing_join($1)', [oRania])).ok);
await db.exec('DELETE FROM public.outing_alert_log');
const oLoic = await outing(LOIC, 'Belote de Loic'); await db.exec('DELETE FROM public.outing_alert_log');
const told = (await db.query(`SELECT user_id FROM public.outing_alert_recipients($1)`, [oLoic])).rows.map((r) => r.user_id);
assert.ok(told.includes(RANIA) && !told.includes(INES));
passed.push('sorties : ni inscription croisée ni alerte, réponse neutre pour la personne bloquée');

// 5. Ne plus se voir, dans les deux sens.
const views = [`SELECT 1 FROM public.public_open_sits WHERE user_id='${INES}'`, `SELECT 1 FROM public.sits WHERE user_id='${INES}'`, `SELECT 1 FROM public.public_small_missions WHERE user_id='${INES}'`,
  `SELECT 1 FROM public.small_missions WHERE user_id='${INES}'`, `SELECT 1 FROM public.public_outings WHERE organizer_id='${INES}'`, `SELECT 1 FROM public.public_profiles WHERE id='${INES}'`];
for (const q of views) { assert.equal(await seen(LOIC, q), 0, q); assert.equal(await seen(RANIA, q), 1, q); assert.equal(await seen(INES, q), 1, q); }
assert.equal(await seen(INES, `SELECT 1 FROM public.public_profiles WHERE id='${LOIC}'`), 0); assert.equal(await seen(INES, `SELECT 1 FROM public.public_outings WHERE organizer_id='${LOIC}'`), 0);
await as(null); await db.exec('SET ROLE anon');
for (const v of ['public_open_sits', 'public_small_missions', 'public_outings', 'public_profiles']) assert.ok((await db.query(`SELECT 1 FROM public.${v}`)).rows.length > 0, v);
await db.exec('RESET ROLE');
await db.query(`INSERT INTO public.blocked_users(blocker_id, blocked_id) VALUES ($1,$2)`, [RANIA, ADMIN]);
assert.equal(await seen(ADMIN, `SELECT 1 FROM public.public_profiles WHERE id='${RANIA}'`), 1);
passed.push("listes, annonces, besoins, sorties et fiches masqués dans les deux sens ; visiteurs et équipe voient tout");

// 6. Garde acceptée : joignables jusqu'à la fin.
// Le jour de Paris, comme la règle en base : entre minuit et 1 h (2 h l'été), la date UTC est encore celle de la veille.
const TODAY = `(now() AT TIME ZONE 'Europe/Paris')::date`;
await db.query(`INSERT INTO public.blocked_users(blocker_id, blocked_id) VALUES ($1,$2)`, [RANIA, INES]);
await as(INES);
await no(db.query(`INSERT INTO public.conversations(owner_id, sitter_id) VALUES ($1,$2)`, [INES, RANIA]));
assert.equal(await seen(RANIA, `SELECT 1 FROM public.sits WHERE id='${sit}'`), 1, 'ma candidature garde son annonce');
await db.query(`UPDATE public.applications SET status='accepted' WHERE sitter_id=$1`, [RANIA]);
await as(INES);
const c2 = await id(`INSERT INTO public.conversations(owner_id, sitter_id) VALUES ($1,$2)`, [INES, RANIA]);
await say(RANIA, c2); await say(INES, c2);
assert.equal((await rpc(INES, 'shared_with_member($1)', [RANIA])).sit.id, sit);
await as(INES); assert.equal((await db.query(`SELECT * FROM public.filter_blocked_partners(ARRAY[$1,$2]::uuid[])`, [LOIC, RANIA])).rows.length, 1);
await db.query(`UPDATE public.sits SET status='in_progress', start_date=current_date-9, end_date=${TODAY} WHERE id=$1`, [sit]); await say(RANIA, c2);
await db.query(`UPDATE public.sits SET end_date=${TODAY}-1 WHERE id=$1`, [sit]); await no(say(RANIA, c2));
passed.push("garde acceptée : les messages passent jusqu'au dernier jour, puis s'arrêtent");

// 7. Débloquer rend tout.
await db.exec('DELETE FROM public.blocked_users'); await say(LOIC, conv); assert.equal(await seen(LOIC, views[0].replace('open_sits', 'profiles').replace('user_id', 'id')), 1);
passed.push('débloquer rend les messages et les fiches');

// 8. Droits.
const priv = async (role, f) => (await one(`SELECT has_function_privilege($1, $2, 'EXECUTE') AS r`, [role, f])).r;
for (const f of ['members_blocked(uuid,uuid)', 'members_live_sit(uuid,uuid)', 'members_apart(uuid,uuid)', 'outing_alert_recipients(uuid,timestamptz)']) for (const r of ['anon', 'authenticated']) assert.equal(await priv(r, `public.${f}`), false, f);
for (const f of ['block_member(uuid,boolean)', 'shared_with_member(uuid)', 'my_blocked_members()', 'outing_join(uuid,text)']) { assert.equal(await priv('anon', `public.${f}`), false, f); assert.equal(await priv('authenticated', `public.${f}`), true, f); }
const contract = JSON.parse(read('scripts/db/production-contracts.json')).contracts.find((c) => c.migration === '0293_blk1_blocage.sql');
for (const check of contract.checks) assert.equal((await one(check.sql)).ok, true, check.name);
passed.push('droits fermés, contrat de production vrai');
for (const x of passed) console.log('ok ', x);
console.log(`${passed.length} contrôles BLK1 passés`);
