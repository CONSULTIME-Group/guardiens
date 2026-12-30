// Test SQL du lot ERR4 (30/12/2026) : robots déguisés en navigateur, page jamais affichée.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
const sql = readFileSync('scripts/db/a-appliquer/err4.sql', 'utf8');
assert.equal(sql, readFileSync('drizzle/migrations/0304_err4_robots_deguises.sql', 'utf8'), 'les deux exemplaires sont identiques');

const db = new PGlite();
const U = '00000000-0000-0000-0000-000000000001'; const ADMIN = '00000000-0000-0000-0000-000000000090';
await db.exec(`CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role; CREATE TYPE public.app_role AS ENUM ('admin', 'user');
  CREATE FUNCTION public.has_role(u uuid, r public.app_role) RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT u = '${ADMIN}' $$;`);
await db.exec(sql); await db.exec(sql);
const PC = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/148.0.0.0 Safari/537.36';
const PHONE = 'Mozilla/5.0 (Linux; Android 10; K) Chrome/159.0.0.0 Mobile Safari/537.36';
const who = async (ctx, ua = PC, user = null, url = 'https://guardiens.fr/', sev = 'error') =>
  (await db.query('SELECT public.error_audience_of($1, $2, $3, $4, $5, $6) w', [user, url, ua, sev, 'x', ctx])).rows[0].w;

assert.equal(await who({ screen: '800x600', viewport: '1536x660' }), 'robot');
assert.equal(await who({ screen: '1600x1600' }), 'robot');
assert.equal(await who({ screen: '2000x2000', visibility: 'hidden' }), 'robot');
assert.equal(await who({ viewport: '0x0', visibility: 'hidden', screen: '1440x900' }), 'outside');
// Les vraies personnes du 26 au 30/12 restent des personnes.
for (const screen of ['1440x900', '1728x972', '390x844', '360x800', '412x924', '1303x1207']) assert.equal(await who({ screen, viewport: '360x667', visibility: 'visible' }, PHONE), 'visitor', screen);
assert.equal(await who({ screen: '800x600' }, PHONE), 'visitor');
assert.equal(await who({ viewport: '0x0', visibility: 'visible', screen: '360x800' }, PHONE), 'visitor');
assert.equal(await who({}), 'visitor'); assert.equal(await who(null), 'visitor');
// Un compte connecté l'emporte toujours sur la forme de l'écran.
assert.equal(await who({ screen: '1600x1600' }, PC, U), 'member');
assert.equal(await who({ screen: '800x600' }, PC, ADMIN), 'team');
// Règles d'avant, inchangées.
assert.equal(await who(null, 'Mozilla/5.0 (compatible; bingbot/2.0)'), 'robot');
assert.equal(await who(null, 'Mozilla/5.0 (Linux; Android 11; CUBOT NOTE 20)'), 'visitor');
assert.equal(await who(null, null), 'service');
assert.equal(await who(null, PC, null, 'http://127.0.0.1:8788/'), 'test');
assert.equal(await who(null, PC, null, undefined, 'ignored_third_party'), 'outside');
const { rows } = await db.query(`SELECT has_function_privilege('anon', 'public.error_audience_of(uuid,text,text,text,text,jsonb)', 'EXECUTE') a`);
assert.equal(rows[0].a, false);
console.log('ERR4 : ok');
