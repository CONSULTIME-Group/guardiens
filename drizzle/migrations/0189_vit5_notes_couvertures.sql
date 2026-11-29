-- Lot VIT5 (29 novembre 2026) : toute couverture d'une garde ouverte reçoit
-- une note, pour le classement par défaut de la vitrine de la home (VIT4).
-- Le site n'analyse que les photos de la galerie du propriétaire : une
-- couverture prise parmi les photos des animaux, ou choisie par l'admin,
-- restait sans note (3 gardes sur 26 le 29/11). Rattrapage du 29/11 fait à la
-- main pour les 16 couvertures d'alors ; cette tâche prend la suite.
-- Repère : vit5_notes_couvertures.

-- Couvertures des gardes publiées, ouvertes aux candidatures et non
-- terminées (jour de Paris), sans relevé, ou dont le relevé sans note a plus
-- de 7 jours (analyse impossible, reprise une fois par semaine).
CREATE OR REPLACE FUNCTION public.home_covers_to_score(p_limit integer DEFAULT 6)
RETURNS TABLE (user_id uuid, photo_url text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  -- vit5_notes_couvertures
  SELECT DISTINCT ON (s.cover_photo_url) s.user_id, s.cover_photo_url
  FROM public.sits s
  LEFT JOIN public.owner_gallery_insights g ON g.photo_url = s.cover_photo_url
  WHERE s.status = 'published'
    AND s.accepting_applications
    AND (s.end_date IS NULL OR s.end_date >= (now() AT TIME ZONE 'Europe/Paris')::date)
    AND s.cover_photo_url IS NOT NULL
    AND s.cover_photo_url LIKE 'https://%'
    AND (g.photo_url IS NULL OR (g.score IS NULL AND g.analyzed_at < now() - interval '7 days'))
  ORDER BY s.cover_photo_url, s.created_at DESC
  LIMIT greatest(1, least(coalesce(p_limit, 6), 6))
$function$;

COMMENT ON FUNCTION public.home_covers_to_score(integer) IS
  'Lot VIT5 : couvertures des gardes ouvertes à noter (6 au plus), lues par analyze-photo-quality en mode covers.';
REVOKE ALL ON FUNCTION public.home_covers_to_score(integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.home_covers_to_score(integer) TO service_role;

-- Une fois par jour à 5 h 23 UTC (6 h 23 l'hiver à Paris, décision de
-- Jérémie du 29/11 : un passage quotidien suffit ; règle REL1b et JOURN2 :
-- jamais une minute multiple de 5). La fonction écrit une ligne cron_run_log
-- par passage (withCronRunLog, edge_name analyze-photo-quality).
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'score-home-covers') THEN
    PERFORM cron.unschedule('score-home-covers');
  END IF;
  PERFORM cron.schedule('score-home-covers', '23 5 * * *', $cmd$
SELECT net.http_post(
  url := 'https://erhccyqevdyevpyctsjj.supabase.co/functions/v1/analyze-photo-quality',
  headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'supabase_service_role_key' LIMIT 1)),
  body := '{"mode":"covers"}'::jsonb
);
$cmd$);
END $$;
