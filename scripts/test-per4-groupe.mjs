// Test SQL du lot PER4 (30/12/2026) : à définir puis définie, entrée directe, emails du groupe.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
const db = new PGlite();
const root = new URL('../', import.meta.url);
const read = (f) => readFileSync(new URL(f, root), 'utf8');
const passed = [];
// Socle : celui des lots BLK1 et PER3 (sorties, groupes, blocage).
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

const villes = per2.indexOf('await db.exec(`\n  CREATE TABLE public.seo_city_pages');
await db.exec(per2.slice(villes + 15, per2.indexOf('`);', villes)));
await db.exec(read('drizzle/migrations/0291_per2_sorties.sql'));
await db.exec(read('drizzle/migrations/0295_per3_groupe.sql'));
await db.exec(`
  CREATE TABLE IF NOT EXISTS public.email_unsubscribe_tokens(token text, email text);
  CREATE TABLE IF NOT EXISTS public.suppressed_emails(email text);
  CREATE TABLE IF NOT EXISTS public.email_preferences(user_id uuid PRIMARY KEY, new_mission_digest boolean, product_emails boolean);
  ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS available_for_help boolean, ADD COLUMN IF NOT EXISTS account_status text DEFAULT 'active';
  ALTER TABLE public.owner_profiles ADD COLUMN IF NOT EXISTS competences_disponible boolean;
  INSERT INTO public.feature_flags(key, enabled) VALUES ('sorties_emails', true), ('sorties_alertes', true) ON CONFLICT (key) DO UPDATE SET enabled = true;
`);
const mig = read('drizzle/migrations/0298_per4_groupe_emails.sql');
assert.equal(mig, read('scripts/db/a-appliquer/per4.sql'), 'les deux copies de la migration diffèrent');
await db.exec(mig); await db.exec(mig);
passed.push('migration rejouable, deux copies identiques');

const one = async (sql, p = []) => (await db.query(sql, p)).rows[0];
const all = async (sql, p = []) => (await db.query(sql, p)).rows;
const as = (u) => db.exec(`SELECT set_config('fixture.uid', '${u ?? ''}', false)`);
const rpc = async (u, call, p = []) => { await as(u); return (await one(`SELECT public.${call} AS r`, p)).r; };
const U = (n) => `00000000-0000-0000-0000-0000000000${String(n).padStart(2, '0')}`;
const [INES, LOIC, NADIA, RANIA, KARIM, PAUL] = [1, 2, 3, 4, 5, 6].map(U);
const NAME = { [INES]: 'Ines', [LOIC]: 'Loic', [NADIA]: 'Nadia', [RANIA]: 'Rania', [KARIM]: 'Karim', [PAUL]: 'Paul' };
for (const [id, n] of Object.entries(NAME)) {
  await db.query(`INSERT INTO public.profiles(id, first_name, email, city, latitude, longitude, available_for_help) VALUES ($1,$2,$3,'Lyon',45.76,4.84,true)`, [id, n, `${n}@x.fr`]);
  await db.query(`INSERT INTO auth.users VALUES ($1,$2)`, [id, `${n}@x.fr`]);
  await db.query(`INSERT INTO public.sitter_profiles VALUES ($1,$2)`, [id, ['Randonnée', 'Lecture', 'Cuisine', 'Vélo', 'Yoga', 'Cinéma']]);
}
const M = (await one(`SELECT (date_trunc('month', now() AT TIME ZONE 'Europe/Paris') + interval '2 months')::date::text AS m`)).m;
const day = async (n) => (await one('SELECT ($1::date + $2::int)::text AS d', [M, n])).d;
const [D1, D2, D3] = [await day(10), await day(11), await day(12)];
/** Les emails partis depuis la dernière lecture : « genre:prénom ». */
const mails = async () => { const r = await all(`SELECT template_name t, template_data d, recipient_email e FROM public.email_deferred_queue ORDER BY recipient_email, template_data->>'kind'`); await db.exec('DELETE FROM public.email_deferred_queue'); return r; };
const list = (r) => r.map((x) => `${x.t === 'outing-update' || x.t === 'outing-alert' ? `${x.t}/` : ''}${x.d.kind ?? 'alerte'}:${x.e.split('@')[0]}`).sort();
const yes = (u, act = 'randonnee', cat = 'balades') => rpc(u, 'perron_say_yes($1,$2,$3)', [cat, act, M]);
const reply = (u, g, d, vote = false, c = null) => rpc(u, 'perron_reply($1,$2,$3,$4)', [g, d, vote, c]);
const fix = (u, g, d, t = '10:00') => rpc(u, 'perron_fix($1,$2,$3,$4)', [g, d, t, 'Mairie de Limonest']);
const P = (g) => one('SELECT * FROM public.perrons WHERE id=$1', [g]);
const tick = (h = 0) => one(`SELECT public.perrons_tick(now() + make_interval(hours => $1)) AS r`, [h]).then((x) => x.r);
const members = async (g) => (await all(`SELECT user_id FROM public.perron_members WHERE perron_id=$1 AND status='in' ORDER BY user_id`, [g])).map((x) => NAME[x.user_id]);

