// Lot TDB2 (migration 0270), sur Postgres local (PGlite) : les signaux d'une annonce se lisent sans rien
// dire de qui a regardé, et le nombre de gardiens prévenus reste au propriétaire.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
const db = new PGlite();
const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const sql = read('drizzle/migrations/0270_tdb2_signaux_annonce.sql');
assert.equal(sql, read('scripts/db/a-appliquer/tdb2.sql'), 'les deux exemplaires sont identiques');
await db.exec(`
CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
CREATE SCHEMA auth; CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('t.uid', true),'')::uuid $$;
CREATE TABLE sits(id uuid PRIMARY KEY, user_id uuid, status text, hidden_at timestamptz, moderation_hidden_at timestamptz);
CREATE TABLE applications(id serial, sit_id uuid);
CREATE TABLE analytics_events(event_type text, user_id uuid, metadata jsonb, created_at timestamptz DEFAULT now());
CREATE TABLE sit_notification_log(user_id uuid, sit_ids uuid[], status text);
`);
await db.exec(sql); await db.exec(sql);
const u = (n) => `00000000-0000-0000-0000-00000000000${n}`;
const [owner, a, b, pub, draft, hidden] = [1, 2, 3, 4, 5, 6].map(u);
await db.exec(`INSERT INTO sits VALUES ('${pub}','${owner}','published'), ('${draft}','${owner}','draft'), ('${hidden}','${owner}','published');
UPDATE sits SET hidden_at=now() WHERE id='${hidden}';`);
const view = (who, days) => db.query(`INSERT INTO analytics_events VALUES ('sit_view',$1,jsonb_build_object('sit_id',$2::text), now()-make_interval(days=>$3))`, [who, pub, days]);
await view(owner, 0); await view(a, 1); await view(a, 1); await view(b, 20); await view(null, 2);
await db.exec(`INSERT INTO sit_notification_log VALUES ('${a}','{${pub}}','claimed'),('${a}','{${pub}}','claimed'),('${b}','{${pub}}','released')`);
const as = async (who, ids) => { await db.query(`SELECT set_config('t.uid',$1,false)`, [who ?? '']); return (await db.query('SELECT * FROM home_sit_signals($1::uuid[]) ORDER BY sit_id', [ids])).rows; };
assert.deepEqual(await as(a, [pub, draft, hidden]), [{ sit_id: pub, views_7d: 3, members: 2, no_application: true, notified: null }]);
const mine = await as(owner, [pub, draft, hidden]);
assert.equal(mine.length, 3); assert.equal(mine[0].notified, 1);
assert.deepEqual(await as(null, [pub]), []);
await db.exec(`INSERT INTO applications(sit_id) VALUES ('${pub}')`);
assert.equal((await as(a, [pub]))[0].no_application, false);
const priv = (r) => db.query(`SELECT has_function_privilege($1,'public.home_sit_signals(uuid[])','EXECUTE') ok`, [r]).then((x) => x.rows[0].ok);
assert.equal(await priv('anon'), false); assert.equal(await priv('authenticated'), true);
console.log('TDB2 : vues hors propriétaire, brouillon et annonce masquée tus, prévenus réservés au propriétaire, visiteur exclu.');
