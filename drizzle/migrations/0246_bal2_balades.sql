-- Lot BAL2 (22/12/2026, audit claude/lots/audit-balades-admin-22-decembre-2026.md).
--  * Une balade à relire entre dans les files où un membre attend (admin_human_queues).
--  * admin_walks_overview : à relire, publiées, chemin de la porte à la publication.
--  * Une précision demandée sur la balade d'un chien mène à un écran qui l'ouvre.
--  * admin_outing_cities : une ville à moins de 15 km d'une plus grande s'efface.
-- Rejouable. Aucune donnée modifiée.

-- 1. File « walks » ajoutée à la liste existante, sans toucher aux autres files.
DO $do$
DECLARE
  v_def text := pg_get_functiondef('public.admin_human_queues()'::regprocedure);
  v_anchor text := '(SELECT jsonb_build_object(''key'', ''errorsOld''';
BEGIN
  IF position('bal2_balades_a_relire' IN v_def) > 0 THEN RETURN; END IF;
  IF position(v_anchor IN v_def) = 0 THEN RAISE EXCEPTION 'BAL2 : ancre errorsOld introuvable dans admin_human_queues'; END IF;
  EXECUTE replace(v_def, v_anchor,
    '-- bal2_balades_a_relire' || E'\n' ||
    '    (SELECT jsonb_build_object(''key'', ''walks'', ''count'', count(*), ''oldest'', min(updated_at))' || E'\n' ||
    '       FROM walks WHERE status = ''en_relecture''),' || E'\n    ' || v_anchor);
END
$do$;

-- 2. Lecture de l'onglet Balades.
CREATE OR REPLACE FUNCTION public.admin_walks_overview() RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $fn$
-- bal2_onglet_balades
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'ADMIN_ONLY' USING ERRCODE = '42501';
  END IF;
  RETURN jsonb_build_object(
    'queue', public.walk_admin_queue(),
    'published', COALESCE((
      SELECT jsonb_agg(to_jsonb(x) ORDER BY x.published_at DESC)
      FROM (SELECT w.id, w.kind, COALESCE(w.name, w.start_label) AS name, w.city, w.guide_slug, w.slug, w.author_id,
                   p.first_name AS author_first_name, w.published_at, w.thanks_count
              FROM public.walks w LEFT JOIN public.profiles p ON p.id = w.author_id
             WHERE w.status = 'publiee' ORDER BY w.published_at DESC LIMIT 200) x), '[]'::jsonb),
    -- Membres hors équipe, depuis l'ouverture des balades.
    'counters', jsonb_build_object(
      'opened', (SELECT count(DISTINCT e.user_id) FROM public.analytics_events e
                  WHERE e.event_type = 'page_view' AND e.source = '/balades/partager' AND e.created_at >= '2026-12-09'
                    AND e.user_id IS NOT NULL AND NOT public.has_role(e.user_id, 'admin'::public.app_role)),
      'form_shown', (SELECT count(DISTINCT e.user_id) FROM public.analytics_events e
                  WHERE e.event_type = 'walk_share_form_shown' AND e.created_at >= '2026-12-09'
                    AND e.user_id IS NOT NULL AND NOT public.has_role(e.user_id, 'admin'::public.app_role)),
      'sent', (SELECT count(DISTINCT w.author_id) FROM public.walks w
                  WHERE (w.kind = 'membre' OR w.share_in_guide) AND NOT public.has_role(w.author_id, 'admin'::public.app_role)),
      'published', (SELECT count(*) FROM public.walks w WHERE w.status = 'publiee'),
      'guides', (SELECT count(*) FROM public.city_guides g WHERE g.published),
      'guides_with_walk', (SELECT count(DISTINCT w.guide_slug) FROM public.walks w WHERE w.status = 'publiee'),
      'dog_sits', (SELECT count(*) FROM public.sits s WHERE s.status::text = 'published'
                    AND EXISTS (SELECT 1 FROM public.pets t WHERE t.property_id = s.property_id AND t.species::text = 'dog')),
      'dog_sits_with_walk', (SELECT count(*) FROM public.sits s WHERE s.status::text = 'published'
                    AND EXISTS (SELECT 1 FROM public.pets t WHERE t.property_id = s.property_id AND t.species::text = 'dog')
                    AND EXISTS (SELECT 1 FROM public.walks w WHERE w.property_id = s.property_id AND w.kind = 'chien')))
  );
