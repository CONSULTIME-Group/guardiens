// Lot CLE3d (migrations 0207, 0208, 0209), sur Postgres local (PGlite).
// Chaîne des points des quêtes, avec keys_award de 0203 tel qu'en production :
// geste au registre -> déclencheur -> quête faite -> « Quête terminée » payée
// une fois au barème de la quête ; plafond du geste atteint -> relevé de
// secours ; réponse aux candidats après 72 h -> relevé ; membre exclu -> quête
// cochée sans point ; une seule attribution par semaine, trois quêtes au plus,
// une quête à créer.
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
function blockFrom(sql, start, endMarker) {
  const i = sql.indexOf(start);
  assert.ok(i >= 0, `bloc ${start} introuvable`);
  return sql.slice(i, sql.indexOf(endMarker, i) + endMarker.length);
}

const m0203 = read('0203_cle1_registre.sql');
const m0207 = read('0207_cle3_quetes.sql');
const m0208 = read('0208_cle3b_attribution.sql');
const m0209 = read('0209_cle3d_releves.sql');
const m0210 = read('0210_qdc1_questions_du_coin.sql');

await db.exec(`
CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
CREATE SCHEMA auth;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
CREATE TYPE app_role AS ENUM('admin','user');
CREATE TABLE profiles(id uuid PRIMARY KEY, role text, profile_completion int DEFAULT 80, identity_verified boolean DEFAULT true,
  latitude double precision, longitude double precision, account_status text DEFAULT 'active', last_seen_at timestamptz DEFAULT now(),
  skill_categories text[], custom_skills jsonb, bio text, first_name text, city text);
CREATE TABLE excluded(id uuid PRIMARY KEY);
CREATE FUNCTION public.keys_is_excluded(p_user uuid) RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT EXISTS (SELECT 1 FROM excluded WHERE id = p_user) $$;
CREATE TABLE errors(where_ text, msg text);
CREATE FUNCTION public.keys_log_error(p_where text, p_state text, p_message text, p_context jsonb DEFAULT '{}'::jsonb, p_severity text DEFAULT 'error')
  RETURNS void LANGUAGE sql AS $$ INSERT INTO errors VALUES (p_where, p_message) $$;
CREATE FUNCTION public.has_role(_user_id uuid, _role app_role) RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT false $$;
CREATE TABLE feature_flags(key text PRIMARY KEY, enabled boolean);
INSERT INTO feature_flags VALUES ('keys_enabled', true);
CREATE FUNCTION public.haversine_km(lat1 double precision, lng1 double precision, lat2 double precision, lng2 double precision)
  RETURNS double precision LANGUAGE sql IMMUTABLE AS $$ SELECT 111.0 * sqrt(power(lat2 - lat1, 2) + power((lng2 - lng1) * cos(radians(lat1)), 2)) $$;

CREATE TABLE sitter_profiles(user_id uuid PRIMARY KEY, geographic_radius int, availability_dates jsonb);
CREATE TABLE sitter_gallery(id serial, user_id uuid);
CREATE TABLE alert_preferences(id serial, user_id uuid, active boolean);
CREATE TABLE properties(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, description text, photos text[], created_at timestamptz DEFAULT now());
CREATE TABLE pets(id serial, property_id uuid, species text, photo_url text);
CREATE TABLE house_guides(id serial, property_id uuid, published boolean);
CREATE TABLE sits(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, status text, title text, city text,
  start_date date, end_date date, accepting_applications boolean DEFAULT true, published_at timestamptz);
CREATE TABLE applications(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), sit_id uuid, sitter_id uuid, status text, created_at timestamptz DEFAULT now());
CREATE TABLE sit_invitations(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), sit_id uuid, owner_id uuid, sitter_id uuid, kind text, status text, created_at timestamptz DEFAULT now());
CREATE TABLE reviews(id serial, sit_id uuid, reviewer_id uuid);
CREATE TABLE small_missions(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, title text, city text, status text, mission_type text,
  category text, latitude numeric, longitude numeric, hidden_at timestamptz, moderation_hidden_at timestamptz, date_needed date, created_at timestamptz DEFAULT now());
CREATE TABLE small_mission_responses(id serial, mission_id uuid, responder_id uuid, status text, created_at timestamptz DEFAULT now());
CREATE TABLE outings(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organizer_id uuid, slug text, title text, city text, status text, category text,
  starts_at timestamptz, cancelled_at timestamptz, hidden_at timestamptz, latitude numeric, longitude numeric, created_at timestamptz DEFAULT now());
CREATE TABLE outing_attendees(outing_id uuid, user_id uuid, status text, created_at timestamptz DEFAULT now());
CREATE TABLE community_questions(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), author_id uuid, title text, body text DEFAULT '', city text,
  latitude double precision, longitude double precision, status text DEFAULT 'open', is_hidden boolean DEFAULT false,
  answers_count int DEFAULT 0, reports_count int DEFAULT 0, created_at timestamptz DEFAULT now());
CREATE TABLE community_answers(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), question_id uuid, author_id uuid, body text,
  is_hidden boolean DEFAULT false, reports_count int DEFAULT 0, created_at timestamptz DEFAULT now());
CREATE FUNCTION community_auto_hide_trigger() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN IF NEW.reports_count >= 3 AND NEW.is_hidden = false THEN NEW.is_hidden := true; END IF; RETURN NEW; END $$;
CREATE TRIGGER trg_cq_auto_hide BEFORE UPDATE OF reports_count ON community_questions FOR EACH ROW EXECUTE FUNCTION community_auto_hide_trigger();

CREATE TABLE public.keys_actions(code text PRIMARY KEY, points int, points_min int, points_max int, cap_count int, cap_period text, active boolean DEFAULT true);
INSERT INTO public.keys_actions VALUES
  ('candidature', 2, NULL, NULL, 3, 'week', true),
  ('reponse_72h', 5, NULL, NULL, 5, 'group', true),
  ('entraide_publiee', 5, NULL, NULL, 2, 'month', true),
  ('quete_terminee', 10, 10, 30, NULL, NULL, true);
CREATE TABLE public.keys_ledger(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, action_code text NOT NULL,
  points int NOT NULL, source_table text NOT NULL, source_id uuid NOT NULL, group_id uuid, occurred_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(), origin text NOT NULL, reverses_id uuid, reason text, created_by uuid);
CREATE UNIQUE INDEX keys_ledger_un_fait ON public.keys_ledger (action_code, user_id, source_id) WHERE reverses_id IS NULL;
`);