// 1. Éteint : aucun email, aucune entrée.
assert.equal((await rpc(INES, 'perron_join($1)', [U(9)])).reason, 'off'); assert.deepEqual(await all('SELECT * FROM public.perron_weekly_plan()'), []);
await db.exec(`UPDATE public.feature_flags SET enabled = true WHERE key = 'perrons'`);
passed.push('drapeau éteint : ni entrée, ni email, ni résumé');

// 2. Deux oui : la première personne reçoit l'email, la seconde est déjà à l'écran. Un troisième oui entre directement.
const g = (await yes(INES)).perron; assert.equal((await yes(LOIC)).state, 'opened');
let m = await mails(); assert.deepEqual(list(m), ['formed:Ines']); assert.equal(m[0].t, 'group-update');
assert.deepEqual([m[0].d.firstName, m[0].d.people.map((p) => p.firstName), m[0].d.activity], ['Ines', ['Loic'], 'randonnee']);
assert.equal((await yes(NADIA)).state, 'joined'); assert.deepEqual(await members(g), ['Ines', 'Loic', 'Nadia']); assert.deepEqual(await mails(), []);
await db.query('INSERT INTO public.blocked_users(blocker_id, blocked_id) VALUES ($1,$2)', [INES, KARIM]);
assert.equal((await rpc(KARIM, 'perron_join($1)', [g])).reason, 'not_found'); await db.exec('DELETE FROM public.blocked_users');
passed.push('un oui suffit pour entrer, sauf blocage ; un seul email à la formation');

// 3. Tout le monde a répondu : on avance aussitôt, avec les voix.
await reply(INES, g, [D1, D2], true, LOIC); await reply(LOIC, g, [D1], true, NADIA); assert.equal((await P(g)).offered_id, null);
await reply(NADIA, g, [D1, D3], true, LOIC); assert.equal((await P(g)).offered_id, LOIC);
m = await mails(); assert.deepEqual(list(m), ['offer:Loic']); assert.equal(m[0].d.voted, true);
passed.push('dès la dernière réponse, le brassard est proposé, sans attendre');

