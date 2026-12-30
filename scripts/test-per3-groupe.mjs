// Test SQL du lot PER3 (30/12/2026) : l'écran du groupe.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
const db = new PGlite();
const root = new URL('../', import.meta.url);
const read = (f) => readFileSync(new URL(f, root), 'utf8');
const passed = [];
// Socle : celui du lot BLK1 (sorties, groupes, blocage).
const blk1 = read('scripts/test-blk1-blocage.mjs');
const per2 = read('scripts/test-per2-sorties.mjs');
await db.exec(per2.slice(per2.indexOf('await db.exec(`') + 15, per2.indexOf('`);\nfor (const f of')));
const second = blk1.indexOf('await db.exec(`\n');
await db.exec(blk1.slice(second + 15, blk1.indexOf('`);\nfor (const f of')));
for (const f of ['0145_sort1_sorties', '0146_sort2_modification_sortie', '0147_sort3_emails_sorties', '0148_sort4_alertes_sorties', '0149_sort5_admin_sorties',
  '0153_sort8_alerte_tous_les_membres', '0158_eml1_email_sortie_personne', '0214_cle5a_activite_sorties']) await db.exec(read(`drizzle/migrations/${f}.sql`));
const ann8 = read('drizzle/migrations/0243_ann8_memoire_des_gestes.sql');
await db.exec(ann8.slice(ann8.indexOf('CREATE OR REPLACE FUNCTION public.admin_gesture_return_at'), ann8.indexOf('CREATE TABLE IF NOT EXISTS public.admin_listing_gestures')));
await db.exec(read('drizzle/migrations/0245_sort15_sorties.sql'));
await db.exec(read('drizzle/migrations/0286_per1_perron.sql'));
await db.exec(read('drizzle/migrations/0293_blk1_blocage.sql'));
await db.exec(`
  ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS read_at timestamptz;
  ALTER TABLE public.reports ADD COLUMN reason text, ADD COLUMN details text, ADD COLUMN admin_notes text, ADD COLUMN created_at timestamptz DEFAULT now();
  ALTER TABLE public.profiles ADD COLUMN bio text;
  ALTER TABLE public.sits ADD COLUMN specific_expectations text, ADD COLUMN owner_message text, ADD COLUMN daily_routine text, ADD COLUMN city text;
  ALTER TABLE public.small_missions ADD COLUMN description text, ADD COLUMN city text, ADD COLUMN date_needed date;
  ALTER TABLE public.messages ADD COLUMN created_at timestamptz DEFAULT now(), ADD COLUMN moderation_hidden_at timestamptz;
  CREATE TABLE public.mission_questions(id uuid PRIMARY KEY, asker_id uuid, body text, created_at timestamptz, hidden_at timestamptz);
  CREATE TABLE public.reviews(id uuid PRIMARY KEY, reviewer_id uuid, comment text, cancellation_reason text, created_at timestamptz, published boolean);
  CREATE TABLE public.sitter_profiles(user_id uuid PRIMARY KEY, interests text[]);
  CREATE TABLE public.owner_profiles(user_id uuid PRIMARY KEY, interests text[]);
`);
const mig = read('drizzle/migrations/0295_per3_groupe.sql');
assert.equal(mig, read('scripts/db/a-appliquer/per3.sql'), 'les deux copies de la migration diffèrent');
await db.exec(mig); await db.exec(mig);
passed.push('migration rejouable, deux copies identiques');