// keys_award tel que 0203, puis la partie quêtes de 0207 (sans pg_cron ni mesure), 0208 et 0209.
await db.exec(fnFrom(m0203, 'keys_award'));
await db.exec(blockFrom(m0207, 'CREATE TABLE IF NOT EXISTS public.keys_quests', 'ON CONFLICT (code) DO NOTHING;'));
await db.exec(blockFrom(m0207, 'CREATE TABLE IF NOT EXISTS public.keys_member_quests', 'WHERE status = \'open\';'));
for (const f of ['keys_week_start', 'keys_quest_candidates', 'keys_assign_quests', 'keys_quest_profile_done',
  'keys_complete_quest', 'keys_on_ledger_quest', 'keys_check_quests', 'keys_my_quests']) {
  await db.exec(fnFrom(m0207, f));
}
await db.exec(`CREATE TRIGGER trg_keys_ledger_quest AFTER INSERT ON public.keys_ledger FOR EACH ROW EXECUTE FUNCTION public.keys_on_ledger_quest();`);
await db.exec(fnFrom(m0208, 'keys_assign_quests'));
await db.exec(fnFrom(m0209, 'keys_quest_profile_done'));
// Lot QDC1 : quêtes de questions, signalement, lieu de la question.
await db.exec(blockFrom(m0210, 'INSERT INTO public.keys_quests', 'ON CONFLICT (code) DO NOTHING;'));
await db.exec(fnFrom(m0210, 'keys_quest_candidates'));
await db.exec(fnFrom(m0210, 'keys_quest_profile_done'));
await db.exec(blockFrom(m0210, 'CREATE TABLE IF NOT EXISTS public.community_reports', 'UNIQUE (item_type, item_id, reporter_id)\n);'));
await db.exec(fnFrom(m0210, 'report_community_item'));
await db.exec(fnFrom(m0210, 'community_questions_fill_place'));
await db.exec(`CREATE TRIGGER trg_community_questions_aa_fill_place BEFORE INSERT ON public.community_questions FOR EACH ROW EXECUTE FUNCTION public.community_questions_fill_place();`);

const one = async (sql, params) => (await db.query(sql, params)).rows[0];
const week = (await one(`SELECT public.keys_week_start() AS w`)).w;
const W = typeof week === 'string' ? week : week.toISOString().slice(0, 10);
const quest = async (user, code, context = {}) =>
  (await one(`INSERT INTO keys_member_quests(user_id, week_start, quest_code, rank, context)
              VALUES ($1, $2, $3, (SELECT coalesce(max(rank),0)+1 FROM keys_member_quests WHERE user_id=$1 AND week_start=$2), $4) RETURNING id`,
    [user, W, code, JSON.stringify(context)])).id;
