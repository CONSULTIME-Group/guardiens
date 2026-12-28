-- Lot PIL1 (23/12/2026, audit claude/lots/audit-pilotage-entraide-admin-23-decembre-2026.md, « 1 oui » de Jérémie sur les maquettes).
-- Rejouable. Repère : pil1_tableau.
-- admin_mutual_aid_board : les besoins d'une période suivis du début à la fin, ce qui attend un geste, les emails partis.
-- p_days nul : depuis le début. Les comptes de l'équipe sont à part partout.
CREATE OR REPLACE FUNCTION public.admin_mutual_aid_board(p_days integer DEFAULT 90)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $fn$
-- pil1_tableau
DECLARE
  v_days integer := CASE WHEN p_days IS NULL THEN NULL ELSE least(greatest(p_days, 1), 3650) END;
  v_since timestamptz := CASE WHEN p_days IS NULL THEN '-infinity'::timestamptz ELSE now() - make_interval(days => least(greatest(p_days, 1), 3650)) END;
  v_month timestamptz := now() - interval '30 days';
  v_first_month date := (date_trunc('month', now() AT TIME ZONE 'Europe/Paris') - interval '4 months')::date;
  v_team uuid[] := ARRAY(SELECT ur.user_id FROM public.user_roles ur WHERE ur.role = 'admin'::public.app_role);
