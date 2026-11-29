-- Lot VIT3 (29 novembre 2026) : trois annonces à la une de la home.
-- Décision de Jérémie du 29/11 (« option B ») : l'admin choisit lui-même les
-- plus belles maisons, trois au plus, épinglées en tête de la vitrine
-- « En ce moment ». Repère : vit3_trois_a_la_une (le repère vit2_a_la_une reste,
-- le contrat de la migration 0152 le lit).
-- Une épingle dont la garde n'est plus publiée ou est terminée est retirée
-- avant de compter les places, pour qu'une épingle périmée ne bloque rien.
CREATE OR REPLACE FUNCTION public.admin_set_home_featured(p_sit uuid, p_on boolean)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  -- vit2_a_la_une : réservé aux admins.
  -- vit3_trois_a_la_une : trois annonces épinglées au plus.
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;
  IF NOT p_on THEN
    DELETE FROM public.home_featured_sit WHERE sit_id = p_sit;
    RETURN false;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.sits s WHERE s.id = p_sit AND s.status = 'published') THEN
    RAISE EXCEPTION 'sit_not_published' USING ERRCODE = 'P0001';
  END IF;
  DELETE FROM public.home_featured_sit f
  WHERE NOT EXISTS (
    SELECT 1 FROM public.sits s
    WHERE s.id = f.sit_id
      AND s.status = 'published'
      AND (s.end_date IS NULL OR s.end_date >= (now() AT TIME ZONE 'Europe/Paris')::date)
  );
  IF NOT EXISTS (SELECT 1 FROM public.home_featured_sit WHERE sit_id = p_sit)
     AND (SELECT count(*) FROM public.home_featured_sit) >= 3 THEN
    RAISE EXCEPTION 'featured_limit' USING ERRCODE = 'P0001', HINT = 'home_featured_limit';
  END IF;
  INSERT INTO public.home_featured_sit (sit_id, featured_by)
  VALUES (p_sit, auth.uid())
  ON CONFLICT (sit_id) DO UPDATE SET featured_at = now(), featured_by = excluded.featured_by;
  RETURN true;
END;
$function$;

COMMENT ON FUNCTION public.admin_set_home_featured(uuid, boolean) IS
  'Lots VIT2 et VIT3 : épingle ou retire une garde à la une de la home, trois au plus. Admins seulement.';
COMMENT ON TABLE public.home_featured_sit IS
  'Lots VIT2 et VIT3 : gardes épinglées en tête de la vitrine de la home. Trois lignes au plus, écrites par admin_set_home_featured.';
REVOKE ALL ON FUNCTION public.admin_set_home_featured(uuid, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_home_featured(uuid, boolean) TO authenticated, service_role;
