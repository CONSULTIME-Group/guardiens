// Lot DEP7 : seules les gardes qui ont eu lieu se montrent, au mois près.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

const sql = readFileSync('scripts/db/a-appliquer/dep7.sql', 'utf8');
assert.equal(sql, readFileSync('drizzle/migrations/0286_dep7_gardes_passees.sql', 'utf8'), 'les deux exemplaires sont identiques');

const db = new PGlite();
await db.exec(`
  CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
  CREATE TABLE profiles(id int PRIMARY KEY, account_status text);
  CREATE TABLE user_roles(user_id int, role text);
  CREATE TABLE sits(id int PRIMARY KEY, user_id int, slug text, title text, city text, country text, departement_code text, cover_photo_url text, status text, start_date date, end_date date, moderation_hidden_at timestamptz);
  CREATE TABLE applications(sit_id int, status text);
  INSERT INTO profiles VALUES (1,'active'),(2,'active'),(3,'deleted');
  INSERT INTO user_roles VALUES (2,'admin');
  INSERT INTO sits(id,user_id,slug,status,country,start_date,end_date,moderation_hidden_at) VALUES
    (1,1,'faite','completed','fr','2026-08-19','2026-09-01',NULL),
    (2,1,'sans-gardien','archived','FR','2026-08-19','2026-09-01',NULL),
    (3,1,'expiree','expired','FR','2026-08-19','2026-09-01',NULL),
    (4,2,'equipe','completed','FR','2026-08-19','2026-09-01',NULL),
    (5,3,'compte-ferme','completed','FR','2026-08-19','2026-09-01',NULL),
    (6,1,'pas-finie','completed','FR','2026-08-19','2999-01-01',NULL),
    (7,1,'masquee','completed','FR','2026-08-19','2026-09-01',now()),
    (8,1,'annulee','cancelled','FR','2026-08-19','2026-09-01',NULL);
  INSERT INTO applications VALUES (1,'accepted'),(2,'rejected'),(3,'accepted'),(4,'accepted'),(5,'accepted'),(6,'accepted'),(7,'accepted'),(8,'accepted');
`);
await db.exec(sql);
await db.exec(sql);
await db.exec('SET ROLE anon');
const { rows, fields } = await db.query('SELECT * FROM public_past_sits');
assert.deepEqual(rows.map((r) => [r.id, r.month, r.country]), [[1, '2026-08', 'FR']]);
assert.ok(!fields.some((f) => /date|user_id|title|slug/.test(f.name)), 'ni date exacte, ni titre, ni propriétaire');
await assert.rejects(db.exec("UPDATE public_past_sits SET city = 'x'"), 'lecture seule');
await db.exec('RESET ROLE');
const contract = JSON.parse(readFileSync('scripts/db/production-contracts.json', 'utf8')).contracts.find((c) => c.migration === '0286_dep7_gardes_passees.sql');
for (const check of contract.checks) assert.equal((await db.query(check.sql)).rows[0].ok, true, check.name);
console.log('DEP7 : ok');
