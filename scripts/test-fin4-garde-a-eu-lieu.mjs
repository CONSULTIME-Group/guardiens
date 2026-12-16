// Lot FIN4 (migration 0232), sur Postgres local (PGlite).
// « La garde a bien eu lieu ? » : points garde_realisee chacun à sa réponse
// ou à son avis ; annulée = garde en cancelled (sauf si l'autre a confirmé :
// signal à l'équipe) ; reportée = dates proposées puis confirmées par l'autre ;
// sans réponse, aucun point (même par le filet de nuit keys_sit_completed).
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
const db = new PGlite();
const root = new URL('../', import.meta.url);
const m0232 = readFileSync(new URL('drizzle/migrations/0232_fin4_garde_a_eu_lieu.sql', root), 'utf8');
const passed = [];
const ok = (name) => passed.push(name);

await db.exec(`
CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
CREATE SCHEMA auth;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
CREATE TYPE sit_status AS ENUM ('draft','published','confirmed','in_progress','completed','cancelled','archived','expired');
CREATE TABLE profiles(id uuid PRIMARY KEY, first_name text);
CREATE TABLE sits(id uuid PRIMARY KEY, user_id uuid, title text, status sit_status, start_date date, end_date date,
  cancelled_at timestamptz, cancelled_by uuid, cancellation_reason text);
CREATE TABLE applications(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), sit_id uuid, sitter_id uuid, status text);
CREATE TABLE reviews(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), sit_id uuid, reviewer_id uuid, reviewee_id uuid,
  review_type text DEFAULT 'garde', overall_rating int);
CREATE TABLE notifications(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, type text, title text, body text, link text, actor_name text);
CREATE TABLE admin_signals(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), signal_type text, severity text, entity_type text, entity_id uuid, metadata jsonb);
CREATE TABLE keys_ledger(user_id uuid, action_code text, source_id uuid, origin text, PRIMARY KEY (action_code, user_id, source_id));
CREATE FUNCTION keys_award(p_user uuid, p_action text, p_source_table text, p_source_id uuid, p_occurred_at timestamptz DEFAULT now(),
  p_group_id uuid DEFAULT NULL, p_points int DEFAULT NULL, p_origin text DEFAULT 'live') RETURNS int LANGUAGE plpgsql AS $$
BEGIN
  INSERT INTO keys_ledger VALUES (p_user, p_action, p_source_id, p_origin) ON CONFLICT DO NOTHING;
  IF FOUND THEN RETURN 30; END IF; RETURN 0;
END $$;
CREATE TABLE errors(where_ text, msg text);
CREATE FUNCTION keys_log_error(p_where text, p_state text, p_message text, p_context jsonb DEFAULT '{}'::jsonb, p_severity text DEFAULT 'error')
  RETURNS void LANGUAGE sql AS $$ INSERT INTO errors VALUES (p_where, p_message) $$;
`);

const one = async (sql, p) => (await db.query(sql, p)).rows[0];
const as = (u) => db.exec(`SELECT set_config('request.jwt.claim.sub', '${u ?? ''}', false)`);
const id = (n) => `0000000${n}-0000-0000-0000-000000000000`;
const sid = (n) => `5000000${n}-0000-0000-0000-000000000000`;
const [owner, sitter, other] = [1, 2, 3].map(id);
await db.exec(`INSERT INTO profiles VALUES ('${owner}', 'Emma'), ('${sitter}', 'Maria'), ('${other}', 'Paul');`);
const newSit = async (n, status = 'completed') => {
  await db.exec(`INSERT INTO sits(id, user_id, title, status, start_date, end_date)
    VALUES ('${sid(n)}', '${owner}', 'Garde ${n}', '${status}', current_date - 10, current_date - 2);
    INSERT INTO applications(sit_id, sitter_id, status) VALUES ('${sid(n)}', '${sitter}', 'accepted');`);
  return sid(n);
};
const pts = async (u, s) => (await one(`SELECT count(*)::int n FROM keys_ledger WHERE user_id = $1 AND source_id = $2 AND action_code = 'garde_realisee'`, [u, s])).n;
const answer = async (u, s, a, d1 = null, d2 = null) => {
  await as(u);
  return (await one(`SELECT answer_sit_end_check($1, $2, $3::date, $4::date) r`, [s, a, d1, d2])).r;
};

await db.exec(m0232.replace(/^(GRANT|REVOKE|COMMENT ON).*$/gm, ''));
await db.exec(m0232.replace(/^(GRANT|REVOKE|COMMENT ON).*$/gm, ''));
ok('migration rejouable');

// 1. Sans réponse : aucun point, même par le filet de nuit.
const s1 = await newSit(1);
await db.exec(`SELECT keys_sit_completed('${s1}', '${owner}', now(), 'daily')`);
assert.equal(await pts(owner, s1) + await pts(sitter, s1), 0);
ok('sans réponse ni avis : aucun point, filet de nuit compris');