END
$fn$;
REVOKE ALL ON FUNCTION public.admin_walks_overview() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_walks_overview() TO authenticated, service_role;

-- 3. Le lien d'une précision : la balade d'un chien se reprend par son logement.
DO $do$
DECLARE
  v_def text := pg_get_functiondef('public.walk_review(uuid,text,text)'::regprocedure);
  v_old text := '''/balades/partager?modifier='' || v_row.id::text';
BEGIN
  IF position('bal2_precision_chien' IN v_def) > 0 THEN RETURN; END IF;
  IF position(v_old IN v_def) = 0 THEN RAISE EXCEPTION 'BAL2 : lien de correction introuvable dans walk_review'; END IF;
  EXECUTE replace(v_def, v_old,
    '/* bal2_precision_chien */ CASE WHEN v_row.kind = ''chien'' THEN ''/balades/partager?chien='' || v_row.property_id::text ELSE ' || v_old || ' END');
END
$do$;

-- 4. Villes où une sortie réunirait du monde : une par bassin.
CREATE OR REPLACE FUNCTION public.admin_outing_cities(p_limit integer DEFAULT 6)
 RETURNS TABLE(city text, reach integer, active integer)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $fn$
-- sort15_villes, bal2_un_bassin_une_ville
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Not authorized' USING ERRCODE = '42501';
  END IF;
  RETURN QUERY
  WITH m AS (
    SELECT p.latitude::numeric AS la, p.longitude::numeric AS lo, lower(btrim(p.city)) AS v,
           COALESCE(p.last_seen_at > now() - interval '30 days', false) AS recent
      FROM public.profiles p
     WHERE COALESCE(p.account_status, 'active') = 'active' AND p.latitude IS NOT NULL AND p.longitude IS NOT NULL
       AND NOT EXISTS (SELECT 1 FROM public.outing_alert_preferences f WHERE f.user_id = p.id AND NOT f.enabled)
  ), c AS (
    -- Mediane : une position aberrante ne deplace pas la ville.
    SELECT m.v, count(*) AS own, percentile_cont(0.5) WITHIN GROUP (ORDER BY m.la::float8)::numeric AS la,
           percentile_cont(0.5) WITHIN GROUP (ORDER BY m.lo::float8)::numeric AS lo
      FROM m WHERE m.recent AND m.v <> '' GROUP BY m.v ORDER BY count(*) DESC, m.v LIMIT 30
  ), k AS (
    -- La ville qui compte le plus de membres venus ce mois-ci garde son bassin de 15 km.
    SELECT c.* FROM c WHERE NOT EXISTS (
      SELECT 1 FROM c d WHERE d.v <> c.v AND (d.own > c.own OR (d.own = c.own AND d.v < c.v))
         AND public.outing_distance_km(c.la, c.lo, d.la, d.lo) <= 15)
  ), n AS (
    SELECT k.v, count(*)::int AS nr, (count(*) FILTER (WHERE m.recent))::int AS na
      FROM k JOIN m ON public.outing_distance_km(k.la, k.lo, m.la, m.lo) <= 15 GROUP BY k.v
  )
  SELECT initcap(n.v), n.nr, n.na FROM n ORDER BY n.nr DESC, n.v LIMIT LEAST(GREATEST(COALESCE(p_limit, 6), 1), 15);
END
$fn$;
REVOKE ALL ON FUNCTION public.admin_outing_cities(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_outing_cities(integer) TO authenticated, service_role;
