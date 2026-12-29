// Lot PAR1 (migration 0283), sur Postgres local (PGlite) : le filleul est rattaché à la création
// du compte, le parrain reçoit 10 points au profil rempli, une seule fois, 5 par an.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
const db = new PGlite();
const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const sql = read('drizzle/migrations/0283_par1_parrainage.sql');
assert.equal(sql, read('scripts/db/a-appliquer/par1.sql'), 'les deux exemplaires sont identiques');
const m0203 = read('drizzle/migrations/0203_cle1_registre.sql');
const award = m0203.slice(m0203.indexOf('CREATE OR REPLACE FUNCTION public.keys_award('));

await db.exec(`
CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
CREATE SCHEMA auth;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
CREATE TABLE auth.users(id uuid PRIMARY KEY, raw_user_meta_data jsonb DEFAULT '{}', email_confirmed_at timestamptz);
CREATE TABLE profiles(id uuid PRIMARY KEY, first_name text, account_status text DEFAULT 'active', profile_completion int DEFAULT 0,
  referral_code text DEFAULT substr(replace(gen_random_uuid()::text, '-', ''), 1, 8), referred_by uuid, created_at timestamptz DEFAULT now());
CREATE FUNCTION guard() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN
  IF NEW.referred_by IS DISTINCT FROM OLD.referred_by AND coalesce(current_setting('app.allow_internal_profile_update', true), '') <> 'on' THEN
    RAISE EXCEPTION 'champ sensible'; END IF; RETURN NEW; END $$;
CREATE TRIGGER guard BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION guard();
CREATE FUNCTION handle_new_user() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN INSERT INTO public.profiles(id) VALUES (NEW.id); RETURN NEW; END $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION handle_new_user();
CREATE TABLE referrals(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), referrer_id uuid, referred_id uuid UNIQUE, status text, created_at timestamptz DEFAULT now());
CREATE TABLE badge_attributions(badge_id text, user_id uuid, giver_id uuid, sit_id uuid, is_manual boolean);
CREATE TABLE sits(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, status text, published_at timestamptz);
CREATE TABLE applications(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), sit_id uuid, sitter_id uuid, status text);
CREATE TABLE keys_actions(code text PRIMARY KEY, famille text, libelle text, points int, points_min int, points_max int,
  cap_count int, cap_period text, is_fact boolean, confirme_par text, active boolean, updated_at timestamptz DEFAULT now());
CREATE TABLE keys_quests(code text PRIMARY KEY, completion_actions text[]);
INSERT INTO keys_quests VALUES ('parrainage', ARRAY['parrainage']);
CREATE TABLE keys_ledger(id bigserial, user_id uuid, action_code text REFERENCES keys_actions(code), points int, source_table text, source_id uuid,
  group_id uuid, occurred_at timestamptz, origin text, reverses_id bigint);
CREATE UNIQUE INDEX ON keys_ledger (action_code, user_id, source_id) WHERE reverses_id IS NULL;
CREATE FUNCTION keys_is_excluded(p uuid) RETURNS boolean LANGUAGE sql AS $$ SELECT false $$;
CREATE TABLE errors(m text);
CREATE FUNCTION keys_log_error(a text, b text, c text, d jsonb DEFAULT '{}', e text DEFAULT 'error') RETURNS void LANGUAGE sql AS $$ INSERT INTO errors VALUES (c) $$;
CREATE FUNCTION keys_backfill(a timestamptz, b text) RETURNS jsonb LANGUAGE sql AS $$ SELECT '{"origin":"daily"}'::jsonb $$;
CREATE FUNCTION keys_daily() RETURNS jsonb LANGUAGE sql AS $$ SELECT '{}'::jsonb $$;
CREATE FUNCTION link_referral(p_code text) RETURNS jsonb LANGUAGE sql AS $$ SELECT '{}'::jsonb $$;
`);
await db.exec(award.slice(0, award.indexOf('$function$;', award.indexOf('AS $function$')) + '$function$;'.length));
await db.exec(sql);
await db.exec(sql);

const id = (n) => `00000000-0000-0000-0000-${String(n).padStart(12, '0')}`;
const one = async (q, p = []) => Object.values((await db.query(q, p)).rows[0])[0];
const signup = (n, code) => db.query('INSERT INTO auth.users(id, raw_user_meta_data) VALUES ($1,$2)', [id(n), code ? { referral_code: code } : {}]);
const as = (n) => db.query(`SELECT set_config('request.jwt.claim.sub', $1, false)`, [n ? id(n) : '']);
const link = (code) => one('SELECT link_referral($1)', [code]);
const points = () => one('SELECT coalesce(sum(points),0)::int FROM keys_ledger WHERE user_id=$1', [id(1)]);