// 2. Chacun à sa réponse.
assert.equal((await answer(sitter, s1, 'happened')).state, 'happened');
assert.equal(await pts(sitter, s1), 1);
assert.equal(await pts(owner, s1), 0);
await db.exec(`SELECT keys_sit_completed('${s1}', '${owner}', now(), 'daily')`);
assert.equal(await pts(owner, s1), 0);
ok('« oui » du gardien : ses points seulement');

// 3. L'avis vaut « oui » pour son auteur.
await db.exec(`INSERT INTO reviews(sit_id, reviewer_id, reviewee_id) VALUES ('${s1}', '${owner}', '${sitter}')`);
assert.equal(await pts(owner, s1), 1);
assert.equal((await one(`SELECT answer FROM sit_end_checks WHERE sit_id = $1 AND user_id = $2`, [s1, owner])).answer, 'happened');
ok('avis déposé : points de son auteur et réponse happened posée');

// 4. Annulée avant toute confirmation : garde annulée, sans compter contre personne.
const s2 = await newSit(2);
assert.equal((await answer(owner, s2, 'cancelled')).state, 'cancelled');
const c2 = await one(`SELECT status::text, cancelled_by, cancellation_reason FROM sits WHERE id = $1`, [s2]);
assert.deepEqual([c2.status, c2.cancelled_by, c2.cancellation_reason], ['cancelled', null, 'garde_non_realisee']);
assert.equal((await one(`SELECT count(*)::int n FROM notifications WHERE user_id = $1 AND type = 'sit_cancelled'`, [sitter])).n, 1);
assert.equal(await pts(owner, s2) + await pts(sitter, s2), 0);
ok('annulée : garde en cancelled, cancelled_by nul, l\'autre membre prévenu');

// 5. Annulée après le « oui » de l'autre : signal à l'équipe, garde intacte.
const s3 = await newSit(3);
await answer(sitter, s3, 'happened');
assert.equal((await answer(owner, s3, 'cancelled')).state, 'disputed');
assert.equal((await one(`SELECT status::text s FROM sits WHERE id = $1`, [s3])).s, 'completed');
assert.equal((await one(`SELECT count(*)::int n FROM admin_signals WHERE signal_type = 'garde_annulee_contestee' AND entity_id = $1`, [s3])).n, 1);
ok('annulée contre un « oui » : signal garde_annulee_contestee, garde inchangée');

// 6. Report : proposé, confirmé par l'autre, garde repartie.
const s4 = await newSit(4);
await assert.rejects(answer(owner, s4, 'postponed', '2020-01-01', '2020-01-05'), /bad_dates/);
await answer(owner, s4, 'postponed', '2099-07-12', '2099-07-26');
assert.equal((await one(`SELECT count(*)::int n FROM notifications WHERE user_id = $1 AND type = 'sit_postponed'`, [sitter])).n, 1);
await assert.rejects(answer(owner, s4, 'postponed_confirm'), /no_pending_postponement/);
assert.equal((await answer(sitter, s4, 'postponed_confirm')).state, 'rescheduled');
const r4 = await one(`SELECT status::text s, start_date::text a, end_date::text b FROM sits WHERE id = $1`, [s4]);
assert.deepEqual([r4.s, r4.a, r4.b], ['confirmed', '2099-07-12', '2099-07-26']);
assert.equal((await one(`SELECT count(*)::int n FROM sit_end_checks WHERE sit_id = $1`, [s4])).n, 0);
await assert.rejects(answer(owner, s4, 'happened'), /sit_not_ended/);
ok('reportée : dates à venir, confirmées par l\'autre, garde repartie en confirmed, réponses effacées');

// 7. Un « oui » retire le report proposé par l'autre.
const s5 = await newSit(5);
await answer(sitter, s5, 'postponed', '2099-01-02', '2099-01-04');
await answer(owner, s5, 'happened');
assert.equal((await one(`SELECT count(*)::int n FROM sit_end_checks WHERE sit_id = $1 AND answer = 'postponed'`, [s5])).n, 0);
ok('« oui » de l\'autre : le report en attente est retiré');

// 8. Garde déjà notée : report refusé ; tiers refusé.
await assert.rejects(answer(sitter, s1, 'postponed', '2099-01-02', '2099-01-04'), /already_reviewed/);
await assert.rejects(answer(other, s5, 'happened'), /not_party/);
await as(null);
await assert.rejects(db.query(`SELECT answer_sit_end_check($1, 'happened')`, [s5]), /not_authenticated/);
ok('report refusé après un avis, réponse refusée à un tiers et à un visiteur');

assert.equal((await one(`SELECT count(*)::int n FROM errors`)).n, 0);
console.log(`FIN4 : ${passed.length} contrôles\n- ${passed.join('\n- ')}`);
