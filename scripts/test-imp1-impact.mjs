// Lot IMP1 : ce que les membres font dans les sept jours après un clic, et l'objectif d'un envoi à tous.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

const sql = readFileSync('scripts/db/a-appliquer/imp1.sql', 'utf8');
assert.equal(sql, readFileSync('drizzle/migrations/0300_imp1_impact_envois.sql', 'utf8'), 'les deux exemplaires sont identiques');
assert.doesNotMatch(sql, /[\u2013\u2014]/);
const u = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const db = new PGlite();
await db.exec(`
  CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role; CREATE SCHEMA auth;
  GRANT USAGE ON SCHEMA auth, public TO anon, authenticated, service_role;
  CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('fixture.uid', true), '')::uuid $$;
  CREATE TYPE public.app_role AS ENUM ('admin', 'user');
  CREATE TABLE user_roles(user_id uuid, role app_role);
  CREATE FUNCTION has_role(_user_id uuid, _role app_role) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER AS $$ SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role) $$;
  CREATE TABLE profiles(id uuid PRIMARY KEY, email text);
  CREATE TABLE email_send_log(template_name text, recipient_email text, status text DEFAULT 'sent', resend_id text, created_at timestamptz, delivered_at timestamptz, first_opened_at timestamptz, first_clicked_at timestamptz);
  CREATE TABLE mass_emails(id uuid PRIMARY KEY, subject text, segment text, status text DEFAULT 'done', filters jsonb DEFAULT '{}', created_at timestamptz);
  CREATE TABLE mass_email_sends(mass_email_id uuid, recipient_email text, resend_id text, sent_at timestamptz, delivered_at timestamptz, first_opened_at timestamptz, first_clicked_at timestamptz);
  CREATE TABLE applications(id uuid DEFAULT gen_random_uuid(), sitter_id uuid, created_at timestamptz);
  CREATE TABLE sits(id uuid DEFAULT gen_random_uuid(), user_id uuid, published_at timestamptz);
  CREATE TABLE messages(sender_id uuid, is_system boolean, created_at timestamptz);
  CREATE TABLE small_missions(user_id uuid, created_at timestamptz);
  CREATE TABLE small_mission_responses(responder_id uuid, created_at timestamptz);
  CREATE TABLE member_survey_runs(user_id uuid, started_at timestamptz);
  INSERT INTO profiles SELECT ('00000000-0000-4000-8000-' || lpad(n::text, 12, '0'))::uuid, 'M' || n || '@x.fr' FROM generate_series(1, 9) n;
  INSERT INTO user_roles VALUES ('${u(9)}', 'admin');
`);
await db.exec(sql); await db.exec(sql);

const mail = (tpl, n, sent, clicked = null, status = 'sent') => db.query('INSERT INTO email_send_log(template_name, recipient_email, status, created_at, delivered_at, first_opened_at, first_clicked_at) VALUES ($1, $2, $3, $4, $4, $5, $5)', [tpl, `m${n}@x.fr`, status, sent, clicked]);
const apply = (n, at) => db.query('INSERT INTO applications(sitter_id, created_at) VALUES ($1, $2)', [u(n), at]);
// Membre 1 : deux emails cliqués avant sa candidature, seul le dernier compte. Envoyé fin novembre, il compte encore.
await mail('digest', 1, '2026-12-01T08:00Z', '2026-12-01T09:00Z');
await mail('alerte', 1, '2026-11-30T08:00Z', '2026-12-02T09:00Z');
await apply(1, '2026-12-03T10:00Z');
// Membre 2 : clic trop vieux de huit jours. Membre 3 : candidature avant le clic. Membre 9 : équipe, hors de tout résultat.
await mail('digest', 2, '2026-12-01T08:00Z', '2026-12-01T09:00Z'); await apply(2, '2026-12-09T10:00Z');
await mail('digest', 3, '2026-12-05T08:00Z', '2026-12-05T09:00Z'); await apply(3, '2026-12-05T08:30Z');
await mail('digest', 9, '2026-12-05T08:00Z', '2026-12-05T09:00Z'); await apply(9, '2026-12-05T10:00Z');
await mail('digest', 4, '2026-12-05T08:00Z', null, 'suppressed');
// Bord du mois à l'heure de Paris : le 30 novembre à 23 h 30 UTC est déjà décembre.
await mail('digest', 4, '2026-11-30T23:30Z');
await mail('digest', 5, '2026-12-31T23:30Z');
// Annonce après l'accueil ; message, entraide, questionnaire comptés par membre.
await mail('accueil', 6, '2026-12-10T08:00Z', '2026-12-10T09:00Z');
await db.query('INSERT INTO sits(user_id, published_at) VALUES ($1, $2), ($3, $2), ($1, NULL)', [u(6), '2026-12-11T10:00Z', u(7)]);
await db.query(`INSERT INTO messages VALUES ($1, false, '2026-12-11T10:00Z'), ($1, NULL, '2026-12-12T10:00Z'), ($2, true, '2026-12-02T10:00Z')`, [u(6), u(1)]);
await db.query(`INSERT INTO small_mission_responses VALUES ($1, '2026-12-11T10:00Z')`, [u(6)]);
await db.query(`INSERT INTO member_survey_runs VALUES ($1, '2026-12-20T10:00Z')`, [u(6)]);
// Envois groupés : à gabarit (déjà dans le journal), écrit à la main (seulement dans mass_email_sends), de proximité (jamais compté deux fois).
await db.query(`INSERT INTO mass_emails(id, subject, segment, filters, created_at) VALUES ($1, 'Les clés', 'tous', '{"template_name":"cles"}', '2026-12-13'), ($2, 'Bonjour', 'proprios', '{}', '2026-12-14'), ($3, 'Garde', 'listing_proximity', '{}', '2026-12-15')`, [u(101), u(102), u(103)]);
await mail('cles', 7, '2026-12-13T08:00Z');
for (const [m, r] of [[101, 'a'], [102, 'b'], [103, 'c'], [102, null]]) await db.query(`INSERT INTO mass_email_sends VALUES ($1, 'm7@x.fr', $2, '2026-12-14T08:00Z', '2026-12-14T08:01Z', '2026-12-14T09:00Z', '2026-12-14T09:00Z')`, [u(m), r]);
await db.query(`INSERT INTO small_missions VALUES ($1, '2026-12-15T10:00Z')`, [u(7)]);