// 4. Fixer vaut accord. Un seul email par personne, aucune alerte au groupe.
assert.equal((await fix(INES, g, D1)).reason, 'not_captain'); assert.equal((await fix(LOIC, g, D1, '09:30')).ok, true);
let p = await P(g); assert.deepEqual([p.status, p.captain_id, p.offered_id], ['dated', LOIC, null]);
m = await mails(); assert.deepEqual(list(m).filter((x) => /Ines|Nadia|Loic/.test(x)), ['dated:Ines', 'dated:Nadia']);
const d = m.find((x) => x.d.kind === 'dated').d; assert.deepEqual([d.outing.hour, d.outing.place, d.going, d.people[0].firstName, d.people[0].captain], ['9 h 30', 'Mairie de Limonest', true, 'Loic', true]);
assert.deepEqual(list(m).filter((x) => x.includes('alert')), ['outing-alert/alerte:Karim', 'outing-alert/alerte:Paul', 'outing-alert/alerte:Rania']);
assert.deepEqual((await all(`SELECT kind FROM public.perron_messages WHERE perron_id=$1 AND kind IN ('captain','dated')`, [g])).map((x) => x.kind), ['dated']);
const o = await one('SELECT latitude::float8 la, longitude::float8 lo, place_exact e FROM public.outings WHERE id=$1', [p.outing_id]); assert.deepEqual([o.la, o.lo, o.e], [45.758, 4.835, false], 'le point de la ville, jamais celui d’un membre');
passed.push("fixer l'heure et le lieu vaut accord ; un email chacun, et l'alerte part au seul voisinage hors du groupe");

// 5. Après la date : un oui propose la sortie ; « Je viens » fait entrer dans la conversation.
let y = await yes(RANIA); assert.deepEqual([y.state, y.outing, y.left > 0, y.meeting], ['dated', p.outing_id, true, 'Mairie de Limonest']); assert.deepEqual(await members(g), ['Ines', 'Loic', 'Nadia']);
let i = await rpc(RANIA, 'perron_idea()'); // l'idée du mois prochain n'est pas forcément ce mois : on la ramène au mois de l'idée
await db.query(`UPDATE public.perrons SET month = date_trunc('month', now())::date WHERE id=$1`, [g]); i = await rpc(RANIA, 'perron_idea()'); assert.deepEqual([i.state, i.outing.id, i.outing.meeting], ['outing', p.outing_id, 'Mairie de Limonest']);
await db.query('UPDATE public.perrons SET month = $2 WHERE id=$1', [g, M]);
assert.equal((await rpc(RANIA, 'perron_join($1)', [g])).reason, 'dated');
assert.equal((await rpc(RANIA, 'outing_join($1)', [p.outing_id])).ok, true); assert.deepEqual(await members(g), ['Ines', 'Loic', 'Nadia', 'Rania']); assert.deepEqual(await mails(), []);
const slug = p.slug; assert.equal(await rpc(RANIA, 'perron_of_outing($1)', [p.outing_id]), slug); assert.equal(await rpc(KARIM, 'perron_of_outing($1)', [p.outing_id]), null);
 let r = await rpc(INES, 'perron_room($1)', [slug]); assert.equal(r.taken, 4); assert.equal(r.going.length, 4);
const other = await rpc(KARIM, 'perron_other_day($1,$2,$3)', ['balades', 'randonnee', M]); assert.equal(other.state, 'waiting'); assert.notEqual(other.perron, g);
await rpc(KARIM, 'perron_leave($1)', [other.perron]);
passed.push('sortie définie : le oui la propose, la place prise ouvre la conversation, « un autre jour » reste possible');

// 6. Libérer sa place : la taille suit partout. Le capitaine empêché : la sortie tient.
await rpc(NADIA, 'perron_sorry($1,true)', [g]); r = await rpc(NADIA, 'perron_room($1)', [slug]); assert.deepEqual([r.taken, r.outing.going, r.people.length], [3, false, 4]); assert.deepEqual(await mails(), []);
assert.equal((await one('SELECT people FROM public.perrons_public() WHERE id=$1', [g])).people, 3);
assert.equal((await rpc(LOIC, 'perron_sorry($1,true)', [g])).state, 'relay'); m = await mails(); assert.deepEqual(list(m), ['relay:Ines', 'relay:Rania']);
assert.deepEqual(m.map((x) => [x.e, x.d.going]).sort(), [['Ines@x.fr', true], ['Rania@x.fr', true]]);
assert.equal((await rpc(INES, 'perron_captain($1,true)', [g])).state, 'relay'); await mails();
// Rania part : Ines resterait seule. La sortie s'annule, le groupe redevient à définir, personne ne part seul.
await rpc(RANIA, 'outing_leave($1)', [p.outing_id]); p = await P(g); assert.deepEqual([p.status, p.outing_id, p.captain_id], ['open', null, null]);
m = await mails(); assert.deepEqual(list(m).filter((x) => x.endsWith('Ines')), ['alone:Ines']); assert.equal(m.find((x) => x.e === 'Ines@x.fr').d.headline, 'Rania a un empêchement'); assert.equal(m.some((x) => x.d.kind === 'cancelled'), false);
for (const u of [INES, LOIC, NADIA, RANIA]) await rpc(u, 'perron_leave($1)', [g]); await mails();
passed.push("la taille suit les inscrits ; le relais tient la sortie ; resté seul, le capitaine est prévenu et l'idée se rouvre");

