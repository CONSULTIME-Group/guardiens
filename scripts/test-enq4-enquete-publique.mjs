// Lot ENQ4 (migration 0248), sur Postgres local (PGlite).
// Formulaire public de l'enquête : parcours sans compte par jeton, questions
// connues seulement, clôture, et lecture de l'admin (membres et public,
// équipe repérée, profil réel du membre).
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
const db = new PGlite();
const root = new URL('../', import.meta.url);
const mig = readFileSync(new URL('drizzle/migrations/0248_enq4_enquete_publique_et_resultats.sql', root), 'utf8');
const passed = [];
const ok = (name) => passed.push(name);

await db.exec(`
CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
CREATE SCHEMA auth;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
CREATE TABLE profiles(id uuid PRIMARY KEY, role text, completed_sits_count int DEFAULT 0);
CREATE TABLE user_roles(user_id uuid, role text);
CREATE FUNCTION has_role(u uuid, r text) RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT EXISTS (SELECT 1 FROM user_roles WHERE user_id = u AND role = r) $$;
CREATE TABLE sits(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, published_at timestamptz);
CREATE TABLE member_survey_runs(user_id uuid, survey text, started_at timestamptz DEFAULT now(), completed_at timestamptz, word text, PRIMARY KEY (user_id, survey));
CREATE TABLE member_survey_answers(user_id uuid, survey text, question text, choice text, other_text text, role text, answered_at timestamptz DEFAULT now(), PRIMARY KEY (user_id, survey, question));
CREATE TABLE mass_emails(id uuid PRIMARY KEY, filters jsonb);
CREATE TABLE mass_email_sends(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), mass_email_id uuid, status text);
CREATE TABLE test_clock(open boolean);
INSERT INTO test_clock VALUES (true);
CREATE FUNCTION member_survey_is_open(p_survey text) RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT p_survey = 'premiers_membres_2026' AND (SELECT open FROM test_clock) $$;
`);

const one = async (sql, p) => (await db.query(sql, p)).rows[0];
const as = (u) => db.exec(`SELECT set_config('request.jwt.claim.sub', '${u ?? ''}', false)`);
const id = (n) => `0000000${n}-0000-0000-0000-000000000000`;
const [admin, owner, sitter] = [1, 2, 3].map(id);
const S = 'premiers_membres_2026';

const clean = mig.replace(/^(GRANT|REVOKE|COMMENT ON).*$/gm, '');
await db.exec(clean);
await db.exec(clean);
ok('migration rejouable');

// 1. Un visiteur ouvre un parcours, répond, termine.
const t1 = (await one(`SELECT public_survey_start($1, $2) r`, [S, 'Facebook'])).r.token;
assert.match(t1, /^[0-9a-f-]{36}$/);
assert.equal((await one(`SELECT source FROM public_survey_runs WHERE token = $1`, [t1])).source, 'facebook');
await one(`SELECT public_survey_answer($1, 'situation', 'garde', NULL)`, [t1]);
await one(`SELECT public_survey_answer($1, 'service_2027', 'echange', NULL)`, [t1]);
await one(`SELECT public_survey_answer($1, 'service_2027', 'assurance', NULL)`, [t1]);
assert.equal((await one(`SELECT count(*)::int n FROM public_survey_answers`)).n, 2);
await one(`SELECT public_survey_complete($1, $2)`, [t1, '  Bravo  ']);
const run = await one(`SELECT completed_at, word FROM public_survey_runs WHERE token = $1`, [t1]);
assert.ok(run.completed_at);
assert.equal(run.word, 'Bravo');
ok('parcours public : source rangée, une réponse par question, fin et mot');

