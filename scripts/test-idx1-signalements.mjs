// Test SQL du lot IDX1 (01/01/2027) : signalements IndexNow des gardes et des pages ville.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
const sql = readFileSync('scripts/db/a-appliquer/idx1.sql', 'utf8');
assert.equal(sql, readFileSync('drizzle/migrations/0314_idx1_signalements_justes.sql', 'utf8'), 'les deux exemplaires sont identiques');

const db = new PGlite();
await db.exec(`CREATE TYPE public.sit_status AS ENUM ('draft', 'published', 'cancelled');
  CREATE TABLE public.sent(n serial, path text, source text);
  CREATE FUNCTION public.trigger_indexnow_push(_path text, _source text) RETURNS void LANGUAGE sql AS $$ INSERT INTO public.sent(path, source) VALUES ($1, $2) $$;
  CREATE TABLE public.sits(id uuid PRIMARY KEY, slug text, title text, status public.sit_status);
  CREATE FUNCTION public.sits_set_slug() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN NEW.slug := NEW.title || '-' || left(NEW.id::text, 6); RETURN NEW; END $$;
  CREATE TRIGGER trg_sits_set_slug BEFORE INSERT OR UPDATE ON public.sits FOR EACH ROW EXECUTE FUNCTION public.sits_set_slug();
  CREATE TABLE public.seo_city_pages(slug text, content text, sitter_count int, updated_at timestamptz, content_updated_at timestamptz);
  CREATE FUNCTION public.content_date() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN
    IF TG_OP = 'INSERT' OR NEW.content IS DISTINCT FROM OLD.content THEN NEW.content_updated_at := clock_timestamp(); END IF; RETURN NEW; END $$;
  CREATE TRIGGER seo_city_pages_content_date BEFORE INSERT OR UPDATE ON public.seo_city_pages FOR EACH ROW EXECUTE FUNCTION public.content_date();`);
await db.exec(readFileSync('scripts/db/retour/idx1.sql', 'utf8'));
await db.exec(`CREATE TRIGGER trg_indexnow_sits AFTER INSERT OR UPDATE OF status ON public.sits FOR EACH ROW EXECUTE FUNCTION public.trg_indexnow_sits()`);
const sent = async (q) => {
  await db.exec('TRUNCATE public.sent');
  await db.exec(q);
  return (await db.query('SELECT path FROM public.sent ORDER BY n')).rows.map((r) => r.path);
};
const ID = (n) => `${n}a2b3c4d-0000-4000-8000-000000000000`;
const counters = `UPDATE public.seo_city_pages SET sitter_count = sitter_count + 1, updated_at = clock_timestamp()`;
await db.exec(`INSERT INTO public.seo_city_pages VALUES ('lyon', 'a', 1, now())`);

// Les deux défauts de départ.
assert.deepEqual(await sent(`INSERT INTO public.sits VALUES ('${ID(1)}', NULL, 'garde-a-lyon', 'published')`), [`/sits/${ID(1)}`]);
assert.deepEqual(await sent(counters), ['/house-sitting/lyon']);

await db.exec(sql);
await db.exec(sql); // rejouable
assert.deepEqual(await sent(`INSERT INTO public.sits VALUES ('${ID(2)}', NULL, 'garde-a-nantes', 'draft')`), [], 'brouillon : rien');
assert.deepEqual(await sent(`UPDATE public.sits SET status = 'published' WHERE id = '${ID(2)}'`), ['/annonces/garde-a-nantes-2a2b3c'], 'adresse publique');
assert.deepEqual(await sent(`UPDATE public.sits SET status = 'published' WHERE id = '${ID(2)}'`), [], 'déjà publiée : rien');
assert.deepEqual(await sent(`UPDATE public.sits SET status = 'cancelled' WHERE id = '${ID(2)}'`), [], 'annulée : rien');
assert.deepEqual(await sent(counters), [], 'compteurs recalculés : rien');
assert.deepEqual(await sent(`UPDATE public.seo_city_pages SET content = 'b'`), ['/house-sitting/lyon'], 'contenu changé, même sans updated_at');
assert.deepEqual(await sent(`INSERT INTO public.seo_city_pages VALUES ('nantes', 'a', 1, now())`), ['/house-sitting/nantes'], 'nouvelle page');

await db.exec(readFileSync('scripts/db/retour/idx1.sql', 'utf8'));
assert.deepEqual(await sent(`${counters} WHERE slug = 'lyon'`), ['/house-sitting/lyon'], 'retour arrière');
await db.close();
console.log('IDX1 : 11 contrôles passés');