const status = async (id) => (await one(`SELECT status FROM keys_member_quests WHERE id = $1`, [id])).status;
const paid = async (user) => Number((await one(`SELECT coalesce(sum(points),0) AS p FROM keys_ledger WHERE user_id=$1 AND action_code='quete_terminee'`, [user])).p);

const sitter = '11111111-1111-1111-1111-111111111111';
const owner = '22222222-2222-2222-2222-222222222222';
const team = '33333333-3333-3333-3333-333333333333';
await db.exec(`INSERT INTO profiles(id, role, latitude, longitude) VALUES
  ('${sitter}', 'sitter', 45.76, 4.83), ('${owner}', 'owner', 45.77, 4.84), ('${team}', 'sitter', 45.76, 4.83);
  INSERT INTO excluded VALUES ('${team}');`);

// 1. Le geste au registre termine la quête et paie son barème une fois.
const qPost = await quest(sitter, 'postuler');
const app1 = '44444444-0000-0000-0000-000000000001';
await db.query(`SELECT public.keys_award($1, 'candidature', 'applications', $2)`, [sitter, app1]);
assert.equal(await status(qPost), 'done');
assert.equal(await paid(sitter), 10);
ok('candidature au registre : quête faite, 10 points');

// 2. Un second geste du même type ne paie plus la quête.
await db.query(`SELECT public.keys_award($1, 'candidature', 'applications', $2)`, [sitter, '44444444-0000-0000-0000-000000000002']);
assert.equal(await paid(sitter), 10);
ok('second geste : aucun second paiement');

// 3. Plafond du geste atteint : la quête reste ouverte, puis le relevé la termine.
await db.query(`SELECT public.keys_award($1, 'candidature', 'applications', $2)`, [sitter, '44444444-0000-0000-0000-000000000003']);
const qFetes = await quest(sitter, 'fetes_postuler');
await db.query(`SELECT public.keys_award($1, 'candidature', 'applications', $2)`, [sitter, '44444444-0000-0000-0000-000000000004']);
assert.equal(Number((await one(`SELECT count(*) AS n FROM keys_ledger WHERE user_id=$1 AND action_code='candidature'`, [sitter])).n), 3);
assert.equal(await status(qFetes), 'open');
await db.query(`INSERT INTO applications(sitter_id, status) VALUES ($1, 'pending')`, [sitter]);
await db.query(`SELECT public.keys_check_quests($1, $2::date)`, [sitter, W]);
assert.equal(await status(qFetes), 'done');
assert.equal(await paid(sitter), 25);
ok('plafond de candidatures atteint : relevé, 15 points');

// 4. Réponse aux candidats après 72 h : aucune ligne reponse_72h, le relevé termine la quête.
const sit = (await one(`INSERT INTO sits(user_id, status, title) VALUES ($1, 'published', 'Garde') RETURNING id`, [owner])).id;
const a1 = (await one(`INSERT INTO applications(sit_id, sitter_id, status, created_at) VALUES ($1, $2, 'pending', now() - interval '6 days') RETURNING id`, [sit, sitter])).id;
await db.query(`INSERT INTO applications(sit_id, sitter_id, status, created_at) VALUES ($1, $2, 'viewed', now() - interval '5 days')`, [sit, team]);
const qRep = await quest(owner, 'repondre_candidats', { sit_id: sit, sit_title: 'Garde', count: 2 });
await db.query(`SELECT public.keys_check_quests($1, $2::date)`, [owner, W]);
assert.equal(await status(qRep), 'open');
await db.query(`UPDATE applications SET status = 'discussing' WHERE id = $1`, [a1]);
await db.query(`SELECT public.keys_check_quests($1, $2::date)`, [owner, W]);
assert.equal(await status(qRep), 'done');
assert.equal(await paid(owner), 20);
ok('réponse après 72 h : relevé, 20 points');

// 5. Lancez quelque chose : besoin publié au-delà du plafond mensuel, relevé.
await db.query(`SELECT public.keys_award($1, 'entraide_publiee', 'small_missions', gen_random_uuid())`, [owner]);
await db.query(`SELECT public.keys_award($1, 'entraide_publiee', 'small_missions', gen_random_uuid())`, [owner]);
const qLancer = await quest(owner, 'lancer');
await db.query(`SELECT public.keys_award($1, 'entraide_publiee', 'small_missions', gen_random_uuid())`, [owner]);
assert.equal(await status(qLancer), 'open');
await db.query(`INSERT INTO small_missions(user_id, title, status, mission_type, category) VALUES ($1, 'Kermesse', 'open', 'besoin', 'projet')`, [owner]);
await db.query(`SELECT public.keys_check_quests($1, $2::date)`, [owner, W]);
assert.equal(await status(qLancer), 'done');
assert.equal(await paid(owner), 40);
ok('lancez quelque chose au-delà du plafond : relevé, 20 points');

