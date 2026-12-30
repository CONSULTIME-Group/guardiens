// Lot GSIT1 : la date d'un guide suit son contenu, et les moteurs sont prévenus d'un nouveau texte, une fois.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

const sql = readFileSync('scripts/db/a-appliquer/gsit1.sql', 'utf8');
assert.equal(sql, readFileSync('drizzle/migrations/0296_gsit1_date_contenu_guides.sql', 'utf8'), 'les deux exemplaires sont identiques');
const db = new PGlite();
await db.exec(`
  CREATE ROLE anon; CREATE ROLE authenticated;
  CREATE TABLE pushes(path text);
  CREATE FUNCTION trigger_indexnow_push(_path text, _source text) RETURNS void LANGUAGE sql AS $$ INSERT INTO pushes VALUES (_path) $$;
  CREATE TABLE city_guides(slug text PRIMARY KEY, city text, intro text, ideal_for text, leash_rule text, leash_rule_source text, latitude float8, longitude float8, published boolean, places_source_passes int);
  INSERT INTO city_guides VALUES ('barjols','Barjols','a','b',NULL,NULL,1,1,true,0), ('roanne','Roanne','a','b',NULL,NULL,1,1,true,0), ('lyon','Lyon','a','b',NULL,NULL,1,1,true,0), ('moissac','Moissac','a','b',NULL,NULL,1,1,false,0);
`);
await db.exec(sql); await db.exec(sql);
const day = async (s) => (await db.query(`SELECT content_updated_at::text d FROM city_guides WHERE slug='${s}'`)).rows[0].d;
const pushes = async () => (await db.query('SELECT path FROM pushes ORDER BY 1')).rows.map((r) => r.path);
assert.ok((await day('barjols')).startsWith('2026-12-30'), 'guide changé : daté');
for (const s of ['roanne', 'lyon', 'moissac']) assert.equal(await day(s), null, `${s} : aucune date inventée`);
assert.deepEqual(await pushes(), [], 'la mise en place ne prévient personne');
await db.exec(`UPDATE city_guides SET places_source_passes = 3`);
assert.equal(await day('roanne'), null, 'un passage technique ne change pas la date');
assert.deepEqual(await pushes(), []);
await db.exec(`UPDATE city_guides SET intro = 'nouveau' WHERE slug = 'roanne'`);
assert.ok(await day('roanne'), 'un nouveau texte donne la date');
assert.deepEqual(await pushes(), ['/guides/roanne']);
await db.exec(`UPDATE city_guides SET intro = 'nouveau' WHERE slug = 'roanne'`);
assert.equal((await pushes()).length, 1, 'un texte identique ne prévient pas');
await db.exec(`UPDATE city_guides SET intro = 'brouillon' WHERE slug = 'moissac'`);
assert.equal((await pushes()).length, 1, 'un guide hors ligne reste silencieux');
await db.exec(`UPDATE city_guides SET published = true WHERE slug = 'moissac'`);
assert.deepEqual(await pushes(), ['/guides/moissac', '/guides/roanne']);
console.log('GSIT1 : ok');
