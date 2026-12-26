-- Lot TDB2 (26/12/2026, « oui » de Jérémie à la nouvelle version du tableau de bord) :
-- ce qui se passe sur une annonce, en une lecture. Lecture seule, aucune donnée modifiée.
-- Pour tout membre connecté : vues de la semaine, membres qui l'ont vue, et si personne n'a encore postulé.
-- Pour le propriétaire de l'annonce seulement : combien de gardiens ont été prévenus par email.
-- Aucun nom, aucun identifiant de membre ne sort. Marqueur : tdb2_signaux.
CREATE OR REPLACE FUNCTION public.home_sit_signals(p_sit_ids uuid[])
RETURNS TABLE(sit_id uuid, views_7d integer, members integer, no_application boolean, notified integer)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  -- tdb2_signaux
  WITH wanted AS (
    SELECT s.id, s.user_id
    FROM public.sits s
    WHERE auth.uid() IS NOT NULL
      AND s.id = ANY ((p_sit_ids)[1:12])
      AND ((s.status = 'published' AND s.hidden_at IS NULL AND s.moderation_hidden_at IS NULL) OR s.user_id = auth.uid())
  )
  SELECT w.id,
    COALESCE(v.semaine, 0)::integer,
    COALESCE(v.membres, 0)::integer,
    NOT EXISTS (SELECT 1 FROM public.applications a WHERE a.sit_id = w.id),
    CASE WHEN w.user_id = auth.uid() THEN (
      SELECT count(DISTINCT l.user_id)::integer FROM public.sit_notification_log l
      WHERE w.id = ANY (l.sit_ids) AND l.status = 'claimed'
    ) END
  FROM wanted w
  LEFT JOIN LATERAL (
    SELECT count(*) FILTER (WHERE e.created_at > now() - interval '7 days') AS semaine,
           count(DISTINCT e.user_id) AS membres
    FROM public.analytics_events e
    WHERE e.event_type = 'sit_view'
      AND e.metadata->>'sit_id' = w.id::text
      AND e.user_id IS DISTINCT FROM w.user_id
  ) v ON true;
$function$;

REVOKE ALL ON FUNCTION public.home_sit_signals(uuid[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.home_sit_signals(uuid[]) TO authenticated, service_role;
