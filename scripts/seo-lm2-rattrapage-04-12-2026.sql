-- Lot LM2 (04/12/2026) : rattrapage de articles.content_updated_at sur preuves.
-- Donnees seules, production uniquement (les tables de sauvegarde n'existent
-- qu'en production) : execution SQL directe apres la migration 0196, sans copie
-- au registre des migrations.
-- Regle : une date est posee seulement quand un changement est prouve.
--   - Sauvegarde de novembre dont le texte, le titre, l'extrait ou la meta
--     different de la ligne actuelle : le changement a eu lieu le jour de la
--     sauvegarde ou apres. On pose le jour de la sauvegarde (borne basse, jamais
--     une date plus recente que la realite).
--   - Article publie depuis le 01/11/2026 : sa date de publication.
-- Les autres articles gardent une date vide : le sitemap omet leur lastmod,
-- comme avant.
-- Releve du 04/12/2026 : 25 articles concernes, dont 21 indexables.
WITH ev AS (
  SELECT x.id, timestamptz '2026-11-16 12:00:00+01' AS d
    FROM _backup_articles_audit5_20261116 x JOIN public.articles a USING (id)
   WHERE (a.content, a.title, a.meta_description, a.excerpt) IS DISTINCT FROM (x.content, x.title, x.meta_description, x.excerpt)
  UNION ALL
  SELECT x.id, timestamptz '2026-11-24 12:00:00+01'
    FROM _backup_articles_lot2_20261124 x JOIN public.articles a USING (id)
   WHERE (a.content, a.title, a.meta_description, a.excerpt) IS DISTINCT FROM (x.content, x.title, x.meta_description, x.excerpt)
  UNION ALL
  SELECT x.id, timestamptz '2026-11-29 12:00:00+01'
    FROM _backup_articles_race3_20261129 x JOIN public.articles a USING (id)
   WHERE (a.content, a.title, a.meta_description, a.excerpt) IS DISTINCT FROM (x.content, x.title, x.meta_description, x.excerpt)
  UNION ALL
  SELECT x.id, timestamptz '2026-11-29 12:00:00+01'
    FROM _backup_articles_tri_20261129 x JOIN public.articles a USING (id)
   WHERE (a.content, a.title, a.meta_description, a.excerpt) IS DISTINCT FROM (x.content, x.title, x.meta_description, x.excerpt)
  UNION ALL
  SELECT id, published_at FROM public.articles
   WHERE published AND published_at >= '2026-11-01' AND published_at <= now()
), best AS (
  SELECT id, max(d) AS d FROM ev GROUP BY id
)
UPDATE public.articles a
   SET content_updated_at = best.d
  FROM best
 WHERE a.id = best.id
   AND a.content_updated_at IS NULL
RETURNING a.slug, a.content_updated_at;