const one = async (sql, p = []) => (await db.query(sql, p)).rows[0];
const as = (u) => db.exec(`SELECT set_config('fixture.uid', '${u ?? ''}', false)`);
const rpc = async (u, call, p = []) => { await as(u); return (await one(`SELECT public.${call} AS r`, p)).r; };
const U = (n) => `00000000-0000-0000-0000-0000000000${String(n).padStart(2, '0')}`;
const [INES, LOIC, NADIA, RANIA, KARIM, LOIN, ADMIN] = [1, 2, 3, 4, 5, 6, 7].map(U);
for (const [id, n, la, lo, sitter, owner] of [[INES, 'Ines', 45.76, 4.84, ['Randonnée', 'Voyage'], null], [LOIC, 'Loic', 45.75, 4.85, ['Randonnée', 'Lecture'], null], [NADIA, 'Nadia', 45.77, 4.78, null, ['Randonnée', 'Cuisine']],
  [RANIA, 'Rania', 45.74, 4.83, ['Cuisine'], ['Randonnée']], [KARIM, 'Karim', 45.73, 4.86, ['Voyage'], null], [LOIN, 'Marc', 45.9, 6.12, ['Randonnée'], null], [ADMIN, 'Admin', 45.76, 4.84, null, null]]) {
  await db.query(`INSERT INTO public.profiles(id, first_name, email, city, latitude, longitude) VALUES ($1,$2,$3,'Lyon',$4,$5)`, [id, n, `${n}@x.fr`, la, lo]);
  await db.query(`INSERT INTO auth.users VALUES ($1,$2)`, [id, `${n}@x.fr`]);
  if (sitter) await db.query(`INSERT INTO public.sitter_profiles VALUES ($1,$2)`, [id, sitter]);
  if (owner) await db.query(`INSERT INTO public.owner_profiles VALUES ($1,$2)`, [id, owner]);
}
await db.query(`INSERT INTO public.user_roles VALUES ($1,'admin')`, [ADMIN]);
const idea = (u) => rpc(u, 'perron_idea()');

// 1. Drapeau éteint.
assert.equal((await idea(INES)).state, 'none'); assert.equal((await rpc(INES, 'perron_say($1,$2)', [U(9), 'x'])).reason, 'off');
await db.exec(`UPDATE public.feature_flags SET enabled = true WHERE key = 'perrons'`);
passed.push('drapeau éteint : aucune idée, aucun message');

// 2. L'idée du mois : gardien et propriétaire, par les goûts, à 30 km.
let i = await idea(INES); assert.deepEqual([i.state, i.activity, i.category, i.others, i.perron, i.people], ['ask', 'randonnee', 'balades', 3, null, 0]);
i = await idea(NADIA); assert.deepEqual([i.state, i.activity, i.others], ['ask', 'randonnee', 3]);
assert.equal((await idea(KARIM)).state, 'none'); assert.equal((await idea(LOIN)).state, 'none');
const M = i.month; assert.ok((await one(`SELECT public.perron_closes_on($1::date) >= (now() AT TIME ZONE 'Europe/Paris')::date + 14 AS ok`, [M])).ok);
await rpc(NADIA, 'perron_decline($1,$2)', ['randonnee', M]); assert.equal((await idea(NADIA)).activity, 'cuisine');
await db.exec('DELETE FROM public.perron_declines');
passed.push("l'idée suit les goûts du gardien ou du propriétaire, à 30 km ; « pas ce mois-ci » passe à la suivante");

// 3. Un oui, puis deux : le groupe s'ouvre.
const yes = (u) => rpc(u, 'perron_say_yes($1,$2,$3)', ['balades', 'randonnee', M]);
const g = (await yes(INES)).perron; i = await idea(INES); assert.deepEqual([i.state, i.activity], ['waiting', 'randonnee']);
assert.equal((await yes(LOIC)).state, 'opened');
i = await idea(INES); assert.deepEqual([i.state, i.needs_me, i.people.map((p) => p.first_name)], ['room', true, ['Loic']]);
i = await idea(RANIA); assert.deepEqual([i.state, i.activity, i.perron, i.people], ['ask', 'randonnee', g, 2]);
const slug = (await one('SELECT slug AS s FROM public.perrons WHERE id=$1', [g])).s;
for (const u of [NADIA, RANIA]) { const q = (await rpc(u, 'perron_request($1)', [g])).request; assert.equal((await rpc(INES, 'perron_answer($1,true)', [q])).state, 'accepted'); }
const room = (u) => rpc(u, 'perron_room($1)', [slug]);
let r = await room(INES); assert.deepEqual([r.inside, r.people.length, r.captain_vote, r.best_days, r.outing], [true, 4, 'voting', [], null]); assert.ok(r.vote_ends_at);
assert.equal((await room(KARIM)).inside, false); assert.equal((await room(KARIM)).best_days, undefined);
passed.push("deux oui ouvrent le groupe ; l'accueil invite à entrer, les autres rejoignent");

