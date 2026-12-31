// Test SQL du lot PER5 (31/12/2026) : l'envie en attente reste à l'écran, et ce qui manque est dit.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const root = new URL('../', import.meta.url);
const read = (f) => readFileSync(new URL(f, root), 'utf8');
const per4 = read('scripts/test-per4-groupe.mjs');
// Socle : celui du lot PER4, jusqu'à la pose de sa migration.
const socle = per4.slice(per4.indexOf("const { PGlite }"), per4.indexOf('passed.push('))
  .replace("new URL('../', import.meta.url)", 'root0').replace(/const read = .*\n/, '');
const AsyncFunction = (async () => {}).constructor;
const db = await new AsyncFunction('assert', 'read', 'root0', 'load', `${socle.replace("await import(process.env.PGLITE_MODULE || '@electric-sql/pglite')", 'await load()')}\nreturn db;`)(
  assert, read, root, () => import(process.env.PGLITE_MODULE || '@electric-sql/pglite'));
const mig = read('drizzle/migrations/0306_per5_chemin.sql');
assert.equal(mig, read('scripts/db/a-appliquer/per5.sql'), 'les deux copies de la migration diffèrent');
await db.exec(mig); await db.exec(mig);

const one = async (sql, p = []) => (await db.query(sql, p)).rows[0];
const rpc = async (u, call, p = []) => { await db.exec(`SELECT set_config('fixture.uid', '${u}', false)`); return (await one(`SELECT public.${call} AS r`, p)).r; };
const idea = (u) => rpc(u, 'perron_idea()');
const U = (n) => `00000000-0000-0000-0000-00000000000${n}`;
const [INES, LOIC, NADIA, PAUL, RITA] = [1, 2, 3, 4, 5].map(U);
const add = async (id, lat, lng, city, tastes) => {
  await db.query(`INSERT INTO public.profiles(id, first_name, email, city, latitude, longitude) VALUES ($1,'X',$2,$3,$4,$5)`, [id, `${id}@x.fr`, city, lat, lng]);
  await db.query('INSERT INTO auth.users VALUES ($1,$2)', [id, `${id}@x.fr`]);
  await db.query('INSERT INTO public.sitter_profiles VALUES ($1,$2)', [id, tastes]);
};
await db.exec(`INSERT INTO public.feature_flags(key, enabled) VALUES ('perrons', true) ON CONFLICT (key) DO UPDATE SET enabled = true`);
await add(INES, 45.76, 4.84, 'Lyon', ['Randonnée', 'Lecture']);
await add(LOIC, 45.76, 4.84, 'Lyon', ['Randonnée', 'Lecture', 'Yoga']);
await add(NADIA, 45.76, 4.84, 'Lyon', ['Ski']);
await add(PAUL, null, null, null, ['Randonnée']);
await add(RITA, 44.52, 3.5, 'Mende', ['Randonnée']);
await db.exec('UPDATE public.profiles SET last_seen_at = now()');

// 1. Ce qui manque est dit.
assert.deepEqual(await idea(NADIA), { state: 'none', why: 'tastes' });
assert.deepEqual(await idea(PAUL), { state: 'none', why: 'place' });
// 2. Personne autour : la question se pose quand même.
let i = await idea(RITA); assert.deepEqual([i.state, i.activity, i.others], ['ask', 'randonnee', 0]);
await rpc(RITA, 'perron_decline($1,$2)', [i.activity, i.month]); assert.deepEqual(await idea(RITA), { state: 'none', why: 'done' });
// 3. Après un oui, l'envie reste, avec l'idée suivante à côté.
i = await idea(INES); assert.deepEqual([i.state, i.others], ['ask', 1]); const first = i.activity;
await rpc(INES, 'perron_say_yes($1,$2,$3)', [i.category, i.activity, i.month]);
i = await idea(INES); assert.deepEqual([i.state, i.activity, i.next.state], ['waiting', first, 'ask']); assert.notEqual(i.next.activity, first);
await rpc(INES, 'perron_decline($1,$2)', [i.next.activity, i.next.month]);
i = await idea(INES); assert.equal(i.state, 'waiting'); assert.equal(i.next, undefined);
const l = await idea(LOIC);
// 4. La deuxième personne forme le groupe : il passe devant tout.
const cat = first === 'lecture' ? 'culture' : 'balades';
const r = await rpc(LOIC, 'perron_say_yes($1,$2,$3)', [cat, first, l.month]); assert.equal(r.state, 'opened');
for (const u of [INES, LOIC]) { i = await idea(u); assert.deepEqual([i.state, i.needs_me, i.turn, i.next], ['room', true, 'days', undefined]); }
await db.query('UPDATE public.perrons SET offered_id = $1 WHERE id = $2', [LOIC, i.perron]); assert.equal((await idea(LOIC)).turn, 'meeting'); assert.equal((await idea(INES)).turn, 'days');
// 5. Drapeau éteint : rien, et aucune raison donnée.
await db.exec(`UPDATE public.feature_flags SET enabled = false WHERE key = 'perrons'`); assert.deepEqual(await idea(NADIA), { state: 'none' });
for (const c of JSON.parse(read('scripts/db/production-contracts.json')).contracts.find((x) => x.migration === '0306_per5_chemin.sql').checks) assert.equal((await one(c.sql)).ok, true, c.name);
console.log('ok  PER5 : raisons, envie gardée, groupe devant, droits et contrat');