// 7. Le silence : rappel à 24 h, une fois, et on avance à 48 h avec les réponses reçues.
const s = (await yes(INES, 'lecture', 'culture')).perron; await yes(LOIC, 'lecture', 'culture'); await yes(NADIA, 'lecture', 'culture'); await mails();
await reply(INES, s, [D1, D2], true, null); await reply(LOIC, s, [D2], true, null); await tick(23); assert.deepEqual(await mails(), []);
await tick(25); m = await mails(); assert.deepEqual(list(m), ['remind:Nadia']); assert.equal(m[0].t, 'group-news'); assert.deepEqual(m[0].d.days.map((x) => [x.day, x.names.length]), [[D1, 1], [D2, 2]]);
await tick(30); assert.deepEqual(await mails(), []); assert.equal((await P(s)).offered_id, null);
await tick(49); p = await P(s); assert.ok([INES, LOIC].includes(p.offered_id)); assert.equal(list(await mails())[0].startsWith('offer:'), true);
passed.push('le délai ne sert qu’aux silencieux : un rappel, puis on avance');

// 8. Personne n'a répondu : aucun capitaine. Aucun jour commun : chacun lit les jours des autres, une fois.
const n = (await yes(RANIA, 'cuisine', 'repas')).perron; await yes(KARIM, 'cuisine', 'repas'); await mails();
await tick(49); assert.equal((await P(n)).offered_id, null); assert.deepEqual(list(await mails()).filter((x) => /Rania|Karim/.test(x)), ['remind:Karim', 'remind:Rania']);
await reply(RANIA, n, [D1]); await reply(KARIM, n, [D2, D3]); m = await mails(); assert.deepEqual(list(m), ['no_day:Karim', 'no_day:Rania']);
assert.deepEqual(m.find((x) => x.e === 'Rania@x.fr').d.days, [{ day: D2, names: ['Karim'] }, { day: D3, names: ['Karim'] }]); assert.equal((await P(n)).offered_id, null);
await reply(KARIM, n, [D3]); assert.deepEqual(await mails(), []); await reply(RANIA, n, [D1, D3]); assert.deepEqual(list(await mails()).map((x) => x.split(':')[0]), ['offer']);
passed.push('pas de capitaine sans jour commun ; les jours des autres se disent une seule fois');

// 9. Reporter : tout se redemande.
await rpc(RANIA, 'perron_postpone($1)', [n]); p = await P(n); assert.deepEqual([p.offered_id, p.captain_id, p.no_day_at], [null, null, null]); assert.equal((await one('SELECT count(*)::int AS c FROM public.perron_days WHERE perron_id=$1', [n])).c, 0); await mails();
passed.push('reporter remet les jours et le capitaine à zéro');

