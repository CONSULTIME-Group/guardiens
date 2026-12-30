// Lot CON1 : textes et saisons corrigés, une seule fois, sans rien supprimer ni toucher d'autre.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

const sql = readFileSync('scripts/db/a-appliquer/con1.sql', 'utf8');
assert.equal(sql, readFileSync('drizzle/migrations/0287_con1_conseils.sql', 'utf8'), 'les deux exemplaires sont identiques');
const db = new PGlite();
await db.exec(`
  CREATE TABLE alma_cultural_facts(id uuid PRIMARY KEY, content text NOT NULL, active boolean NOT NULL DEFAULT true, seasonal_start_month int, seasonal_end_month int);
  INSERT INTO alma_cultural_facts(id, content, seasonal_start_month, seasonal_end_month) VALUES
   ('739a4b50-aa49-41f5-bd98-0ee5940ecd3b', 'Le Berger Australien peut parcourir 40 km par jour en agility, prévoyez du sport.', NULL, NULL),
   ('262a2f75-74e4-4b0d-9868-3202b838da1f', 'Le Golden Retriever figure parmi les races les plus gardées à Lyon d''après nos données.', NULL, NULL),
   ('88c3d757-b298-4c8e-ab06-ee60f609041d', 'En automne, les épillets se glissent dans les coussinets.', 9, 11),
   ('f49675cf-8651-422b-9a5d-4b3864abb246', 'Le retour des beaux jours réveille puces et tiques.', NULL, NULL),
   ('fd0b6105-e7fb-4acb-8c2a-9d18554d812d', 'Les chats cherchent la chaleur des moteurs l''hiver.', 6, 8),
   ('9bcc9a66-7e95-4f9a-8a98-dae9126d08de', 'Une première rencontre avant la garde, pose les bases.', NULL, NULL),
   ('1e30a73e-bdf5-4b9a-ace2-f1f80d1c1113', 'Vos premiers avis comptent double.', NULL, NULL),
   ('00000000-0000-4000-8000-000000000001', 'Un autre conseil.', NULL, NULL);
`);
const read = async () => Object.fromEntries((await db.query('SELECT * FROM alma_cultural_facts ORDER BY id')).rows.map((r) => [r.id.slice(0, 8), r]));
await db.exec(sql);
const after = await read();
assert.equal(Object.keys(after).length, 8);
assert.doesNotMatch(after['739a4b50'].content, /40 km/);
assert.equal(after['262a2f75'].active, false);
assert.deepEqual([after['88c3d757'].seasonal_start_month, after['88c3d757'].seasonal_end_month], [5, 9]);
assert.deepEqual([after['f49675cf'].seasonal_start_month, after['f49675cf'].seasonal_end_month], [3, 5]);
assert.deepEqual([after['fd0b6105'].seasonal_start_month, after['fd0b6105'].seasonal_end_month], [11, 3]);
assert.match(after['9bcc9a66'].content, /si vous le souhaitez tous les deux/);
assert.doesNotMatch(after['1e30a73e'].content, /double/);
assert.equal(after['00000000'].content, 'Un autre conseil.');
await db.exec(sql);
assert.deepEqual(await read(), after, 'rejouable');
// Un texte corrigé à la main entre-temps est respecté.
await db.exec(`UPDATE alma_cultural_facts SET content = 'Corrigé à la main.' WHERE id = '1e30a73e-bdf5-4b9a-ace2-f1f80d1c1113'`);
await db.exec(sql);
assert.equal((await read())['1e30a73e'].content, 'Corrigé à la main.');
console.log('CON1 : ok');