await signup(1);
await db.query(`UPDATE profiles SET referral_code='abcd1234', first_name='Sylvie', created_at=now()-interval '60 days' WHERE id=$1`, [id(1)]);

// Email : rattaché à la création du compte, sans session, casse ignorée.
await signup(2, 'ABCD1234');
assert.equal(await one('SELECT referred_by FROM profiles WHERE id=$1', [id(2)]), id(1));
assert.equal(await one('SELECT count(*)::int FROM referrals'), 1);
// Un code inconnu, une panne : le compte se crée quand même.
await signup(3, 'inconnu1');
await db.exec('ALTER TABLE referrals RENAME TO r2');
await signup(4, 'abcd1234');
await db.exec('ALTER TABLE r2 RENAME TO referrals');
assert.equal(await one('SELECT count(*)::int FROM profiles'), 4);
assert.equal(await one('SELECT referred_by FROM profiles WHERE id=$1', [id(4)]), null, 'panne : aucun rattachement à moitié');
assert.equal(await one('SELECT count(*)::int FROM errors'), 1);
// La garde du profil est refermée après le rattachement.
await assert.rejects(db.query('UPDATE profiles SET referred_by=$1 WHERE id=$2', [id(1), id(3)]), /champ sensible/);

// Google : le membre connecté se rattache, une fois ; refus attendus.
await as(null); assert.equal((await link('abcd1234')).raison, 'non_authentifie');
await as(3); assert.equal((await link('abcd1234')).ok, true); assert.equal((await link('abcd1234')).raison, 'deja_rattache');
await signup(5); await db.query(`UPDATE profiles SET created_at=now()-interval '3 days' WHERE id=$1`, [id(5)]);
await as(5); assert.equal((await link('abcd1234')).raison, 'compte_ancien');
await signup(6); const own = await one('SELECT referral_code FROM profiles WHERE id=$1', [id(6)]);
await as(6); assert.equal((await link(own)).raison, 'auto_parrainage');

// Points : email confirmé ET profil à 60 %, une seule fois.
const daily = () => db.query('SELECT keys_daily()');
await daily(); assert.equal(await points(), 0);
await db.query('UPDATE profiles SET profile_completion=60 WHERE id=$1', [id(2)]);
await daily(); assert.equal(await points(), 0, 'email à confirmer');
await db.query('UPDATE auth.users SET email_confirmed_at=now() WHERE id=$1', [id(2)]);
await daily(); await daily(); assert.equal(await points(), 10);

// Page du parrain.
await db.query(`UPDATE profiles SET first_name='Claire' WHERE id=$1`, [id(2)]);
await as(1); let mine = await one('SELECT my_referrals()');
assert.equal(mine.code, 'abcd1234');
assert.deepEqual(mine.referrals.find((r) => r.first_name === 'Claire'), { first_name: 'Claire', step: 'profil', points: 10 });
assert.deepEqual(mine.referrals.find((r) => r.first_name === null), { first_name: null, step: 'inscrit', points: 0 });
await db.query(`INSERT INTO sits(user_id,status,published_at) VALUES ($1,'published',now())`, [id(2)]);
mine = await one('SELECT my_referrals()');
assert.equal(mine.referrals.find((r) => r.first_name === 'Claire').step, 'actif');
await as(2); assert.deepEqual((await one('SELECT my_referrals()')).referrals, []);
await as(null); await assert.rejects(db.query('SELECT my_referrals()'), /AUTH_REQUIRED/);

// Plafond : 5 filleuls récompensés par an.
for (let n = 10; n < 17; n++) {
  await signup(n, 'abcd1234');
  await db.query('UPDATE profiles SET profile_completion=80 WHERE id=$1', [id(n)]);
  await db.query('UPDATE auth.users SET email_confirmed_at=now() WHERE id=$1', [id(n)]);
}
await daily(); assert.equal(await points(), 50);
assert.deepEqual(await one('SELECT completion_actions FROM keys_quests'), ['parrainage', 'parrainage_profil']);
assert.equal(await one(`SELECT has_function_privilege('authenticated','referral_attach(uuid,text)','EXECUTE')`), false);
assert.equal(await one(`SELECT has_function_privilege('anon','my_referrals()','EXECUTE')`), false);
console.log('PAR1 : rattachement par email et par Google, 10 points une fois, plafond tenu, suivi du parrain, migration rejouable.');
