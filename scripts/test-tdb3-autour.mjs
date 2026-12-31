// Test SQL du lot TDB3 (31/12/2026) : les membres autour de soi, sur le tableau de bord.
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
await db.exec(`ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS role text DEFAULT 'sitter';
  CREATE OR REPLACE VIEW public.public_profiles AS SELECT id, first_name, avatar_url, role, last_seen_at,
    round(latitude::numeric, 2)::double precision AS latitude_approx, round(longitude::numeric, 2)::double precision AS longitude_approx FROM public.profiles WHERE coalesce(account_status, 'active') = 'active'`);
const mig = read('drizzle/migrations/0308_tdb3_autour.sql');
assert.equal(mig, read('scripts/db/a-appliquer/tdb3.sql'), 'les deux copies de la migration diffèrent');
await db.exec(mig); await db.exec(mig);

const one = async (sql, p = []) => (await db.query(sql, p)).rows[0];
const around = async (u, sitters = false) => { await db.exec(`SELECT set_config('fixture.uid', '${u}', false)`); return (await one('SELECT public.home_members_around($1) AS r', [sitters])).r; };
const U = (n) => `00000000-0000-0000-0000-00000000000${n}`;
const add = async (n, name, lat, lng, city, role, tastes, avatar = null) => {
  await db.query('INSERT INTO public.profiles(id, first_name, email, city, latitude, longitude, role, avatar_url, last_seen_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,now())', [U(n), name, `${n}@x.fr`, city, lat, lng, role, avatar]);
  await db.query('INSERT INTO auth.users VALUES ($1,$2)', [U(n), `${n}@x.fr`]);
  await db.query('INSERT INTO public.sitter_profiles VALUES ($1,$2)', [U(n), tastes]);
};
await add(1, 'Inès', 45.76, 4.84, 'Lyon', 'owner', ['Randonnée']);
await add(2, 'Loïc', 45.77, 4.85, 'Lyon', 'sitter', ['Randonnée', 'Lecture']);
await add(3, 'Nadia', 45.8, 4.9, 'Lyon', 'both', ['Randonnée'], 'https://x/n.jpg');
await add(4, 'Paul', 45.75, 4.8, 'Lyon', 'owner', ['Lecture', 'Ski']);
await add(5, 'Rita', 44.52, 3.5, 'Mende', 'sitter', ['Randonnée']);
await add(6, 'Sans lieu', null, null, null, 'sitter', ['Randonnée']);

// 1. À 30 km, sans soi : le nombre, les goûts partagés par deux membres au moins, la photo d'abord.
let r = await around(U(1));
assert.deepEqual([r.city, r.members], ['Lyon', 3]);
assert.deepEqual(r.tastes, [{ n: 2, activity: 'lecture' }, { n: 2, activity: 'randonnee' }]);
assert.equal(r.people[0].first_name, 'Nadia'); assert.equal(r.people.length, 3);
assert.deepEqual(Object.keys(r.people[0]).sort(), ['avatar_url', 'first_name', 'id', 'km'], 'aucune coordonnée ne sort');
// 2. Côté propriétaire : seulement ceux qui gardent.
assert.deepEqual((await around(U(1), true)).people.map((p) => p.first_name), ['Nadia', 'Loïc']);
// 3. Personne autour, puis sans lieu.
r = await around(U(5)); assert.deepEqual([r.members, r.tastes, r.people], [0, [], []]);
assert.equal(await around(U(6)), null);
for (const c of JSON.parse(read('scripts/db/production-contracts.json')).contracts.find((x) => x.migration === '0308_tdb3_autour.sql').checks) assert.equal((await one(c.sql)).ok, true, c.name);
console.log('ok  TDB3 : 30 km, goûts, visages, aucune coordonnée, droits et contrat');
