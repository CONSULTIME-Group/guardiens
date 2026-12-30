// Lot EML5 : le suivi des ouvertures est actif par défaut, chaque membre coupe le sien seulement.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

const sql = readFileSync('scripts/db/a-appliquer/eml5.sql', 'utf8');
assert.equal(sql, readFileSync('drizzle/migrations/0297_eml5_suivi_ouvertures.sql', 'utf8'), 'les deux exemplaires sont identiques');
const db = new PGlite();
await db.exec(`CREATE TABLE email_preferences(user_id uuid PRIMARY KEY, product_emails boolean DEFAULT true);
  INSERT INTO email_preferences VALUES ('00000000-0000-4000-8000-000000000001'), ('00000000-0000-4000-8000-000000000002');`);
await db.exec(sql);
const on = async () => (await db.query('SELECT count(*)::int n FROM email_preferences WHERE open_tracking')).rows[0].n;
assert.equal(await on(), 2, 'les membres en place restent suivis');
await db.exec(`UPDATE email_preferences SET open_tracking = false WHERE user_id = '00000000-0000-4000-8000-000000000001'`);
await db.exec(sql);
assert.equal(await on(), 1, 'rejouer la migration garde le refus');
console.log('eml5 : ok');
