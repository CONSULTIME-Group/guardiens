// Test SQL du lot ALP1 (25/12/2026) : le propriétaire choisit quand Alma revient.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
const db = new PGlite();
const u = (n) => `00000000-0000-0000-0000-0000000000${String(n).padStart(2, '0')}`;
const s = (n) => u(n).replace(/^0/, '1');
await db.exec(`
  CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role; CREATE SCHEMA auth;
  GRANT USAGE ON SCHEMA auth, public TO anon, authenticated, service_role;
  CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('fixture.uid', true), '')::uuid $$;
  CREATE TYPE public.app_role AS ENUM ('admin', 'user'); CREATE TYPE public.sit_status AS ENUM ('draft', 'published');
  CREATE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT false $$;
  CREATE TABLE public.feature_flags(key text PRIMARY KEY, enabled boolean NOT NULL DEFAULT false, description text);
  CREATE TABLE public.profiles(id uuid PRIMARY KEY, first_name text, email text, city text, account_status text DEFAULT 'active', last_seen_at timestamptz DEFAULT now());
  CREATE TABLE public.sits(id uuid PRIMARY KEY, user_id uuid, title text, city text, status public.sit_status DEFAULT 'draft', start_date date, end_date date, absence_reason text, sitter_expectations text, cover_photo_url text,
    created_at timestamptz DEFAULT now() - interval '5 days', updated_at timestamptz DEFAULT now() - interval '5 days', published_at timestamptz, unpublished_at timestamptz, last_unpublished_reason text);
  CREATE TABLE public.email_preferences(user_id uuid, product_emails boolean);
  CREATE TABLE public.suppressed_emails(email text);
  CREATE TABLE public.email_send_log(template_name text, recipient_email text, status text, metadata jsonb, created_at timestamptz DEFAULT now());
  INSERT INTO profiles(id, first_name, email) SELECT ('00000000-0000-0000-0000-0000000000' || lpad(n::text, 2, '0'))::uuid, 'M' || n, 'm' || n || '@x.fr' FROM generate_series(1, 4) n;
  INSERT INTO sits(id, user_id, title, start_date, end_date) SELECT ('10000000-0000-0000-0000-0000000000' || lpad(n::text, 2, '0'))::uuid, ('00000000-0000-0000-0000-0000000000' || lpad(n::text, 2, '0'))::uuid, 'Garde ' || n, current_date + 20, current_date + 30 FROM generate_series(1, 4) n;
`);
await db.exec(readFileSync(new URL('../drizzle/migrations/0261_bro1_rappel_brouillon.sql', import.meta.url), 'utf8'));
await db.exec(`INSERT INTO draft_reminder_replies(sit_id, answer, answered_at) VALUES ('${s(4)}', 'dates', now() - interval '2 days')`);
const sql = readFileSync(new URL('../drizzle/migrations/0268_alp1_alma_publie.sql', import.meta.url), 'utf8');
assert.equal(readFileSync(new URL('./db/a-appliquer/alp1.sql', import.meta.url), 'utf8'), sql);
await db.exec(sql); await db.exec(sql);
const as = async (role, q, p = [], uid = '') => { await db.exec(`SELECT set_config('fixture.uid', '${uid}', false); SET ROLE ${role}`); try { return (await db.query(q, p)).rows; } catch (e) { return e.message; } finally { await db.exec('RESET ROLE'); } };
const set = async (n, uid, a, d = null) => (await as('authenticated', 'SELECT draft_set_return($1, $2, $3) r', [s(n), a, d], uid))[0].r;
const row = async (n) => (await db.query(`SELECT answer, return_on - (now() AT TIME ZONE 'Europe/Paris')::date AS dans FROM draft_reminder_replies WHERE sit_id = '${s(n)}'`)).rows[0];

// Une réponse d'avant le lot garde son mois.
assert.deepEqual(await row(4), { answer: 'dates', dans: 28 });
// Le jour est calculé par la base ; on peut changer d'avis.
const r = await set(1, u(1), 'dates', 14);
assert.equal(r.state, 'saved'); assert.equal(r.emails, true); assert.match(r.return_on, /^\d{4}-\d{2}-\d{2}$/);
assert.deepEqual(await row(1), { answer: 'dates', dans: 14 });
await set(1, u(1), 'photo', 1);
assert.deepEqual(await row(1), { answer: 'photo', dans: 1 });
assert.equal((await set(1, u(1), 'solution')).return_on, null);
assert.deepEqual(await row(1), { answer: 'solution', dans: null });
// Le brouillon d'une autre personne, une annonce en ligne, un délai ou une réponse hors liste.
assert.equal((await set(2, u(1), 'dates', 14)).state, 'moved');
await db.exec(`UPDATE sits SET status = 'published' WHERE id = '${s(3)}'`);
assert.equal((await set(3, u(3), 'dates', 14)).state, 'moved');
for (const [a, d] of [['dates', 2], ['dates', null], ['autre', 14], [null, 14]]) assert.equal((await set(2, u(2), a, d)).state, 'invalid');
assert.match(await as('anon', `SELECT draft_set_return('${s(2)}', 'dates', 14)`), /permission denied/);
// Emails coupés : la réponse est gardée, l'écran ne promet rien.
await db.exec(`INSERT INTO email_preferences VALUES ('${u(2)}', false)`);
assert.equal((await set(2, u(2), 'dates', 14)).emails, false);
// Depuis l'email : un mois. Puis silence dans la vue d'ensemble jusqu'au jour dit.
const t = (await as('service_role', `SELECT draft_reply_token('${s(2)}') t`))[0].t;
assert.equal((await as('anon', 'SELECT draft_reminder_reply($1, $2) r', [t, 'dates']))[0].r.state, 'saved');
assert.deepEqual(await row(2), { answer: 'dates', dans: 30 });
const stale = async () => (await db.query('SELECT sit_id FROM detect_stale_drafts()')).rows.map((x) => x.sit_id);
assert.deepEqual(await stale(), []);
await db.exec(`UPDATE draft_reminder_replies SET return_on = current_date - 1 WHERE sit_id = '${s(2)}'`);
assert.deepEqual(await stale(), [s(2)]);
// Le drapeau arrive éteint, et une seconde application ne l'éteint pas.
await db.exec(`UPDATE feature_flags SET enabled = true`); await db.exec(sql);
assert.deepEqual((await db.query('SELECT key, enabled FROM feature_flags')).rows, [{ key: 'alma_publie', enabled: true }]);
console.log('ALP1 : le retour choisi, tout est juste');
