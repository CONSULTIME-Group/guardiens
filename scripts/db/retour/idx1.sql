-- Retour arrière du lot IDX1 : corps et déclencheur en production le 01/01/2027.
CREATE OR REPLACE FUNCTION public.trg_indexnow_sits()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.status = 'published'::sit_status AND (
       TG_OP = 'INSERT'
       OR OLD.status IS DISTINCT FROM NEW.status
     ) THEN
    PERFORM public.trigger_indexnow_push('/sits/' || NEW.id::text, 'auto-sit');
  END IF;
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.trg_indexnow_seo_city_pages()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.slug IS NOT NULL AND (TG_OP = 'INSERT' OR OLD.slug IS DISTINCT FROM NEW.slug OR OLD.updated_at IS DISTINCT FROM NEW.updated_at) THEN
    PERFORM public.trigger_indexnow_push('/house-sitting/' || NEW.slug, 'auto-city');
  END IF;
  RETURN NEW;
END; $function$;

DROP TRIGGER IF EXISTS trg_indexnow_seo_city_pages ON public.seo_city_pages;
CREATE TRIGGER trg_indexnow_seo_city_pages AFTER INSERT OR UPDATE OF slug, updated_at ON public.seo_city_pages
  FOR EACH ROW EXECUTE FUNCTION public.trg_indexnow_seo_city_pages();
