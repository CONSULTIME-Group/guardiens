// Test SQL du lot BRO1 (24/12/2026) : réponse au second rappel de brouillon, silence promis.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
const db = new PGlite();
const u = (n) => `00000000-0000-0000-0000-0000000000${String(n).padStart(2, '0')}`;
await db.exec(`
  CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role; CREATE SCHEMA auth;
  GRANT USAGE ON SCHEMA auth, public TO anon, authenticated, service_role;
  CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('fixture.uid', true), '')::uuid $$;
  CREATE TYPE public.app_role AS ENUM ('admin', 'user'); CREATE TYPE public.sit_status AS ENUM ('draft', 'published');
  CREATE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT _user_id = '${u(99)}' $$;
  CREATE TABLE public.profiles(id uuid PRIMARY KEY, first_name text, email text, city text, account_status text DEFAULT 'active', last_seen_at timestamptz DEFAULT now());
  CREATE TABLE public.sits(id uuid PRIMARY KEY, user_id uuid, title text, city text, status public.sit_status DEFAULT 'draft', start_date date, end_date date, absence_reason text, sitter_expectations text, cover_photo_url text,
    created_at timestamptz DEFAULT now() - interval '5 days', updated_at timestamptz DEFAULT now() - interval '5 days', published_at timestamptz, unpublished_at timestamptz, last_unpublished_reason text);
  CREATE TABLE public.email_preferences(user_id uuid, product_emails boolean);
  CREATE TABLE public.suppressed_emails(email text);
  CREATE TABLE public.email_send_log(template_name text, recipient_email text, status text, metadata jsonb, created_at timestamptz DEFAULT now());
  INSERT INTO profiles(id, first_name, email) SELECT ('00000000-0000-0000-0000-0000000000' || lpad(n::text, 2, '0'))::uuid, 'M' || n, 'm' || n || '@x.fr' FROM generate_series(1, 5) n;
  INSERT INTO sits(id, user_id, title, start_date, end_date, absence_reason, sitter_expectations)
    SELECT ('10000000-0000-0000-0000-0000000000' || lpad(n::text, 2, '0'))::uuid, ('00000000-0000-0000-0000-0000000000' || lpad(n::text, 2, '0'))::uuid, 'Garde ' || n, current_date + 20, current_date + 30, repeat('a', 20), repeat('b', 20) FROM generate_series(1, 5) n;
`);
const s = (n) => u(n).replace(/^0/, '1');
const sql = readFileSync(new URL('../drizzle/migrations/0261_bro1_rappel_brouillon.sql', import.meta.url), 'utf8');
assert.equal(readFileSync(new URL('./db/a-appliquer/bro1.sql', import.meta.url), 'utf8'), sql);
await db.exec(sql); await db.exec(sql);
const as = async (role, q, p = [], uid = '') => { await db.exec(`SELECT set_config('fixture.uid', '${uid}', false); SET ROLE ${role}`); try { return (await db.query(q, p)).rows; } catch (e) { return e.message; } finally { await db.exec('RESET ROLE'); } };
const reply = async (t, a = null) => (await as('anon', 'SELECT draft_reminder_reply($1, $2) r', [t, a]))[0].r;
const ids = async (q) => (await db.query(q)).rows.map((r) => Object.values(r)[0]);

// Le jeton : réservé au service, gardé sous forme d'empreinte.
assert.match(await as('anon', `SELECT draft_reply_token('${s(1)}')`), /permission denied/);
assert.match(await as('authenticated', `SELECT draft_reply_token('${s(1)}')`), /permission denied/);
const t1 = (await as('service_role', `SELECT draft_reply_token('${s(1)}') t`))[0].t;
assert.match(t1, /^[0-9a-f]{64}$/);
assert.equal((await db.query('SELECT count(*)::int n FROM draft_reply_tokens WHERE token_hash = $1', [t1])).rows[0].n, 0);

// Ouvrir la page n'enregistre rien ; confirmer enregistre ; on peut changer d'avis.
assert.deepEqual(await reply(t1), { state: 'open', sit_id: s(1), title: 'Garde 1', first_name: 'M1' });
assert.equal((await db.query('SELECT count(*)::int n FROM draft_reminder_replies')).rows[0].n, 0);
assert.equal((await reply(t1, 'dates')).state, 'saved');
assert.equal((await reply(t1, 'solution')).state, 'saved');
assert.deepEqual(await ids('SELECT answer FROM draft_reminder_replies'), ['solution']);
assert.equal((await reply(t1, 'autre')).state, 'invalid');
for (const bad of ['', 'x', 'f'.repeat(64)]) assert.equal((await reply(bad)).state, 'invalid');

// Jeton périmé, annonce publiée, compte fermé.
const t2 = (await as('service_role', `SELECT draft_reply_token('${s(2)}') t`))[0].t;
await db.exec(`UPDATE draft_reply_tokens SET created_at = now() - interval '61 days' WHERE sit_id = '${s(2)}'`);
assert.equal((await reply(t2, 'dates')).state, 'invalid');
const t3 = (await as('service_role', `SELECT draft_reply_token('${s(3)}') t`))[0].t;
assert.equal((await db.query(`SELECT count(*)::int n FROM draft_reply_tokens WHERE sit_id = '${s(2)}'`)).rows[0].n, 0);
await db.exec(`UPDATE sits SET status = 'published' WHERE id = '${s(3)}'`);
assert.equal((await reply(t3, 'dates')).state, 'moved');
await db.exec(`UPDATE profiles SET account_status = 'suspended' WHERE id = '${u(1)}'`);
assert.equal((await reply(t1)).state, 'invalid');
await db.exec(`UPDATE profiles SET account_status = 'active' WHERE id = '${u(1)}'`);

// Les réponses : lues par l'équipe seule, jamais écrites depuis le navigateur.
assert.match(await as('anon', 'SELECT * FROM draft_reminder_replies'), /permission denied/);
assert.equal((await as('authenticated', 'SELECT * FROM draft_reminder_replies', [], u(1))).length, 0);
assert.equal((await as('authenticated', 'SELECT * FROM draft_reminder_replies', [], u(99))).length, 1);
assert.match(await as('authenticated', `INSERT INTO draft_reminder_replies(sit_id, answer) VALUES ('${s(4)}', 'dates')`, [], u(4)), /permission denied/);

// « Presque prêt » : ni après une réponse, ni après un rappel.
await db.exec(`INSERT INTO email_send_log VALUES ('sit-draft-reminder', 'm4@x.fr', 'sent', '{"sit_id":"${s(4)}"}', now() - interval '40 days')`);
assert.deepEqual((await ids('SELECT id FROM detect_almost_ready_drafts()')).sort(), [s(2), s(5)]);
// Vue d'ensemble : « solution » pour de bon, « dates » pendant 30 jours.
assert.deepEqual((await ids('SELECT sit_id FROM detect_stale_drafts()')).sort(), [s(2), s(4), s(5)]);
await db.exec(`UPDATE draft_reminder_replies SET answer = 'dates', answered_at = now() - interval '31 days'`);
assert.deepEqual((await ids('SELECT sit_id FROM detect_stale_drafts()')).sort(), [s(1), s(2), s(4), s(5)]);
console.log('BRO1 : réponses au rappel de brouillon, tout est juste');
