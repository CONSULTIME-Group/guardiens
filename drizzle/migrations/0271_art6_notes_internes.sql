-- Lot ART6 (26/12/2026, « Fais tout ce que tu as à faire » de Jérémie) :
-- les notes internes des articles se lisent par le serveur seulement.
-- Le droit de lecture de la table devient un droit colonne par colonne, sans admin_notes.
-- Aucune donnée modifiée. Marqueur : art6_notes_internes.
-- Une colonne ajoutée plus tard à articles doit recevoir son GRANT SELECT.
REVOKE SELECT ON public.articles FROM PUBLIC, anon, authenticated;
GRANT SELECT (
  id, title, slug, excerpt, content, cover_image_url, category, tags, city, region,
  author_name, published, published_at, created_at, updated_at, related_breed, related_city,
  meta_title, meta_description, canonical_url, hero_image_alt, internal_links, noindex,
  cover_image_url_backup, seo_dirty_at, search_tsv, content_updated_at
) ON public.articles TO anon, authenticated;
COMMENT ON COLUMN public.articles.admin_notes IS 'art6_notes_internes : lecture par le serveur seulement';
