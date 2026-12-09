-- Lot CLE6 « Le coin et la saison » (09/12/2026, maquette du canevas CLE6
-- validée par Jérémie le 09/12, « ok go »). Repère : cle6_le_coin.
--
-- Le coin d'un guide de ville : les gestes publics à 15 km de son centre sur
-- les 90 derniers jours (annonces publiées, coups de main, sorties, balades,
-- questions) et les nouveaux membres. Calcul de nuit dans keys_coin_stats,
-- lecture publique par public_coin_stats.
--
-- Saison (hiver décembre à février, printemps, été, automne) : objectif =
-- gestes du coin sur les 3 mois d'avant la saison, plus 2, et 3 au moins.
-- Objectif atteint : 20 points (objectif_coin) et un timbre de saison à chaque
-- membre qui a fait un geste dans le coin pendant la saison, une fois par
-- saison et par membre, même si ses gestes comptent dans plusieurs coins.
--
-- Garde-fous : comptes exclus du jeu (keys_is_excluded), contenus masqués,
-- annonces annulées et brouillons hors du compte ; un coup de main compte
-- après 7 jours en ligne ou dès qu'il reçoit une réponse ; aucun prénom,
-- aucune adresse dans la lecture publique.

-- 1. Barème -----------------------------------------------------------------------

INSERT INTO public.keys_actions (code, famille, libelle, points, points_min, points_max, cap_count, cap_period, is_fact, confirme_par) VALUES
  ('objectif_coin', 'communaute', 'Objectif de saison du coin atteint', 20, NULL, NULL, NULL, NULL, false, 'système')
ON CONFLICT (code) DO NOTHING;

