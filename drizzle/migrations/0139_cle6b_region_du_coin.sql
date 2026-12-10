CREATE OR REPLACE FUNCTION public.keys_coin_region()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  -- cle6b_region_du_coin
  v_region text;
BEGIN
  SELECT public.keys_region(public.keys_dept_from_postal(g.postal_code)) INTO v_region
  FROM public.city_guides g WHERE g.slug = NEW.guide_slug LIMIT 1;
  IF v_region IS NOT NULL AND v_region <> 'inconnue' THEN
    NEW.region := v_region;
  END IF;
  RETURN NEW;
END;
$function$;

COMMENT ON FUNCTION public.keys_coin_region() IS 'cle6b_region_du_coin : région du coin lue sur le code postal du guide.';
REVOKE ALL ON FUNCTION public.keys_coin_region() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.keys_coin_region() TO service_role;

DROP TRIGGER IF EXISTS trg_keys_coin_region ON public.keys_coin_stats;
CREATE TRIGGER trg_keys_coin_region BEFORE INSERT OR UPDATE ON public.keys_coin_stats
  FOR EACH ROW EXECUTE FUNCTION public.keys_coin_region();
DROP TRIGGER IF EXISTS trg_keys_season_stamp_region ON public.keys_member_season_stamps;
CREATE TRIGGER trg_keys_season_stamp_region BEFORE INSERT OR UPDATE ON public.keys_member_season_stamps
  FOR EACH ROW EXECUTE FUNCTION public.keys_coin_region();

UPDATE public.keys_coin_stats SET region = region WHERE true;
UPDATE public.keys_member_season_stamps SET region = region WHERE true;