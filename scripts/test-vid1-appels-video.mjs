// Lot VID1 (migration 0235), sur Postgres local (PGlite).
// L'appel vidéo devient un rendez-vous : proposition avec un moment, réponse
// de l'invité (accepter, continuer par écrit, autre moment), une seule
// proposition vivante par conversation, salle ouverte de 10 minutes avant à
// une heure après, rappel une heure avant aux deux membres.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
const db = new PGlite();
const root = new URL('../', import.meta.url);
const mig = readFileSync(new URL('drizzle/migrations/0235_vid1_appels_video.sql', root), 'utf8');
const passed = [];
const ok = (name) => passed.push(name);

await db.exec(`
CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
CREATE SCHEMA auth;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
CREATE TABLE profiles(id uuid PRIMARY KEY, first_name text);
CREATE TABLE conversations(id uuid PRIMARY KEY, owner_id uuid, sitter_id uuid, updated_at timestamptz DEFAULT now());
CREATE TABLE messages(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), conversation_id uuid, sender_id uuid, content text,
  is_system boolean DEFAULT false, metadata jsonb, created_at timestamptz DEFAULT clock_timestamp());
CREATE TABLE notifications(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, type text, title text, body text, link text, actor_name text);
`);

const one = async (sql, p) => (await db.query(sql, p)).rows[0];
const as = (u) => db.exec(`SELECT set_config('request.jwt.claim.sub', '${u ?? ''}', false)`);
const id = (n) => `0000000${n}-0000-0000-0000-000000000000`;
const [annie, camille, paul] = [1, 2, 3].map(id);
const conv = 'c0000001-0000-0000-0000-000000000000';
await db.exec(`INSERT INTO profiles VALUES ('${annie}', 'Annie'), ('${camille}', 'Camille'), ('${paul}', 'Paul');
  INSERT INTO conversations(id, owner_id, sitter_id) VALUES ('${conv}', '${annie}', '${camille}');`);

const propose = async (u, slotSql, now = false, note = null) => {
  await as(u);
  return (await one(`SELECT video_call_propose($1, ${slotSql}, $2, $3) id`, [conv, now, note])).id;
};
const answer = async (u, call, a, slotSql = 'NULL', note = null) => {
  await as(u);
  return (await one(`SELECT video_call_answer($1, $2, ${slotSql}, $3) id`, [call, a, note])).id;
};
const call = (c) => one(`SELECT * FROM video_calls WHERE id = $1`, [c]);
const lastMsg = () => one(`SELECT * FROM messages ORDER BY created_at DESC LIMIT 1`);

await db.exec(mig.replace(/^(GRANT|REVOKE|COMMENT ON).*$/gm, ''));
await db.exec(mig.replace(/^(GRANT|REVOKE|COMMENT ON).*$/gm, ''));
ok('migration rejouable, sans pg_cron en local');

// 1. Libellé du moment en français, heure de Paris.
assert.equal((await one(`SELECT video_call_when_label('2026-12-18T17:00:00Z') l`)).l, 'vendredi 18 décembre à 18 h');
assert.equal((await one(`SELECT video_call_when_label('2027-07-04T07:30:00Z') l`)).l, 'dimanche 4 juillet à 9 h 30');
ok('moment écrit en français, heure de Paris, été comme hiver');

// 2. Proposition : un message au nom du membre, la carte porte l'appel.
const c1 = await propose(annie, "now() + interval '1 day'", false, 'Une vingtaine de minutes.');
let m = await lastMsg();
assert.equal(m.sender_id, annie);
assert.match(m.content, /^Je vous propose un appel vidéo .+ à \d+ h/);
assert.match(m.content, /Une vingtaine de minutes\.$/);
assert.deepEqual([m.metadata.kind, m.metadata.call_id], ['video_call', c1]);
assert.equal((await call(c1)).invitee_id, camille);
ok('proposition : message du membre, metadata video_call, invitée posée');

// 3. Tiers refusé, moment passé refusé, l'invité seul répond.
await assert.rejects(propose(paul, "now() + interval '1 day'"), /not_participant/);
await assert.rejects(propose(annie, "now() - interval '1 hour'"), /bad_slot/);
await assert.rejects(answer(annie, c1, 'accepted'), /not_invitee/);
ok('tiers, moment passé et réponse de l\'auteur refusés');