// 10. Messages : un résumé par jour, de jour, et l'arrêt en un geste.
await rpc(RANIA, 'perron_say($1,$2)', [n, 'Bonjour']); await rpc(RANIA, 'perron_say($1,$2)', [n, 'Un gratin ?']);
const at = async (h, days = 0) => (await one(`SELECT public.perrons_tick(((date_trunc('day', now() AT TIME ZONE 'Europe/Paris') + make_interval(days => $2 + 1, hours => $1)) AT TIME ZONE 'Europe/Paris')) AS r`, [h, days])).r;
await db.query(`UPDATE public.perron_members SET nudged_at = now() WHERE perron_id=$1`, [n]); await db.query(`UPDATE public.perrons SET status='closed', closed_at=now() WHERE id=$1`, [s]); await mails();
await at(23); assert.deepEqual(await mails(), []); await at(12, 1); m = await mails(); assert.deepEqual(list(m), ['messages:Karim']); assert.deepEqual([m[0].d.count, m[0].d.authors], [2, ['Rania']]);
await at(18, 1); assert.deepEqual(await mails(), []); await at(13, 2); assert.deepEqual(await mails(), []);
const token = 'a'.repeat(40); await db.query('INSERT INTO public.email_unsubscribe_tokens(token, email) VALUES ($1,$2)', [token, 'karim@x.fr']);
assert.equal((await rpc(null, 'group_news_set_by_token($1,false)', [token])).ok, true); assert.equal((await rpc(null, 'group_news_set_by_token($1,false)', ['court'])).ok, false); assert.equal(await rpc(KARIM, 'group_news_set()'), false);
await db.query(`UPDATE public.perron_members SET mailed_at = NULL WHERE perron_id=$1`, [n]); await at(12, 3); assert.deepEqual(await mails(), []);
await as(null); await db.query(`SELECT public.perron_notify($1,'perron_open','x','y',NULL,$2)`, [n, KARIM]); assert.deepEqual(list(await mails()), ['formed:Karim'], "l'arrêt laisse passer ce qui demande un geste");
assert.equal(await rpc(KARIM, 'group_news_set(true)'), true);
passed.push('messages : un résumé par jour, en journée ; l’arrêt coupe les seuls rappels');

// 11. Message masqué : son auteur sait pourquoi et comment contester.
const bad = (await rpc(KARIM, 'perron_say($1,$2)', [n, 'Texte signalé'])).id; await db.query(`INSERT INTO public.perron_members(perron_id, user_id) VALUES ($1,$2)`, [n, PAUL]);
for (const u of [RANIA, PAUL]) { await as(u); await db.query(`INSERT INTO public.reports(reporter_id, target_type, target_id, reason) VALUES ($1,'perron_message',$2,'scam')`, [u, bad]); }
m = await mails(); assert.deepEqual(list(m), ['hidden:Karim']); assert.deepEqual([m[0].d.why, m[0].d.excerpt], ["une demande d'argent", 'Texte signalé']);
assert.match((await one(`SELECT body FROM public.notifications WHERE type='perron_hidden' AND user_id=$1`, [KARIM])).body, /réexamen/);
passed.push('message masqué : auteur prévenu, motif et recours');

// 12. Le mardi : les groupes proches, jamais les siens.
const w = await all('SELECT * FROM public.perron_weekly_plan()'); assert.deepEqual(w.map((x) => x.first_name).sort(), ['Ines', 'Loic', 'Nadia']); assert.equal(w[0].groups[0].activity, 'cuisine'); assert.equal(w[0].fresh, 1);
await db.query('INSERT INTO public.email_preferences(user_id, new_mission_digest, product_emails) VALUES ($1,false,true)', [INES]); assert.equal((await all('SELECT * FROM public.perron_weekly_plan()')).length, 2);
passed.push('email du mardi : mêmes destinataires, groupes à 30 km, réglages respectés');

