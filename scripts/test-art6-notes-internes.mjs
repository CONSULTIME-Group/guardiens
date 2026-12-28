// Lot ART6 : les notes internes des articles restent côté serveur.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

const sql = readFileSync('scripts/db/a-appliquer/art6.sql', 'utf8');
assert.equal(sql, readFileSync('drizzle/migrations/0271_art6_notes_internes.sql', 'utf8'), 'les deux exemplaires sont identiques');

const db = new PGlite();
await db.exec(`
  CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role BYPASSRLS;
  CREATE TABLE public.articles(id int PRIMARY KEY, title text, slug text, excerpt text, content text, cover_image_url text,
    category text, tags text[], city text, region text, author_name text, published boolean, published_at timestamptz,
    created_at timestamptz, updated_at timestamptz, related_breed text, related_city text, meta_title text, meta_description text,
    canonical_url text, hero_image_alt text, internal_links jsonb, noindex boolean, cover_image_url_backup text,
    seo_dirty_at timestamptz, admin_notes text, search_tsv tsvector, content_updated_at timestamptz);
  GRANT ALL ON public.articles TO anon, authenticated, service_role;
  ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;
  CREATE POLICY lecture ON public.articles FOR SELECT USING (published = true);
  CREATE POLICY equipe ON public.articles FOR ALL TO authenticated USING (true);
  INSERT INTO public.articles(id, title, slug, published, admin_notes) VALUES (1, 'Titre', 'a', true, 'note interne');
`);
await db.exec(sql);
await db.exec(sql); // rejouable

const cols = (await db.query(`SELECT column_name FROM information_schema.columns WHERE table_name = 'articles'`)).rows.map((r) => r.column_name);
for (const role of ['anon', 'authenticated']) {
  await db.exec(`SET ROLE ${role}`);
  const publiques = cols.filter((c) => c !== 'admin_notes').join(', ');
  assert.equal((await db.query(`SELECT ${publiques} FROM public.articles`)).rows.length, 1, `${role} lit l'article`);
  await assert.rejects(db.query('SELECT admin_notes FROM public.articles'), /permission denied/, `${role} ne lit pas la note`);
  await assert.rejects(db.query('SELECT * FROM public.articles'), /permission denied/);
  await assert.rejects(db.query(`SELECT id FROM public.articles WHERE admin_notes LIKE '%note%'`), /permission denied/, 'ni par un filtre');
  await db.exec('RESET ROLE');
}
await db.exec('SET ROLE authenticated');
await db.query(`UPDATE public.articles SET title = 'Nouveau' WHERE id = 1`);
await db.exec('RESET ROLE; SET ROLE service_role');
const r = (await db.query('SELECT title, admin_notes FROM public.articles')).rows[0];
assert.deepEqual(r, { title: 'Nouveau', admin_notes: 'note interne' });
await db.close();
console.log('ART6 : notes internes réservées au serveur, article lisible, édition possible.');