// 4. Autre moment : la proposition devient celle de Camille.
const c2 = await answer(camille, c1, 'other_time', "now() + interval '2 days'");
assert.equal((await call(c1)).status, 'rescheduled');
const r2 = await call(c2);
assert.deepEqual([r2.proposer_id, r2.invitee_id, r2.status], [camille, annie, 'proposed']);
ok('autre moment : nouvelle proposition de l\'invitée, l\'ancienne en rescheduled');

// 5. Acceptée : message de réponse, salle fermée avant l'heure.
await answer(annie, c2, 'accepted');
m = await lastMsg();
assert.deepEqual([m.metadata.kind, m.metadata.answer, m.sender_id], ['video_call_answer', 'accepted', annie]);
assert.match(m.content, /^J'accepte l'appel vidéo /);
await assert.rejects(answer(annie, c2, 'accepted'), /not_invitee|already_answered/);
await as(camille);
await assert.rejects(one(`SELECT * FROM video_call_room_context($1)`, [c2]), /too_early/);
ok('acceptée : réponse écrite, salle fermée plus de 10 minutes avant');

// 6. Salle ouverte autour du créneau, aux deux membres seulement.
await db.exec(`UPDATE video_calls SET slot_at = now() + interval '5 minutes' WHERE id = '${c2}'`);
await as(camille);
const ctx = await one(`SELECT * FROM video_call_room_context($1)`, [c2]);
assert.deepEqual([ctx.my_first_name, ctx.other_first_name], ['Camille', 'Annie']);
await as(paul);
await assert.rejects(one(`SELECT * FROM video_call_room_context($1)`, [c2]), /not_participant/);
await db.exec(`UPDATE video_calls SET slot_at = now() - interval '3 hours' WHERE id = '${c2}'`);
await as(annie);
await assert.rejects(one(`SELECT * FROM video_call_room_context($1)`, [c2]), /too_late/);
ok('salle : ouverte 10 minutes avant, fermée une heure après, membres seuls');

// 7. Une seule proposition vivante : la nouvelle remplace l'appel accepté à venir.
await db.exec(`UPDATE video_calls SET slot_at = now() + interval '1 day' WHERE id = '${c2}'`);
const c3 = await propose(annie, "now() + interval '3 days'");
assert.equal((await call(c2)).status, 'replaced');
assert.equal((await call(c3)).status, 'proposed');
ok('changer le moment : l\'appel accepté à venir est remplacé');

// 8. Continuer par écrit.
await answer(camille, c3, 'written');
assert.equal((await call(c3)).status, 'declined');
assert.match((await lastMsg()).content, /continuer par écrit/);
ok('continuer par écrit : declined et message aimable');

// 9. « Maintenant » : ouvert 30 minutes, expiré ensuite.
const c4 = await propose(camille, 'NULL', true);
assert.equal((await call(c4)).is_now, true);
assert.match((await lastMsg()).content, /maintenant, si vous êtes disponible/);
await db.exec(`UPDATE video_calls SET slot_at = now() - interval '31 minutes' WHERE id = '${c4}'`);
await assert.rejects(answer(annie, c4, 'accepted'), /expired/);
ok('maintenant : réponse possible 30 minutes, puis expirée');

// 10. Rappel une heure avant, une fois, aux deux membres.
const c5 = await propose(annie, "now() + interval '2 days'");
await answer(camille, c5, 'accepted');
await db.exec(`UPDATE video_calls SET slot_at = now() + interval '60 minutes' WHERE id = '${c5}'`);
assert.equal((await one(`SELECT video_call_send_reminders() n`)).n, 1);
assert.equal((await one(`SELECT video_call_send_reminders() n`)).n, 0);
const notes = (await db.query(`SELECT user_id, title, link FROM notifications WHERE type = 'video_call_reminder' ORDER BY user_id`)).rows;
assert.deepEqual(notes.map((n) => n.user_id), [annie, camille]);
assert.equal(notes[0].link, `/appel/${c5}`);
ok('rappel : une notification à chacun, une seule fois');

// 11. Plafond de propositions.
await as(paul);
for (let i = 0; i < 1; i++) { /* tiers : rien */ }
const before = (await one(`SELECT count(*)::int n FROM video_calls WHERE proposer_id = $1`, [annie])).n;
for (let i = before; i < 5; i++) await propose(annie, "now() + interval '1 day'");
await assert.rejects(propose(annie, "now() + interval '1 day'"), /too_many/);
ok('cinq propositions par membre et par conversation sur 24 heures');

console.log(`VID1 : ${passed.length} contrôles\n- ${passed.join('\n- ')}`);
