// Test SQL du lot DATA1 (30/12/2026) : un visiteur lit les listes de membres à travers le site, jamais à côté.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
const db = new PGlite();
const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const passed = [];
const VIEWS = ['public_profiles', 'public_sitter_profiles', 'public_owner_profiles', 'public_helpers', 'public_pets'];
const TABLES = ['owner_gallery', 'city_guide_places'];
await db.exec(`
  CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role BYPASSRLS;
  GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
  CREATE TABLE public.profiles(id int PRIMARY KEY, first_name text, city text);
  INSERT INTO public.profiles SELECT n, 'Prénom ' || n, CASE WHEN n % 2 = 0 THEN 'Lyon' ELSE 'Annecy' END FROM generate_series(1, 40) n;
  ${VIEWS.map((v) => `CREATE VIEW public.${v} AS SELECT p.id, p.first_name, p.city FROM public.profiles p WHERE p.id <> 40; GRANT SELECT ON public.${v} TO anon, authenticated, service_role;`).join('\n')}
  ${TABLES.map((t) => `CREATE TABLE public.${t}(id int); INSERT INTO public.${t} SELECT generate_series(1, 5); ALTER TABLE public.${t} ENABLE ROW LEVEL SECURITY;
    GRANT SELECT ON public.${t} TO anon, authenticated, service_role; CREATE POLICY lecture ON public.${t} FOR SELECT TO anon, authenticated USING (true);`).join('\n')}
  CREATE FUNCTION public.search_sitter_pool() RETURNS SETOF public.public_profiles LANGUAGE sql STABLE SECURITY DEFINER AS $$ SELECT * FROM public.public_profiles $$;
  GRANT EXECUTE ON FUNCTION public.search_sitter_pool() TO anon, authenticated;
`);
const before = (await db.query(`SELECT table_name, column_name, ordinal_position FROM information_schema.columns WHERE table_name LIKE 'public\\_%' ORDER BY 1, 3`)).rows;
const mig = read('drizzle/migrations/0303_data1_visiteur.sql');
assert.equal(mig, read('scripts/db/a-appliquer/data1.sql'), 'les deux copies de la migration diffèrent');
await db.exec(mig); await db.exec(mig);
assert.deepEqual((await db.query(`SELECT table_name, column_name, ordinal_position FROM information_schema.columns WHERE table_name LIKE 'public\\_%' ORDER BY 1, 3`)).rows, before);
passed.push('migration rejouable, deux copies identiques, colonnes des vues inchangées');

const pass = (await db.query('SELECT pass FROM public.visitor_gate')).rows[0].pass;
/** Lecture comme la base la reçoit du web : rôle, jeton et en-têtes. */
async function web(role, sql, headers = {}) {
  await db.exec('BEGIN');
  try {
    await db.query(`SELECT set_config('request.jwt.claims', $1, true), set_config('request.headers', $2, true)`, [JSON.stringify({ role }), JSON.stringify(headers)]);
    await db.exec(`SET LOCAL ROLE ${role}`);
    return (await db.query(sql)).rows;
  } finally { await db.exec('ROLLBACK'); }
}
const refused = (p) => assert.rejects(p, (e) => e.code === '42501' && /guardiens\.fr/.test(e.message));
const sources = [...VIEWS, ...TABLES].map((t) => `SELECT * FROM public.${t}`);

for (const sql of sources) assert.ok((await web('anon', sql)).length > 0);
passed.push('porte ouverte à la naissance : rien ne change pour un visiteur');

await db.query('SELECT public.visitor_gate_set(false)');
for (const sql of [...sources, 'SELECT count(*) FROM public.public_profiles', 'SELECT * FROM public.search_sitter_pool()']) await refused(web('anon', sql));
await refused(web('anon', 'SELECT * FROM public.public_profiles', { 'x-guardiens-pass': 'deviné' }));
passed.push('porte fermée : la lecture directe est refusée, avec une erreur et jamais une liste vide');

const viaSite = { 'x-guardiens-pass': pass };
for (const sql of sources) assert.ok((await web('anon', sql, viaSite)).length > 0);
assert.equal((await web('anon', 'SELECT * FROM public.public_profiles', viaSite)).length, 39);
assert.equal((await web('anon', "SELECT * FROM public.public_profiles WHERE city = 'Lyon'", viaSite)).length, 19);
assert.equal((await web('anon', 'SELECT * FROM public.search_sitter_pool()', viaSite)).length, 39);
passed.push('par le site : mêmes lignes et mêmes filtres qu\'avant');

for (const role of ['authenticated', 'service_role']) for (const sql of sources) assert.ok((await web(role, sql)).length > 0, `${role} ${sql}`);
assert.equal((await db.query('SELECT * FROM public.public_profiles')).rows.length, 39);
passed.push('membres, fonctions serveur et tâches planifiées lisent comme avant');

for (const role of ['anon', 'authenticated']) {
  await assert.rejects(web(role, 'SELECT * FROM public.visitor_gate'), /permission denied/);
  await assert.rejects(web(role, 'SELECT public.visitor_gate_set(true)'), /permission denied/);
}
assert.equal((await web('service_role', 'SELECT pass FROM public.visitor_gate'))[0].pass, pass);
passed.push('le laissez-passer et la porte restent hors de portée des visiteurs et des membres');

await db.query('SELECT public.visitor_gate_set(true)');
assert.equal((await web('anon', 'SELECT * FROM public.public_profiles')).length, 39);
passed.push('retour arrière immédiat');
await db.exec(mig);
assert.equal((await db.query('SELECT pass FROM public.visitor_gate')).rows[0].pass, pass);
passed.push('rejouer la migration garde le même laissez-passer');
for (const p of passed) console.log('✓', p);
console.log(`${passed.length} contrôles DATA1 passés`);
