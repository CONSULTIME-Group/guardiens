-- Lot IDX1 (01/01/2027) : des signalements IndexNow justes (Bing et moteurs associés).
-- Rejouable. Marqueur : idx1_signalements_justes. Aucune donnée modifiée.
-- 1. Une garde publiée était signalée à /sits/<id>, adresse réservée aux membres et interdite aux
--    robots par robots.txt : 47 signalements perdus du 16/11 au 31/12/2026. Son adresse publique est
--    /annonces/<slug> (slug posé par trg_sits_set_slug, avant l'écriture).
CREATE OR REPLACE FUNCTION public.trg_indexnow_sits()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
-- idx1_signalements_justes
BEGIN
  IF NEW.status = 'published'::sit_status AND (
       TG_OP = 'INSERT'
       OR OLD.status IS DISTINCT FROM NEW.status
     ) THEN
    PERFORM public.trigger_indexnow_push('/annonces/' || COALESCE(NULLIF(NEW.slug, ''), NEW.id::text), 'auto-sit');
  END IF;
  RETURN NEW;
END $fn$;

-- 2. Une page ville était signalée à chaque updated_at, donc à chaque recalcul de ses compteurs :
--    2 144 signalements pour 168 pages du 15/11 au 31/12/2026. Désormais seulement quand son contenu
--    change (content_updated_at, tenue par trg_seo_city_page_content_date).
CREATE OR REPLACE FUNCTION public.trg_indexnow_seo_city_pages()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
-- idx1_signalements_justes
BEGIN
  IF NEW.slug IS NOT NULL AND (
       TG_OP = 'INSERT'
       OR OLD.slug IS DISTINCT FROM NEW.slug
       OR OLD.content_updated_at IS DISTINCT FROM NEW.content_updated_at
     ) THEN
    PERFORM public.trigger_indexnow_push('/house-sitting/' || NEW.slug, 'auto-city');
  END IF;
  RETURN NEW;
END $fn$;

-- Sans liste de colonnes : content_updated_at est posée par un déclencheur, « UPDATE OF » ne la verrait pas.
DROP TRIGGER IF EXISTS trg_indexnow_seo_city_pages ON public.seo_city_pages;
CREATE TRIGGER trg_indexnow_seo_city_pages AFTER INSERT OR UPDATE ON public.seo_city_pages
  FOR EACH ROW EXECUTE FUNCTION public.trg_indexnow_seo_city_pages();
