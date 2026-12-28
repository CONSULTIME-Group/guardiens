// Lot DUREE1 : un coup de main se publie sans durée.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

const sql = readFileSync('scripts/db/a-appliquer/duree1.sql', 'utf8');
assert.equal(sql, readFileSync('drizzle/migrations/0277_duree1_facultative.sql', 'utf8'), 'les deux exemplaires sont identiques');

const db = new PGlite();
await db.exec(`
  CREATE TABLE small_missions(id serial PRIMARY KEY, title text, duration_estimate text NOT NULL DEFAULT '');
  CREATE FUNCTION validate_small_mission() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN
    IF NEW.duration_estimate IS NOT NULL AND NEW.duration_estimate NOT IN ('1-2h','half_day','several','weekend','day','few_days','week','two_weeks','month_plus') THEN
      RAISE EXCEPTION 'Invalid duration_estimate: %', NEW.duration_estimate; END IF;
    RETURN NEW; END $$;
  CREATE TRIGGER t BEFORE INSERT OR UPDATE ON small_missions FOR EACH ROW EXECUTE FUNCTION validate_small_mission();
  INSERT INTO small_missions(title, duration_estimate) VALUES ('avant', 'half_day');
`);
const sansDuree = `INSERT INTO small_missions(title, duration_estimate) VALUES ('Promener mon chien', NULL)`;
await assert.rejects(db.exec(sansDuree), /null value in column "duration_estimate"/, 'le refus du 27/12 est reproduit');
await db.exec(`BEGIN; ${sql} COMMIT;`);
await db.exec(sansDuree);
await db.exec(`INSERT INTO small_missions(title) VALUES ('colonne absente')`);
await assert.rejects(db.exec(`INSERT INTO small_missions(title, duration_estimate) VALUES ('x', 'bidon')`), /Invalid duration_estimate/);
const { rows } = await db.query('SELECT title, duration_estimate FROM small_missions ORDER BY id');
assert.deepEqual(rows.map((r) => r.duration_estimate), ['half_day', null, null]);
console.log('DUREE1 : ok');