// 4. Conversation.
const say = (u, t) => rpc(u, 'perron_say($1,$2)', [g, t]); const thread = (u) => rpc(u, 'perron_thread($1)', [g]);
const bells = async (u) => (await one(`SELECT count(*)::int AS n FROM public.notifications WHERE user_id=$1 AND type='perron_message' AND read_at IS NULL`, [u])).n;
const hello = await say(LOIC, '  Bonjour !  '); assert.ok(hello.ok); await say(LOIC, 'Un café après ?');
assert.equal(await bells(INES), 1); assert.equal(await bells(LOIC), 0); await rpc(INES, 'perron_seen($1)', [slug]); assert.equal(await bells(INES), 0);
let t = await thread(INES); assert.deepEqual(t.messages.filter((m) => m.kind === 'text').map((m) => m.body), ['Bonjour !', 'Un café après ?']); assert.equal(t.messages.filter((m) => m.kind === 'joined').length, 4);
assert.equal((await thread(KARIM)).ok, false); assert.equal((await say(KARIM, 'x')).reason, 'not_found'); assert.equal((await say(INES, '   ')).reason, 'length'); assert.equal((await say(INES, 'a'.repeat(1001))).reason, 'length');
await db.query(`UPDATE public.perron_members SET joined_at = now() + interval '1 minute' WHERE user_id=$1`, [RANIA]); assert.equal((await thread(RANIA)).messages.length, 0);
await db.query(`UPDATE public.perron_members SET joined_at = now() - interval '1 day' WHERE user_id=$1`, [RANIA]);
passed.push('conversation : réservée au groupe, lue depuis son arrivée, une alerte à la fois');

// 5. Le jour va au plus grand nombre, le capitaine est libre ce jour-là.
const day = (n) => one(`SELECT ($1::date + $2::int)::text AS d`, [M, n]).then((x) => x.d);
const [D1, D2, D3] = [await day(20), await day(21), await day(22)];
const days = (u, d) => rpc(u, 'perron_choose_days($1,$2)', [g, d]);
const many = []; for (let n = 14; n < 26; n += 1) many.push(await day(n));
assert.equal((await days(INES, many)).ok, true, 'douze jours se choisissent');
await days(INES, [D1, D2]); await days(LOIC, [D2]); await days(NADIA, [D2, D1]); await days(RANIA, [D3]);
r = await room(INES); assert.deepEqual([r.best_days, r.answered.length], [[D2], 4]);
// Rania recueille trois voix mais n'est pas libre le jour choisi : le brassard va à quelqu'un d'autre.
for (const [u, c] of [[INES, RANIA], [LOIC, RANIA], [NADIA, RANIA], [RANIA, INES]]) await rpc(u, 'perron_vote_captain($1,$2)', [g, c]);
assert.equal((await one('SELECT offered_id AS o FROM public.perrons WHERE id=$1', [g])).o, INES);
await rpc(INES, 'perron_captain($1,true)', [g]);
const fix = (u, d) => rpc(u, 'perron_fix($1,$2,$3,$4)', [g, d, '10:00', 'Mairie de Limonest']);
assert.equal((await fix(INES, D1)).reason, 'best_day');
await days(LOIC, [D1, D2]); r = await room(INES); assert.deepEqual(r.best_days, [D1, D2]);
passed.push("le jour va au plus grand nombre ; le brassard va à quelqu'un de libre ce jour-là ; à égalité, le capitaine tranche");

// 6. Signaler.
const rep = async (u, target, type = 'perron_message') => { await as(u); return db.query(`INSERT INTO public.reports(reporter_id, target_type, target_id, reason) VALUES ($1,$2,$3,'harassment')`, [u, type, target]); };
await assert.rejects(rep(KARIM, hello.id), /REPORT_TARGET_UNKNOWN/); await assert.rejects(rep(LOIC, hello.id), /REPORT_TARGET_UNKNOWN/);
await rep(INES, hello.id); assert.equal((await thread(NADIA)).messages.find((m) => m.id === hello.id).hidden, false);
const open = await rpc(ADMIN, 'admin_open_reports()'); assert.deepEqual([open[0].type, open[0].content, open[0].owner, open[0].reporter, open[0].hidden], ['perron_message', 'Bonjour !', 'Loic', 'Ines', false]);
await rep(NADIA, hello.id); t = (await thread(RANIA)).messages.find((m) => m.id === hello.id); assert.deepEqual([t.hidden, t.body], [true, '']);
await rep(KARIM, INES, 'profile');
await assert.rejects(rpc(INES, 'admin_open_reports()'), /ADMIN_ONLY/);
passed.push("signaler un message : depuis le groupe, lu par l'équipe, masqué au deuxième signalement");