// 6. Membre exclu (équipe) : la quête se coche, aucun point.
const qTeam = await quest(team, 'postuler');
await db.query(`INSERT INTO keys_ledger(user_id, action_code, points, source_table, source_id, occurred_at, origin)
                VALUES ($1, 'candidature', 2, 'applications', gen_random_uuid(), now(), 'live')`, [team]);
assert.equal(await status(qTeam), 'done');
assert.equal(await paid(team), 0);
ok('membre exclu : quête cochée, 0 point');

// 7. Attribution : trois quêtes au plus, une quête à créer, une seule fois par semaine.
const fresh = '55555555-5555-5555-5555-555555555555';
await db.query(`INSERT INTO profiles(id, role, latitude, longitude, profile_completion) VALUES ($1, 'owner', 45.7, 4.8, 30)`, [fresh]);
const n1 = (await one(`SELECT public.keys_assign_quests($1, $2::date) AS n`, [fresh, W])).n;
const n2 = (await one(`SELECT public.keys_assign_quests($1, $2::date) AS n`, [fresh, W])).n;
const rows = (await db.query(`SELECT mq.quest_code, q.priority FROM keys_member_quests mq JOIN keys_quests q ON q.code = mq.quest_code
                               WHERE mq.user_id = $1 ORDER BY rank`, [fresh])).rows;
assert.equal(n1, 3);
assert.equal(n2, 0);
assert.equal(rows.filter((r) => r.priority >= 60).length, 1);
assert.equal(rows[0].quest_code, 'profil_complet');
ok('attribution : 3 quêtes, une à créer, rejouable sans doublon');

// 8. Lot QDC1 : « Répondez à une question du coin » proposée avec la question, terminée par une réponse.
const asker = '66666666-6666-6666-6666-666666666666';
await db.query(`INSERT INTO profiles(id, role, city, latitude, longitude) VALUES ($1, 'owner', 'Annecy', 45.9, 6.12)`, [asker]);
const qid = (await one(`INSERT INTO community_questions(author_id, title) VALUES ($1, 'Comment rassurer mon chat ?') RETURNING id, city`, [asker]));
assert.equal(qid.city, 'Annecy');
const cands = (await db.query(`SELECT code, context FROM public.keys_quest_candidates($1, $2::date)`, [sitter, W])).rows;
const rq = cands.find((c) => c.code === 'repondre_question');
assert.ok(rq, 'repondre_question proposée');
assert.equal(rq.context.question_id, qid.id);
assert.ok(cands.some((c) => c.code === 'poser_question'));
const qAns = await quest(sitter, 'repondre_question', rq.context);
await db.query(`SELECT public.keys_check_quests($1, $2::date)`, [sitter, W]);
assert.equal(await status(qAns), 'open');
await db.query(`INSERT INTO community_answers(question_id, author_id, body) VALUES ($1, $2, 'Asseyez-vous par terre, sans le toucher.')`, [qid.id, sitter]);
const before = await paid(sitter);
await db.query(`SELECT public.keys_check_quests($1, $2::date)`, [sitter, W]);
assert.equal(await status(qAns), 'done');
assert.equal((await paid(sitter)) - before, 10);
ok('questions : ville du profil, quête proposée avec la question, terminée par une réponse, 10 points');

// 9. Lot QDC1 : signalement, un par membre, masquage à 3, refus sur sa propre question.
const as = async (u) => db.exec(`SELECT set_config('request.jwt.claim.sub', '${u}', false)`);
await as(sitter);
const r1 = (await one(`SELECT public.report_community_item('question', $1) AS r`, [qid.id])).r;
const r1b = (await one(`SELECT public.report_community_item('question', $1) AS r`, [qid.id])).r;
assert.equal(r1.already, false);
assert.equal(r1b.already, true);
assert.equal(r1b.count, 1);
await as(owner); await db.query(`SELECT public.report_community_item('question', $1)`, [qid.id]);
await as(fresh); await db.query(`SELECT public.report_community_item('question', $1)`, [qid.id]);
assert.equal((await one(`SELECT is_hidden, reports_count FROM community_questions WHERE id = $1`, [qid.id])).is_hidden, true);
await as(asker);
await assert.rejects(db.query(`SELECT public.report_community_item('question', $1)`, [qid.id]), /own_item/);
ok('signalement : un par membre, masquée au 3e, refus sur sa propre question');

// 10. Aucune erreur journalisée par la chaîne.
assert.equal(Number((await one(`SELECT count(*) AS n FROM errors WHERE where_ <> 'award_busy'`)).n), 0);
ok('aucune erreur journalisée');

console.log(`CLE3 points : ${passed.length} contrôles\n- ${passed.join('\n- ')}`);