-- 2. Tables -----------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.keys_coin_stats (
  guide_slug text PRIMARY KEY,
  city text NOT NULL,
  region text NOT NULL,
  window_from date NOT NULL,
  window_to date NOT NULL,
  gardes integer NOT NULL DEFAULT 0,
  coups_de_main integer NOT NULL DEFAULT 0,
  sorties integer NOT NULL DEFAULT 0,
  balades integer NOT NULL DEFAULT 0,
  questions integer NOT NULL DEFAULT 0,
  nouveaux integer NOT NULL DEFAULT 0,
  gestes integer NOT NULL DEFAULT 0,
  season_start date NOT NULL,
  season_target integer NOT NULL,
  season_done integer NOT NULL DEFAULT 0,
  reached_at timestamptz,
  computed_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.keys_coin_stats IS 'cle6_le_coin : chiffres du coin (15 km, 90 jours) et saison, calculés chaque nuit.';

GRANT ALL ON public.keys_coin_stats TO service_role;
REVOKE ALL ON public.keys_coin_stats FROM anon, authenticated;
ALTER TABLE public.keys_coin_stats ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.keys_member_season_stamps (
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  season_start date NOT NULL,
  guide_slug text NOT NULL,
  city text NOT NULL,
  region text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  seen_at timestamptz,
  PRIMARY KEY (user_id, season_start)
);

GRANT ALL ON public.keys_member_season_stamps TO service_role;
REVOKE ALL ON public.keys_member_season_stamps FROM anon, authenticated;
GRANT SELECT ON public.keys_member_season_stamps TO authenticated;
ALTER TABLE public.keys_member_season_stamps ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS keys_member_season_stamps_own ON public.keys_member_season_stamps;
CREATE POLICY keys_member_season_stamps_own ON public.keys_member_season_stamps FOR SELECT TO authenticated USING (user_id = auth.uid());

-- 3. Saison -------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.keys_season_start(p_day date)
RETURNS date
LANGUAGE sql
IMMUTABLE
SET search_path TO 'public'
AS $function$
  -- cle6_le_coin : hiver décembre à février, printemps mars, été juin, automne septembre.
  SELECT CASE
    WHEN extract(month FROM p_day) = 12 THEN make_date(extract(year FROM p_day)::int, 12, 1)
    WHEN extract(month FROM p_day) IN (1, 2) THEN make_date(extract(year FROM p_day)::int - 1, 12, 1)
    WHEN extract(month FROM p_day) IN (3, 4, 5) THEN make_date(extract(year FROM p_day)::int, 3, 1)
    WHEN extract(month FROM p_day) IN (6, 7, 8) THEN make_date(extract(year FROM p_day)::int, 6, 1)
    ELSE make_date(extract(year FROM p_day)::int, 9, 1)
  END;
$function$;

-- 4. Gestes ---------------------------------------------------------------------------

-- Gestes publics depuis p_from, avec leur position. kind 'nouveau' : un
-- nouveau membre, affiché mais hors du compte des gestes.
CREATE OR REPLACE FUNCTION public.keys_coin_events(p_from timestamptz)
RETURNS TABLE (kind text, user_id uuid, lat double precision, lng double precision, at timestamptz)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  -- cle6_le_coin
  SELECT e.kind, e.user_id, e.lat, e.lng, e.at
  FROM (
    SELECT 'garde'::text AS kind, s.user_id, p.latitude AS lat, p.longitude AS lng, coalesce(s.published_at, s.created_at) AS at
    FROM public.sits s
    JOIN public.profiles p ON p.id = s.user_id
    WHERE s.status::text NOT IN ('draft', 'cancelled')
      AND s.moderation_hidden_at IS NULL AND s.hidden_at IS NULL
      AND coalesce(s.published_at, s.created_at) >= p_from
    UNION ALL
    SELECT 'coup_de_main', m.user_id, coalesce(m.latitude::double precision, p.latitude), coalesce(m.longitude::double precision, p.longitude), m.created_at
    FROM public.small_missions m
    JOIN public.profiles p ON p.id = m.user_id
    WHERE m.moderation_hidden_at IS NULL AND m.hidden_at IS NULL
      AND m.created_at >= p_from
      AND (EXISTS (SELECT 1 FROM public.small_mission_responses r WHERE r.mission_id = m.id)
           OR (m.status::text <> 'cancelled' AND m.created_at <= now() - interval '7 days'))
    UNION ALL
    SELECT 'sortie', o.organizer_id, o.latitude::double precision, o.longitude::double precision, o.created_at
    FROM public.outings o
    WHERE o.hidden_at IS NULL AND o.cancelled_at IS NULL AND o.created_at >= p_from
    UNION ALL
    SELECT 'balade', w.author_id, w.start_lat, w.start_lng, w.reviewed_at
    FROM public.walks w
    WHERE w.status = 'publiee' AND w.reviewed_at >= p_from
    UNION ALL
    SELECT 'question', q.author_id, q.latitude, q.longitude, q.created_at
    FROM public.community_questions q
    WHERE NOT q.is_hidden AND q.created_at >= p_from
    UNION ALL
    SELECT 'nouveau', p.id, p.latitude, p.longitude, p.created_at
    FROM public.profiles p
    WHERE p.account_status = 'active' AND p.created_at >= p_from
  ) e
  WHERE e.lat IS NOT NULL AND e.lng IS NOT NULL AND e.at IS NOT NULL
    AND NOT public.keys_is_excluded(e.user_id);
$function$;

-- 5. Calcul de nuit ---------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.keys_coin_refresh()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  -- cle6_le_coin
  v_today date := (now() AT TIME ZONE 'Europe/Paris')::date;
  v_season date := public.keys_season_start((now() AT TIME ZONE 'Europe/Paris')::date);
  v_window_from date := (now() AT TIME ZONE 'Europe/Paris')::date - 90;
  v_from timestamptz;
  v_season_ts timestamptz;
  v_prev_ts timestamptz;
  v_window_ts timestamptz;
  v_points_source uuid;
  r record;
  m record;
  v_old public.keys_coin_stats%ROWTYPE;
  v_count integer := 0;
BEGIN
  v_season_ts := v_season::timestamp AT TIME ZONE 'Europe/Paris';
  v_prev_ts := (v_season - interval '3 months')::date::timestamp AT TIME ZONE 'Europe/Paris';
  v_window_ts := v_window_from::timestamp AT TIME ZONE 'Europe/Paris';
  v_from := least(v_prev_ts, v_window_ts);
  v_points_source := md5('cle6:objectif_coin:' || v_season::text)::uuid;

  DROP TABLE IF EXISTS pg_temp.keys_coin_ev;
  CREATE TEMP TABLE keys_coin_ev ON COMMIT DROP AS
    SELECT * FROM public.keys_coin_events(v_from);

  FOR r IN
    SELECT g.slug, g.city, public.keys_region(g.department) AS region,
      count(*) FILTER (WHERE e.kind = 'garde' AND e.at >= v_window_ts) AS gardes,
      count(*) FILTER (WHERE e.kind = 'coup_de_main' AND e.at >= v_window_ts) AS coups,
      count(*) FILTER (WHERE e.kind = 'sortie' AND e.at >= v_window_ts) AS sorties,
      count(*) FILTER (WHERE e.kind = 'balade' AND e.at >= v_window_ts) AS balades,
      count(*) FILTER (WHERE e.kind = 'question' AND e.at >= v_window_ts) AS questions,
      count(*) FILTER (WHERE e.kind = 'nouveau' AND e.at >= v_window_ts) AS nouveaux,
      count(*) FILTER (WHERE e.kind <> 'nouveau' AND e.at >= v_prev_ts AND e.at < v_season_ts) AS before_season,
      count(*) FILTER (WHERE e.kind <> 'nouveau' AND e.at >= v_season_ts) AS done
    FROM public.city_guides g
    LEFT JOIN keys_coin_ev e
      ON public.haversine_km(e.lat, e.lng, g.latitude, g.longitude) <= 15
    WHERE g.published AND g.latitude IS NOT NULL AND g.longitude IS NOT NULL AND g.slug IS NOT NULL
    GROUP BY g.slug, g.city, g.department
  LOOP
    SELECT * INTO v_old FROM public.keys_coin_stats WHERE guide_slug = r.slug;

    INSERT INTO public.keys_coin_stats AS k (guide_slug, city, region, window_from, window_to,
      gardes, coups_de_main, sorties, balades, questions, nouveaux, gestes,
      season_start, season_target, season_done, reached_at, computed_at)
    VALUES (r.slug, r.city, r.region, v_window_from, v_today,
      r.gardes, r.coups, r.sorties, r.balades, r.questions, r.nouveaux,
      r.gardes + r.coups + r.sorties + r.balades + r.questions,
      v_season, greatest(3, r.before_season + 2), r.done,
      CASE WHEN v_old.season_start = v_season THEN v_old.reached_at END, now())
    ON CONFLICT (guide_slug) DO UPDATE SET
      city = EXCLUDED.city, region = EXCLUDED.region,
      window_from = EXCLUDED.window_from, window_to = EXCLUDED.window_to,
      gardes = EXCLUDED.gardes, coups_de_main = EXCLUDED.coups_de_main, sorties = EXCLUDED.sorties,
      balades = EXCLUDED.balades, questions = EXCLUDED.questions, nouveaux = EXCLUDED.nouveaux,
      gestes = EXCLUDED.gestes, season_start = EXCLUDED.season_start,
      -- L'objectif d'une saison se fixe au premier calcul de la saison.
      season_target = CASE WHEN k.season_start = EXCLUDED.season_start THEN k.season_target ELSE EXCLUDED.season_target END,
      season_done = EXCLUDED.season_done,
      reached_at = EXCLUDED.reached_at,
      computed_at = EXCLUDED.computed_at;
    v_count := v_count + 1;

    -- Chiffres affichés changés : nouvelle copie du guide pour les robots.
    IF v_old.guide_slug IS NULL OR v_old.gardes <> r.gardes OR v_old.coups_de_main <> r.coups
       OR v_old.sorties <> r.sorties OR v_old.balades <> r.balades OR v_old.questions <> r.questions
       OR v_old.nouveaux <> r.nouveaux THEN
      BEGIN
        PERFORM public.enqueue_seo_url('/guides/' || r.slug);
      EXCEPTION WHEN OTHERS THEN
        PERFORM public.keys_log_error('coin_seo', SQLSTATE, SQLERRM, jsonb_build_object('guide', r.slug), 'info');
      END;
    END IF;

    -- Objectif atteint pour la première fois de la saison.
    IF EXISTS (SELECT 1 FROM public.keys_coin_stats k
               WHERE k.guide_slug = r.slug AND k.reached_at IS NULL AND k.season_done >= k.season_target) THEN
      UPDATE public.keys_coin_stats SET reached_at = now() WHERE guide_slug = r.slug;
      FOR m IN
        SELECT DISTINCT e.user_id
        FROM keys_coin_ev e, public.city_guides g
        WHERE g.slug = r.slug AND e.kind <> 'nouveau' AND e.at >= v_season_ts
          AND public.haversine_km(e.lat, e.lng, g.latitude, g.longitude) <= 15
      LOOP
        BEGIN
          IF public.keys_award(m.user_id, 'objectif_coin', 'keys_coin_stats', v_points_source, now(), NULL, NULL, 'daily') > 0 THEN
            INSERT INTO public.keys_member_season_stamps (user_id, season_start, guide_slug, city, region)
            VALUES (m.user_id, v_season, r.slug, r.city, r.region)
            ON CONFLICT (user_id, season_start) DO NOTHING;
          END IF;
        EXCEPTION WHEN OTHERS THEN
          PERFORM public.keys_log_error('coin_award', SQLSTATE, SQLERRM, jsonb_build_object('guide', r.slug, 'user_id', m.user_id));
        END;
      END LOOP;
    END IF;
  END LOOP;

  RETURN v_count;
END;
$function$;

-- 6. Lectures ------------------------------------------------------------------------------

CREATE OR REPLACE VIEW public.public_coin_stats AS
SELECT k.guide_slug, k.city, k.region, k.window_from, k.window_to,
       k.gardes, k.coups_de_main, k.sorties, k.balades, k.questions, k.nouveaux, k.gestes,
       k.season_start, k.season_target, k.season_done, (k.reached_at IS NOT NULL) AS season_reached
FROM public.keys_coin_stats k
JOIN public.city_guides g ON g.slug = k.guide_slug AND g.published;

COMMENT ON VIEW public.public_coin_stats IS 'cle6_le_coin : chiffres publics du coin, totaux anonymes, aucun prénom ni adresse.';

REVOKE ALL ON public.public_coin_stats FROM PUBLIC;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.public_coin_stats FROM anon, authenticated;
GRANT SELECT ON public.public_coin_stats TO anon, authenticated;
GRANT ALL ON public.public_coin_stats TO service_role;

-- Le coin du membre connecté (tableau de bord, drapeau « Les clés »).
CREATE OR REPLACE FUNCTION public.keys_my_coin()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  -- cle6_le_coin
  v_user uuid := auth.uid();
  v_p record;
  v_slug text;
  v_k public.keys_coin_stats%ROWTYPE;
  v_mine integer := 0;
  v_stamp boolean := false;
BEGIN
  IF v_user IS NULL OR NOT public.keys_rewards_open_for(v_user) THEN
    RETURN NULL;
  END IF;
  SELECT city, latitude, longitude INTO v_p FROM public.profiles WHERE id = v_user;
  IF NOT FOUND THEN
    RETURN NULL;
  END IF;
  v_slug := public.walk_guide_for(v_p.city, v_p.latitude, v_p.longitude);
  IF v_slug IS NULL THEN
    RETURN NULL;
  END IF;
  SELECT * INTO v_k FROM public.keys_coin_stats WHERE guide_slug = v_slug;
  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  SELECT count(*) INTO v_mine
  FROM public.keys_coin_events(v_k.season_start::timestamp AT TIME ZONE 'Europe/Paris') e, public.city_guides g
  WHERE g.slug = v_slug AND e.user_id = v_user AND e.kind <> 'nouveau'
    AND public.haversine_km(e.lat, e.lng, g.latitude, g.longitude) <= 15;

  SELECT EXISTS (SELECT 1 FROM public.keys_member_season_stamps s WHERE s.user_id = v_user AND s.season_start = v_k.season_start)
    INTO v_stamp;

  RETURN jsonb_build_object(
    'guide_slug', v_k.guide_slug, 'city', v_k.city, 'region', v_k.region,
    'season_start', v_k.season_start, 'season_target', v_k.season_target,
    'season_done', v_k.season_done, 'season_reached', v_k.reached_at IS NOT NULL,
    'mine', v_mine, 'season_stamp', v_stamp);
END;
$function$;

COMMENT ON FUNCTION public.keys_coin_refresh() IS 'cle6_le_coin : chiffres du coin et saison, objectif atteint payé une fois par saison et par membre.';

-- 7. Droits ---------------------------------------------------------------------------------

REVOKE ALL ON FUNCTION public.keys_season_start(date) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.keys_season_start(date) TO anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.keys_coin_events(timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.keys_coin_events(timestamptz) TO service_role;
REVOKE ALL ON FUNCTION public.keys_coin_refresh() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.keys_coin_refresh() TO service_role;
REVOKE ALL ON FUNCTION public.keys_my_coin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.keys_my_coin() TO authenticated, service_role;

-- 8. Premier calcul et tâche de nuit --------------------------------------------------------

SELECT public.keys_coin_refresh();

SELECT cron.unschedule('keys-coin-daily') WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'keys-coin-daily');
SELECT cron.schedule(
  'keys-coin-daily',
  '51 3 * * *',
  $cmd$SELECT public.run_logged_cron('keys-coin-daily', 'SELECT public.keys_coin_refresh();', 0);$cmd$
);
