-- Lot LM2 (04/12/2026) : date de dernier changement de contenu des articles.
-- Audit claude/audit-non-indexees-04-decembre-2026.md, « ok fais ça » puis
-- « enchaine sur le reste » de Jérémie.
-- Le sitemap donne a Google une date lastmod fiable pour /actualites/<slug>.
-- updated_at bouge a chaque remise en file Prerender (seo_dirty_at) : 49
-- articles portent updated_at du 12/11/2026 sans changement de texte. Il ne dit
-- rien du contenu, d'ou NO_RELIABLE_LASTMOD jusqu'ici.
-- content_updated_at avance seulement quand le texte, les metas, l'image,
-- l'adresse, les liens internes, la publication ou l'etat d'indexation changent.
-- Constat du 04/12/2026 (export Search Console) : 22 des 28 actualites
-- « explorees, non indexees » ont ete lues avant leur derniere version ; le
-- sitemap ne donnait aucun signal de retour.
-- Les lignes existantes gardent une date vide : le rattrapage sur preuves
-- (sauvegardes de novembre, publications de novembre) est un script de donnees
-- a part, scripts/seo-lm2-rattrapage-04-12-2026.sql.
-- Repere : lm2_date_contenu_articles.

ALTER TABLE public.articles
  ADD COLUMN IF NOT EXISTS content_updated_at timestamptz;

COMMENT ON COLUMN public.articles.content_updated_at IS
  'Lot LM2 : dernier changement de contenu ou d''etat d''indexation (lastmod du sitemap). Vide tant qu''aucun changement n''est constate.';

CREATE OR REPLACE FUNCTION public.trg_article_content_date()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
-- lm2_date_contenu_articles
BEGIN
  IF TG_OP = 'INSERT' THEN
    NEW.content_updated_at := COALESCE(NEW.content_updated_at, now());
  ELSIF NEW.slug IS DISTINCT FROM OLD.slug
     OR NEW.title IS DISTINCT FROM OLD.title
     OR NEW.excerpt IS DISTINCT FROM OLD.excerpt
     OR NEW.content IS DISTINCT FROM OLD.content
     OR NEW.meta_title IS DISTINCT FROM OLD.meta_title
     OR NEW.meta_description IS DISTINCT FROM OLD.meta_description
     OR NEW.cover_image_url IS DISTINCT FROM OLD.cover_image_url
     OR NEW.hero_image_alt IS DISTINCT FROM OLD.hero_image_alt
     OR NEW.canonical_url IS DISTINCT FROM OLD.canonical_url
     OR NEW.internal_links IS DISTINCT FROM OLD.internal_links
     OR COALESCE(NEW.published, false) <> COALESCE(OLD.published, false)
     OR COALESCE(NEW.noindex, false) <> COALESCE(OLD.noindex, false)
  THEN
    NEW.content_updated_at := now();
  END IF;
  RETURN NEW;
END;
$$;

-- Nom en zz_ : les declencheurs BEFORE passent par ordre alphabetique, celui-ci
-- lit les valeurs finales apres trg_ensure_published_at et update_articles_updated_at.
DROP TRIGGER IF EXISTS zz_articles_content_date ON public.articles;
CREATE TRIGGER zz_articles_content_date
  BEFORE INSERT OR UPDATE ON public.articles
  FOR EACH ROW EXECUTE FUNCTION public.trg_article_content_date();