// 7. Bloquer dans le groupe.
await rpc(NADIA, 'block_member($1,false)', [LOIC]); await db.exec(`UPDATE public.notifications SET read_at = now()`);
await say(LOIC, 'Nadia ne lit plus ceci'); assert.equal(await bells(NADIA), 0); assert.equal(await bells(INES), 1);
assert.equal((await thread(NADIA)).messages.some((m) => m.user_id === LOIC && m.kind === 'text'), false); assert.equal((await thread(INES)).messages.some((m) => m.body === 'Nadia ne lit plus ceci'), true);
assert.deepEqual((await room(NADIA)).blocked, [LOIC]); assert.deepEqual((await room(LOIC)).blocked, []);
passed.push("bloquer en restant : ses messages et ses alertes s'arrêtent, sa présence reste visible");

// 8. Date fixée, puis fermeture et effacement.
assert.equal((await fix(INES, D2)).ok, true);
r = await room(LOIC); assert.deepEqual([r.status, r.outing.place, r.outing.going, r.outing.past], ['dated', 'Mairie de Limonest', true, false]); assert.equal((await room(RANIA)).outing.going, false);
assert.deepEqual((await thread(INES)).messages.filter((m) => ['captain', 'dated'].includes(m.kind)).map((m) => m.kind), ['captain', 'dated']);
i = await idea(LOIC); assert.deepEqual([i.state, i.status, i.meeting], ['room', 'dated', 'Mairie de Limonest']);
await db.query(`UPDATE public.perrons SET status='closed', closed_at = now() - interval '29 days' WHERE id=$1`, [g]); assert.equal((await say(INES, 'x')).reason, 'closed'); assert.ok((await thread(INES)).messages.length > 0);
assert.equal((await one('SELECT public.perrons_purge() AS n')).n, 0); await db.query(`UPDATE public.perrons SET closed_at = now() - interval '31 days' WHERE id=$1`, [g]);
assert.ok((await one('SELECT public.perrons_purge() AS n')).n > 3); assert.deepEqual((await db.query('SELECT id FROM public.perron_messages')).rows.map((x) => x.id), [hello.id]);
passed.push('fermé : lisible 30 jours, puis effacé ; un message signalé attend la décision');

// 9. Droits.
const priv = async (role, f) => (await one(`SELECT has_function_privilege($1, $2, 'EXECUTE') AS r`, [role, f])).r;
for (const f of ['perron_best_days(uuid)', 'perron_elect(uuid,timestamptz)', 'perrons_purge(timestamptz)']) for (const x of ['anon', 'authenticated']) assert.equal(await priv(x, `public.${f}`), false, f);
for (const f of ['perron_say(uuid,text)', 'perron_thread(uuid,timestamptz)', 'perron_room(text)', 'perron_idea()', 'perron_decline(text,date)', 'perron_seen(text)']) { assert.equal(await priv('anon', `public.${f}`), false, f); assert.equal(await priv('authenticated', `public.${f}`), true, f); }
await as(INES); await db.exec('SET ROLE authenticated'); assert.equal((await db.query('SELECT 1 FROM public.perron_messages')).rows.length, 0); await assert.rejects(db.exec(`INSERT INTO public.perron_messages(perron_id, user_id, body) VALUES ('${g}','${INES}','x')`), /permission denied/); await db.exec('RESET ROLE');
const contract = JSON.parse(read('scripts/db/production-contracts.json')).contracts.find((c) => c.migration === '0295_per3_groupe.sql');
for (const c of contract.checks) assert.equal((await one(c.sql)).ok, true, c.name);
await db.query(`SELECT public.perron_notify($1, 'perron_closing', 'Le perron se ferme demain soir', 'x', NULL, $2)`, [g, INES]);
assert.equal((await one(`SELECT title FROM public.notifications WHERE type = 'perron_closing' AND user_id = '${INES}' ORDER BY created_at DESC LIMIT 1`)).title, 'Le groupe se ferme demain soir');
passed.push('droits fermés, contrat de production vrai');
for (const x of passed) console.log('ok ', x);
console.log(`${passed.length} contrôles PER3 passés`);
