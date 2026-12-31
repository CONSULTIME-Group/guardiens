// Test SQL du lot PHOTO10 (31/12/2026) : le nom d'une photo se pose une fois, le choix du membre l'emporte.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const db = new PGlite();
await db.exec(`CREATE TABLE public.owner_gallery (id int PRIMARY KEY, user_id int, photo_url text, caption text, created_at timestamptz DEFAULT now());
  CREATE TABLE public.owner_gallery_insights (photo_url text PRIMARY KEY, user_id int, subject text, issues text[] NOT NULL DEFAULT '{}');
  INSERT INTO public.owner_gallery(id, user_id, photo_url, caption) VALUES (1,1,'a',''),(2,1,'b','Ma cuisine'),(3,1,'c',''),(4,1,'d',''),(5,2,'e','');
  INSERT INTO public.owner_gallery_insights VALUES ('a',1,'exterieur','{}'),('b',1,'interieur','{}'),('c',1,'autre','{analyse_impossible}'),('e',1,'jardin','{}');`);
const mig = read('drizzle/migrations/0309_photo10_noms.sql');
assert.equal(mig, read('scripts/db/a-appliquer/photo10.sql'), 'les deux copies de la migration diffèrent');
await db.exec(mig);
const rows = async () => (await db.query('SELECT id, caption, shows, seen_at FROM public.owner_gallery ORDER BY id')).rows;
let r = await rows();
assert.deepEqual(r.map((x) => x.shows), ['facade', 'interieur', null, null, null], 'nom général repris, photo d\'un autre membre et analyse manquée ignorées');
assert.deepEqual(r.map((x) => x.caption), ['', 'Ma cuisine', '', '', ''], 'aucune légende touchée');
assert.ok(r.every((x) => x.seen_at === null), 'le passage de l\'analyse reste à faire');
// Le membre choisit, puis la migration est rejouée : son choix reste.
await db.exec(`UPDATE public.owner_gallery SET shows = 'personne', caption = 'Moi', seen_at = now() WHERE id = 1`);
await db.exec(mig); r = await rows();
assert.deepEqual([r[0].shows, r[0].caption], ['personne', 'Moi']);
await assert.rejects(db.exec(`UPDATE public.owner_gallery SET shows = 'grenier' WHERE id = 2`), /owner_gallery_shows_known/);
for (const c of JSON.parse(read('scripts/db/production-contracts.json')).contracts.find((x) => x.migration === '0309_photo10_noms.sql').checks) assert.equal((await db.query(c.sql)).rows[0].ok, true, c.name);
console.log('ok  PHOTO10 : noms repris, choix du membre gardé, valeurs connues, contrat');