BEGIN
  IF NOT coalesce(public.has_role(auth.uid(), 'admin'::public.app_role), false) THEN RAISE EXCEPTION 'ADMIN_ONLY' USING ERRCODE = '42501'; END IF;
  RETURN jsonb_build_object(
    'days', v_days,
    'needs', (
      WITH need AS (
        SELECT m.id, m.user_id, m.created_at, m.close_reason
        FROM public.small_missions m
        WHERE m.mission_type::text = 'besoin' AND m.category::text <> 'projet' AND m.created_at >= v_since AND NOT (m.user_id = ANY (v_team))
      ), prop AS (
        SELECT r.mission_id, min(r.created_at) AS first_at, bool_or(r.status::text = 'accepted') AS kept,
               bool_or(r.status::text = 'accepted' OR (SELECT count(DISTINCT g.sender_id) FROM public.messages g
                        WHERE g.conversation_id = r.conversation_id AND NOT coalesce(g.is_system, false)) >= 2) AS talked
        FROM public.small_mission_responses r JOIN need n ON n.id = r.mission_id
        GROUP BY r.mission_id
      ), done AS (
        SELECT n.id FROM need n
        WHERE n.close_reason = 'meetup_confirmed'
           OR EXISTS (SELECT 1 FROM public.mission_feedbacks f WHERE f.mission_id = n.id AND f.positive)
      )
      SELECT jsonb_build_object(
        'published', count(*), 'members', count(DISTINCT n.user_id), 'proposed', count(p.mission_id),
        'talked', count(*) FILTER (WHERE p.talked), 'kept', count(*) FILTER (WHERE p.kept),
        'confirmed', count(d.id),
        'names', coalesce(jsonb_agg(pr.first_name ORDER BY n.created_at) FILTER (WHERE p.kept AND pr.first_name IS NOT NULL), '[]'::jsonb),
        'median_days', percentile_cont(0.5) WITHIN GROUP (ORDER BY extract(epoch FROM p.first_at - n.created_at) / 86400.0) FILTER (WHERE p.mission_id IS NOT NULL)
      )
      FROM need n LEFT JOIN prop p ON p.mission_id = n.id LEFT JOIN done d ON d.id = n.id LEFT JOIN public.profiles pr ON pr.id = n.user_id
    ),
    'months', (
      SELECT jsonb_agg(jsonb_build_object('month', to_char(s.d, 'YYYY-MM'), 'n', (
        SELECT count(*) FROM public.small_missions m
        WHERE m.mission_type::text = 'besoin' AND m.category::text <> 'projet' AND NOT (m.user_id = ANY (v_team))
          AND m.created_at >= (s.d::timestamp AT TIME ZONE 'Europe/Paris')
          AND m.created_at < ((s.d::timestamp + interval '1 month') AT TIME ZONE 'Europe/Paris')
      )) ORDER BY s.d)
      FROM (SELECT (v_first_month + make_interval(months => i))::date AS d FROM generate_series(0, 4) i) s
    ),
    'waiting', (
      SELECT coalesce(jsonb_agg(to_jsonb(x) ORDER BY x.since), '[]'::jsonb) FROM (
        SELECT m.id, m.title, m.city, p.first_name, min(r.created_at) AS since, count(*) AS proposals,
               (array_agg(h.first_name ORDER BY r.created_at))[1] AS helper
        FROM public.small_missions m
        JOIN public.small_mission_responses r ON r.mission_id = m.id AND r.status::text = 'pending'
        JOIN public.profiles p ON p.id = m.user_id
        LEFT JOIN public.profiles h ON h.id = r.responder_id
        WHERE m.mission_type::text = 'besoin' AND m.category::text <> 'projet' AND m.status::text = 'open' AND NOT (m.user_id = ANY (v_team))
        GROUP BY m.id, m.title, m.city, p.first_name
      ) x
    ),
    'composer', (
      SELECT jsonb_build_object('opened', count(*) FILTER (WHERE x.opened), 'left_first', count(*) FILTER (WHERE x.opened AND NOT x.further),
                                'published', count(*) FILTER (WHERE x.sent))
      FROM (
        SELECT e.user_id, bool_or(e.event_type = 'mission_composer_opened') AS opened,
               bool_or(e.event_type <> 'mission_composer_opened') AS further, bool_or(e.event_type = 'mission_composer_submitted') AS sent
        FROM public.analytics_events e
        WHERE e.event_type IN ('mission_composer_opened', 'mission_composer_step1_completed', 'mission_composer_step2_completed', 'mission_composer_submitted')
          AND e.created_at >= v_month AND e.user_id IS NOT NULL AND NOT (e.user_id = ANY (v_team))
        GROUP BY e.user_id
      ) x
    ),
    'stopped', (
      SELECT coalesce(jsonb_agg(to_jsonb(x) ORDER BY x.at), '[]'::jsonb) FROM (
        SELECT s.user_id, p.first_name, p.city, s.at
        FROM (
          SELECT e.user_id, max(e.created_at) AS at FROM public.analytics_events e
          WHERE e.event_type = 'mission_composer_step2_completed' AND e.created_at >= v_month AND e.user_id IS NOT NULL AND NOT (e.user_id = ANY (v_team))
          GROUP BY e.user_id
        ) s
        JOIN public.profiles p ON p.id = s.user_id AND p.account_status = 'active'
        WHERE s.at < now() - interval '1 day'
          AND NOT EXISTS (SELECT 1 FROM public.small_missions m WHERE m.user_id = s.user_id AND m.created_at >= s.at - interval '5 minutes')
          AND NOT EXISTS (
            SELECT 1 FROM public.conversations c JOIN public.messages g ON g.conversation_id = c.id
            WHERE (c.owner_id = s.user_id OR c.sitter_id = s.user_id) AND g.sender_id = ANY (v_team) AND g.created_at > s.at)
      ) x
    ),
    'helpers', (
      SELECT jsonb_build_object(
        'total', count(*) FILTER (WHERE p.available_for_help),
        'recent', count(*) FILTER (WHERE p.available_for_help AND p.last_seen_at >= v_month),
        'described', count(*) FILTER (WHERE p.available_for_help AND btrim(coalesce(p.helps_with, '')) <> ''),
        'joined', count(*) FILTER (WHERE p.created_at >= v_month),
        'joined_ready', count(*) FILTER (WHERE p.created_at >= v_month AND p.available_for_help))
      FROM public.profiles p WHERE p.account_status = 'active' AND NOT (p.id = ANY (v_team))
    ),
    'emails', (
      SELECT coalesce(jsonb_agg(to_jsonb(x) ORDER BY x.received DESC, x.template), '[]'::jsonb) FROM (
        SELECT l.template_name AS template, count(DISTINCT l.message_id) AS received,
               count(DISTINCT l.message_id) FILTER (WHERE l.open_count > 0) AS opened,
               count(DISTINCT l.message_id) FILTER (WHERE l.click_count > 0) AS clicked,
               min(l.created_at) AS first_at
        FROM public.email_send_log l
        WHERE l.created_at >= v_month AND l.delivered_at IS NOT NULL
          AND (l.template_name LIKE 'mission-%' OR l.template_name LIKE 'mutual-aid-%' OR l.template_name LIKE 'entraide-%' OR l.template_name IN ('discover-entraide', 'helper-to-guard'))
        GROUP BY l.template_name
      ) x
    )
  );
END $fn$;
REVOKE ALL ON FUNCTION public.admin_mutual_aid_board(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_mutual_aid_board(integer) TO authenticated, service_role;