// 13. Dernière minute et sortie passée.
await db.exec(`DELETE FROM public.email_deferred_queue`); const l = (await yes(INES, 'velo', 'velo')).perron; await yes(LOIC, 'velo', 'velo'); await reply(INES, l, [D1]); await reply(LOIC, l, [D1]); p = await P(l); await fix(p.offered_id, l, D1); p = await P(l); await mails();
await db.exec('ALTER TABLE public.outings DISABLE TRIGGER USER'); await db.query(`UPDATE public.outings SET starts_at = now() + interval '3 hours' WHERE id=$1`, [p.outing_id]); await db.exec('ALTER TABLE public.outings ENABLE TRIGGER USER');
await rpc(PAUL, 'outing_join($1)', [p.outing_id]); m = await mails(); assert.deepEqual(m.map((x) => [x.t, x.d.kind, x.d.cta]), [['outing-update', 'joined', 'Ouvrir le groupe']]);
await db.exec('ALTER TABLE public.outings DISABLE TRIGGER USER'); await db.query(`UPDATE public.outings SET starts_at = now() - interval '1 hour' WHERE id=$1`, [p.outing_id]); await db.exec('ALTER TABLE public.outings ENABLE TRIGGER USER');
assert.equal((await rpc(NADIA, 'outing_join($1)', [p.outing_id])).reason, 'past');
passed.push("on entre jusqu'au départ ; à moins de 24 h, le capitaine reçoit un email");

// 13 bis. Capitaine empêché, puis une autre personne : il n'en reste qu'une, la sortie se rouvre.
const q = (await yes(INES, 'yoga', 'velo')).perron; for (const u of [LOIC, NADIA]) await yes(u, 'yoga', 'velo'); for (const u of [INES, LOIC, NADIA]) await reply(u, q, [D1]); p = await P(q); const cap = p.offered_id; await fix(cap, q, D1); p = await P(q);
const [x1, x2] = [INES, LOIC, NADIA].filter((u) => u !== cap); assert.equal((await rpc(cap, 'perron_sorry($1,true)', [q])).state, 'relay'); await mails();
assert.equal((await rpc(x1, 'perron_sorry($1,true)', [q])).state, 'reopened'); assert.equal((await P(q)).status, 'open'); assert.ok(list(await mails()).includes(`alone:${NAME[x2]}`));
passed.push('capitaine empêché puis une place libérée : la dernière personne est prévenue');

// 14. Effacement et droits.
await db.query(`UPDATE public.perrons SET status='closed', closed_at = now() - interval '31 days' WHERE id=$1`, [s]); await db.query('SELECT public.perrons_purge()');
assert.deepEqual([(await one('SELECT count(*)::int AS c FROM public.perron_day_votes WHERE perron_id=$1', [s])).c, (await one('SELECT count(*)::int AS c FROM public.perron_captain_votes WHERE perron_id=$1', [s])).c], [0, 0]);
const priv = async (role, f) => (await one(`SELECT has_function_privilege($1, $2, 'EXECUTE') AS r`, [role, f])).r;
for (const f of ['perron_mail(uuid,text,uuid,jsonb)', 'perron_settle(uuid,timestamptz)', 'perron_weekly_plan(integer)', 'perron_request(uuid,text)', 'perron_answer(uuid,boolean)', 'perron_other_days(uuid,uuid)']) for (const x of ['anon', 'authenticated']) assert.equal(await priv(x, `public.${f}`), false, `${x} ${f}`);
for (const f of ['perron_join(uuid)', 'perron_reply(uuid,date[],boolean,uuid,boolean)', 'perron_other_day(text,text,date,text,text)', 'group_news_set(boolean)']) { assert.equal(await priv('anon', `public.${f}`), false, f); assert.equal(await priv('authenticated', `public.${f}`), true, f); }
for (const k of ['0286_per1_perron.sql', '0293_blk1_blocage.sql', '0295_per3_groupe.sql', '0298_per4_groupe_emails.sql']) for (const c of JSON.parse(read('scripts/db/production-contracts.json')).contracts.find((x) => x.migration === k).checks) assert.equal((await one(c.sql)).ok, true, `${k} ${c.name}`);
passed.push('jours et votes effacés avec la conversation ; droits fermés ; contrats vrais, anciens compris');
for (const x of passed) console.log('ok ', x);
console.log(`${passed.length} contrôles PER4 passés`);