const as = async (role, uid, q) => { await db.exec(`SELECT set_config('fixture.uid', '${uid}', false); SET ROLE ${role}`); try { return (await db.query(q)).rows[0]; } catch (e) { return e.message; } finally { await db.exec('RESET ROLE'); } };
const read = async (month) => (await as('authenticated', u(9), `SELECT admin_email_impact('${month}') r`)).r;
const dec = await read('2026-12-17');
const row = (d, name) => d.current.emails.find((e) => e.name === name);
assert.equal(dec.month, '2026-12-01');
assert.equal(dec.first_month, '2026-11-01');
assert.deepEqual([dec.current.applications, dec.current.applications_after], [3, 1], 'sans l\'équipe, un seul après un clic de moins de sept jours');
assert.deepEqual([row(dec, 'alerte').sent, row(dec, 'alerte').apply, row(dec, 'alerte').apply_people], [0, 1, 1], 'au dernier email cliqué, même parti le mois d\'avant');
assert.equal(row(dec, 'digest').apply, 0);
assert.deepEqual([row(dec, 'digest').sent, row(dec, 'digest').clicked, row(dec, 'digest').visit], [5, 4, 3], 'un email non parti ne compte pas, l\'équipe ne compte pas dans les visites');
assert.deepEqual([dec.current.sits, dec.current.sits_after, row(dec, 'accueil').publish], [2, 1, 1]);
assert.deepEqual([row(dec, 'accueil').reply, row(dec, 'accueil').help, row(dec, 'accueil').survey, row(dec, 'digest').reply], [1, 1, 0, 0]);
assert.equal(row(dec, 'cles').sent, 1, 'un envoi à gabarit se compte une fois');
assert.deepEqual([row(dec, `mass:${u(102)}`).sent, row(dec, `mass:${u(102)}`).help], [1, 1], 'un envoi écrit à la main se compte aussi');
assert.ok(!row(dec, `mass:${u(103)}`));
assert.equal(dec.current.sent, dec.current.emails.reduce((n, e) => n + e.sent, 0));
assert.equal(dec.previous.sent, 1);
assert.ok(!('emails' in dec.previous));
assert.deepEqual(dec.groups.map((g) => [g.name, g.goal]), [['cles', null], [`mass:${u(102)}`, null]]);

const weeks = (await as('authenticated', u(9), `SELECT admin_email_impact_weeks('digest', '2026-11-15') r`)).r;
assert.deepEqual([weeks.length, weeks[0].week, weeks[0].email.sent, weeks.at(-1).week, weeks.at(-1).email], [6, '2026-11-30', 5, '2026-10-26', null]);

// L'objectif : posé par l'équipe, relu, une valeur inconnue refusée.
assert.equal((await as('authenticated', u(9), `SELECT admin_set_email_goal('cles', 'visit') n`)).n, 1);
assert.equal((await as('authenticated', u(9), `SELECT admin_set_email_goal('mass:${u(102)}', 'publish') n`)).n, 1);
assert.equal((await as('authenticated', u(9), `SELECT admin_set_email_goal('digest', 'visit') n`)).n, 0);
assert.match(await as('authenticated', u(9), `SELECT admin_set_email_goal('cles', 'vendre') n`), /mass_emails_goal_known/);
assert.deepEqual((await read('2026-12-01')).groups.map((g) => g.goal), ['visit', 'publish']);

for (const q of [`admin_email_impact('2026-12-01')`, `admin_email_impact_weeks('digest', '2026-12-01')`, `admin_set_email_goal('cles', 'visit')`]) {
  assert.equal(await as('authenticated', u(1), `SELECT ${q}`), 'ADMIN_ONLY', q);
  assert.match(await as('anon', '', `SELECT ${q}`), /permission denied/, q);
}
for (const q of [`email_impact_period(now(), now())`, `* FROM email_impact_sends(now(), now())`]) assert.match(await as('authenticated', u(9), `SELECT ${q}`), /permission denied/, q);
console.log('imp1 : ok');