// 2. Source hors format : « direct ». Jeton inconnu, question inconnue, « autre » sans texte : refusés.
const t2 = (await one(`SELECT public_survey_start($1, $2) r`, [S, '<script>'])).r.token;
assert.equal((await one(`SELECT source FROM public_survey_runs WHERE token = $1`, [t2])).source, 'direct');
await assert.rejects(one(`SELECT public_survey_answer($1, 'motif', 'voyager', NULL)`, [id(9)]), /RUN_UNKNOWN/);
await assert.rejects(one(`SELECT public_survey_answer($1, 'mot_de_passe', 'x', NULL)`, [t2]), /QUESTION_UNKNOWN/);
await assert.rejects(one(`SELECT public_survey_answer($1, 'motif', 'autre', '   ')`, [t2]), /OTHER_TEXT_REQUIRED/);
await assert.rejects(one(`SELECT public_survey_complete($1, NULL)`, [t2]), /NO_ANSWER/);
await one(`SELECT public_survey_answer($1, 'motif', 'autre', $2)`, [t2, 'Par curiosité']);
assert.equal((await one(`SELECT other_text FROM public_survey_answers WHERE question = 'motif'`)).other_text, 'Par curiosité');
ok('source nettoyée, jeton, question et texte libre contrôlés');

// 3. Clôture : plus de parcours ni de réponse.
await db.exec(`UPDATE test_clock SET open = false`);
await assert.rejects(one(`SELECT public_survey_start($1, NULL)`, [S]), /SURVEY_CLOSED/);
await assert.rejects(one(`SELECT public_survey_answer($1, 'motif', 'voyager', NULL)`, [t2]), /SURVEY_CLOSED/);
await db.exec(`UPDATE test_clock SET open = true`);
ok('enquête close : parcours et réponses refusés');

// 4. Garde-fou : 300 parcours par heure au plus.
await db.exec(`INSERT INTO public_survey_runs (survey) SELECT '${S}' FROM generate_series(1, 298)`);
await assert.rejects(one(`SELECT public_survey_start($1, NULL)`, [S]), /SURVEY_BUSY/);
await db.exec(`DELETE FROM public_survey_runs WHERE token NOT IN ('${t1}', '${t2}')`);
ok('envoi automatique freiné à 300 parcours par heure');

// 5. Lecture de l'admin : réservée, membres avec profil réel, équipe repérée, public à part.
await db.exec(`
INSERT INTO profiles VALUES ('${admin}', 'sitter', 0), ('${owner}', 'owner', 0), ('${sitter}', 'sitter', 2);
INSERT INTO user_roles VALUES ('${admin}', 'admin');
INSERT INTO sits(user_id, published_at) VALUES ('${owner}', now());
INSERT INTO member_survey_runs(user_id, survey, completed_at) VALUES ('${admin}', '${S}', now()), ('${owner}', '${S}', now()), ('${sitter}', '${S}', NULL);
INSERT INTO member_survey_answers(user_id, survey, question, choice, role) VALUES ('${owner}', '${S}', 'service_2027', 'assurance', 'owner');
INSERT INTO mass_emails VALUES ('${id(7)}', '{"template_name":"enquete-premiers-membres"}'), ('${id(8)}', '{"template_name":"autre"}');
INSERT INTO mass_email_sends(mass_email_id, status) VALUES ('${id(7)}', 'delivered'), ('${id(7)}', 'sent'), ('${id(7)}', 'skipped'), ('${id(8)}', 'delivered');
`);
await as(owner);
await assert.rejects(one(`SELECT admin_survey_rows($1)`, [S]), /ADMIN_ONLY/);
await as(admin);
const rows = (await one(`SELECT admin_survey_rows($1) r`, [S])).r;
assert.equal(rows.members.length, 3);
assert.equal(rows.public.length, 2);
assert.equal(rows.invited, 2);
const byRole = (r, team) => rows.members.find((m) => m.role === r && m.team === team);
assert.equal(byRole('sitter', true).team, true);
assert.deepEqual([byRole('owner', false).has_published, byRole('owner', false).has_sat], [true, false]);
assert.deepEqual([byRole('sitter', false).has_published, byRole('sitter', false).has_sat, byRole('sitter', false).completed_at], [false, true, null]);
assert.equal(byRole('owner', false).answers.service_2027.choice, 'assurance');
assert.ok(!JSON.stringify(rows).includes(owner), 'aucun identifiant de membre dans la lecture');
assert.equal(rows.public.find((p) => p.source === 'facebook').answers.service_2027.choice, 'assurance');
ok('lecture admin : réservée, profil réel, équipe repérée, public à part, aucun identifiant');

console.log(`ENQ4 : ${passed.length} contrôles au vert`);
for (const p of passed) console.log(`  - ${p}`);
