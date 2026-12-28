-- Lot OUT5 (24/12/2026, audit claude/lots/audit-reglages-technique-admin-24-decembre-2026.md, « 2 oui, 3 oui » de Jérémie sur les maquettes).
-- Rejouable. Repères : out5_reglages, out5_vitesse, out5_messagerie, out5_affinite, out5_journal, out5_sans_instantanes.
-- 1. Réglages : les rappels aux membres ont leur interrupteur, distinct des alertes de l'équipe. Un réglage se change par une seule
--    fonction, qui écrit toujours au journal (une page ouverte avant la mise en ligne ne peut plus écrire sans trace).
-- 2. Vitesse, messagerie, affinité, journal : une lecture par page, calculée en base.
-- 3. Les instantanés Prerender ne sont plus lus depuis le 20/12 : plus aucune demande, le voyant « Rendu SEO » devient « Vitesse ».

-- 1. Réglages
INSERT INTO public.feature_flags (key, enabled, description)
SELECT 'member_reminders_active', f.enabled, 'Rappels automatiques aux membres : candidature sans réponse, garde à confirmer, affinité à compléter, longue absence (lot OUT5)'
FROM public.feature_flags f WHERE f.key = 'admin_signals_active'
ON CONFLICT (key) DO NOTHING;

CREATE OR REPLACE FUNCTION public.admin_set_setting(p_key text, p_enabled boolean DEFAULT NULL, p_value integer DEFAULT NULL, p_note text DEFAULT NULL)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $fn$
-- out5_reglages
DECLARE v public.feature_flags%ROWTYPE;
BEGIN
  IF NOT coalesce(public.has_role(auth.uid(), 'admin'::public.app_role), false) THEN RAISE EXCEPTION 'ADMIN_ONLY' USING ERRCODE = '42501'; END IF;
  IF (p_enabled IS NULL) = (p_value IS NULL) THEN RAISE EXCEPTION 'BAD_SETTING' USING ERRCODE = '22023'; END IF;
  SELECT * INTO v FROM public.feature_flags WHERE key = p_key FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'UNKNOWN_SETTING' USING ERRCODE = '22023'; END IF;
  -- Un seuil se règle par sa valeur, tout le reste s'allume ou s'éteint.
  IF p_value IS NOT NULL AND NOT coalesce((p_key = 'affinity_min_common_criteria' AND p_value BETWEEN 1 AND 5)
    OR (p_key = 'affinity_min_score_percent' AND p_value BETWEEN 20 AND 60), false) THEN RAISE EXCEPTION 'BAD_VALUE' USING ERRCODE = '22023'; END IF;
  IF p_enabled IS NOT NULL AND v.value_int IS NOT NULL THEN RAISE EXCEPTION 'BAD_SETTING' USING ERRCODE = '22023'; END IF;
  IF (p_enabled IS NOT NULL AND v.enabled = p_enabled) OR (p_value IS NOT NULL AND v.value_int = p_value) THEN RETURN; END IF;
  UPDATE public.feature_flags SET enabled = coalesce(p_enabled, enabled), value_int = coalesce(p_value, value_int), updated_at = now(), updated_by = auth.uid() WHERE key = p_key;
  INSERT INTO public.admin_action_logs (admin_id, action, target_type, note, metadata)
  VALUES (auth.uid(), 'feature_flag_update', 'feature_flag', nullif(btrim(left(coalesce(p_note, ''), 300)), ''),
    jsonb_build_object('key', p_key, 'old_value', CASE WHEN p_value IS NULL THEN to_jsonb(v.enabled) ELSE to_jsonb(v.value_int) END,
      'new_value', CASE WHEN p_value IS NULL THEN to_jsonb(p_enabled) ELSE to_jsonb(p_value) END));
END $fn$;
REVOKE ALL ON FUNCTION public.admin_set_setting(text, boolean, integer, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_setting(text, boolean, integer, text) TO authenticated;
DROP POLICY IF EXISTS "Seuls les admins peuvent modifier les flags" ON public.feature_flags;

-- 2. Vitesse : mesures réelles au téléphone, trois visites sur quatre font mieux que le chiffre donné.
CREATE OR REPLACE FUNCTION public.admin_speed_overview()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $fn$
-- out5_vitesse
BEGIN
  IF NOT coalesce(public.has_role(auth.uid(), 'admin'::public.app_role), false) THEN RAISE EXCEPTION 'ADMIN_ONLY' USING ERRCODE = '42501'; END IF;
  RETURN (
    WITH v AS MATERIALIZED (
      SELECT (e.created_at AT TIME ZONE 'Europe/Paris')::date AS d, e.created_at > now() - interval '7 days' AS cur, e.metadata->>'path' AS path, k.key AS m, (k.value->>'value')::numeric AS val
      FROM public.analytics_events e
      CROSS JOIN LATERAL jsonb_each(CASE WHEN jsonb_typeof(e.metadata->'metrics') = 'object' THEN e.metadata->'metrics' ELSE '{}'::jsonb END) k
      WHERE e.event_type = 'web_vital' AND e.created_at > now() - interval '14 days'
        AND e.metadata->>'host' = 'guardiens.fr' AND e.metadata->>'device' = 'mobile' AND coalesce(e.metadata->>'path', '') NOT LIKE '/admin%'
        AND k.key IN ('TTFB', 'LCP', 'INP') AND jsonb_typeof(k.value->'value') = 'number'
    ), p AS (
      SELECT path, count(*) FILTER (WHERE cur) AS n, percentile_cont(0.75) WITHIN GROUP (ORDER BY val) FILTER (WHERE cur) AS now_ms,
        count(*) FILTER (WHERE NOT cur) AS n0, percentile_cont(0.75) WITHIN GROUP (ORDER BY val) FILTER (WHERE NOT cur) AS before_ms
      FROM v WHERE m = 'TTFB' GROUP BY path HAVING count(*) FILTER (WHERE cur) >= 8 ORDER BY 2 DESC, 1 LIMIT 6
    )
    SELECT jsonb_build_object(
      'days', (SELECT coalesce(jsonb_agg(jsonb_build_object('day', d, 'n', n, 'ms', round(ms)) ORDER BY d), '[]'::jsonb)
               FROM (SELECT d, count(*) n, percentile_cont(0.75) WITHIN GROUP (ORDER BY val) ms FROM v WHERE m = 'TTFB' GROUP BY d HAVING count(*) >= 15) x),
      'metrics', (SELECT coalesce(jsonb_object_agg(m, jsonb_build_object('n', n, 'now', round(a), 'before', round(b))), '{}'::jsonb)
               FROM (SELECT m, count(*) FILTER (WHERE cur) n, percentile_cont(0.75) WITHIN GROUP (ORDER BY val) FILTER (WHERE cur) a,
                       percentile_cont(0.75) WITHIN GROUP (ORDER BY val) FILTER (WHERE NOT cur) b FROM v GROUP BY m) x),
      'pages', (SELECT coalesce(jsonb_agg(jsonb_build_object('path', path, 'n', n, 'now', round(now_ms), 'before', CASE WHEN n0 >= 8 THEN round(before_ms) END) ORDER BY n DESC, path), '[]'::jsonb) FROM p))
  );
END $fn$;
REVOKE ALL ON FUNCTION public.admin_speed_overview() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_speed_overview() TO authenticated;

-- Messagerie : une conversation compte pour qui l'a ouverte. Celles de l'équipe sont à part.
CREATE OR REPLACE FUNCTION public.message_openings(p_since timestamptz)
RETURNS TABLE(conversation_id uuid, opened_by uuid, opened_at timestamptz, answered_at timestamptz, kind text, team boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $fn$
  -- out5_messagerie
  SELECT f.conversation_id, f.sender_id, f.created_at,
    (SELECT min(r.created_at) FROM public.messages r WHERE r.conversation_id = f.conversation_id AND NOT r.is_system AND r.sender_id <> f.sender_id),
    CASE c.context_type::text WHEN 'sit_application' THEN 'candidature' WHEN 'sitter_inquiry' THEN 'contact'
      WHEN 'mission_help' THEN 'entraide' WHEN 'helper_inquiry' THEN 'entraide' WHEN 'small_mission' THEN 'entraide' ELSE 'autre' END,
    EXISTS (SELECT 1 FROM public.user_roles u WHERE u.user_id = f.sender_id AND u.role::text = 'admin')
  FROM (SELECT DISTINCT ON (m.conversation_id) m.conversation_id, m.sender_id, m.created_at FROM public.messages m
        WHERE NOT m.is_system AND m.sender_id IS NOT NULL ORDER BY m.conversation_id, m.created_at) f
  JOIN public.conversations c ON c.id = f.conversation_id
  WHERE f.created_at > p_since
$fn$;
REVOKE ALL ON FUNCTION public.message_openings(timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_openings(timestamptz) TO service_role;

CREATE OR REPLACE FUNCTION public.admin_messaging_overview()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $fn$
-- out5_messagerie
BEGIN
  IF NOT coalesce(public.has_role(auth.uid(), 'admin'::public.app_role), false) THEN RAISE EXCEPTION 'ADMIN_ONLY' USING ERRCODE = '42501'; END IF;
  RETURN (
    WITH o AS MATERIALIZED (SELECT x.*, x.opened_at > now() - interval '30 days' AS cur FROM public.message_openings(now() - interval '60 days') x),
    m AS (SELECT * FROM o WHERE NOT team),
    w AS (SELECT m.*, c.sit_id, c.owner_id, c.sitter_id FROM m JOIN public.conversations c ON c.id = m.conversation_id
          WHERE m.cur AND m.answered_at IS NULL AND m.opened_at < now() - interval '3 days')
    SELECT jsonb_build_object(
      'started', (SELECT count(*) FROM m WHERE cur), 'answered', (SELECT count(answered_at) FROM m WHERE cur),
      'started_before', (SELECT count(*) FROM m WHERE NOT cur), 'answered_before', (SELECT count(answered_at) FROM m WHERE NOT cur),
      'median_hours', (SELECT round((percentile_cont(0.5) WITHIN GROUP (ORDER BY extract(epoch FROM answered_at - opened_at) / 3600))::numeric) FROM m WHERE cur AND answered_at IS NOT NULL),
      'team', (SELECT jsonb_build_object('started', count(*), 'answered', count(answered_at)) FROM o WHERE cur AND team),
      'kinds', (SELECT coalesce(jsonb_object_agg(kind, jsonb_build_object('started', n, 'answered', a)), '{}'::jsonb) FROM (SELECT kind, count(*) n, count(answered_at) a FROM m WHERE cur GROUP BY kind) k),
      'candidates', (SELECT coalesce(jsonb_agg(jsonb_build_object('sit_id', sit_id, 'title', title, 'owner_id', user_id, 'owner', owner, 'n', n, 'since', since) ORDER BY since), '[]'::jsonb)
        FROM (SELECT w.sit_id, s.title, s.user_id, p.first_name AS owner, count(*) n, min(w.opened_at) since
              FROM w JOIN public.sits s ON s.id = w.sit_id JOIN public.applications a ON a.sit_id = w.sit_id AND a.sitter_id = w.opened_by LEFT JOIN public.profiles p ON p.id = s.user_id
              WHERE w.kind = 'candidature' AND s.status::text = 'published' AND a.status::text IN ('pending', 'viewed') GROUP BY 1, 2, 3, 4) x),
      'contacts', (SELECT coalesce(jsonb_agg(jsonb_build_object('from_id', w.opened_by, 'from', a.first_name, 'to_id', b.id, 'to', b.first_name, 'since', w.opened_at) ORDER BY w.opened_at), '[]'::jsonb)
        FROM w LEFT JOIN public.profiles a ON a.id = w.opened_by LEFT JOIN public.profiles b ON b.id = CASE WHEN w.opened_by = w.owner_id THEN w.sitter_id ELSE w.owner_id END
        WHERE w.kind = 'contact'))
  );
END $fn$;
REVOKE ALL ON FUNCTION public.admin_messaging_overview() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_messaging_overview() TO authenticated;

-- Affinité : les affichages des 30 derniers jours, comptés en base (la page relisait plus de 10 000 lignes).
CREATE OR REPLACE FUNCTION public.admin_affinity_overview()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $fn$
-- out5_affinite
BEGIN
  IF NOT coalesce(public.has_role(auth.uid(), 'admin'::public.app_role), false) THEN RAISE EXCEPTION 'ADMIN_ONLY' USING ERRCODE = '42501'; END IF;
  RETURN (
    WITH e AS MATERIALIZED (
      SELECT metadata->>'displayed' = 'false' AS hidden, coalesce(metadata->>'hidden_reason', 'unknown') AS reason,
        CASE WHEN jsonb_typeof(metadata->'score') = 'number' THEN round((metadata->>'score')::numeric)::int END AS score
      FROM public.analytics_events
      WHERE event_type = 'affinity_badge_seen' AND created_at > now() - interval '30 days' AND coalesce(metadata->>'context', '') NOT LIKE '%\_missing'
    )
    SELECT jsonb_build_object(
      'shown', (SELECT count(*) FROM e WHERE hidden IS NOT TRUE),
      'reasons', (SELECT coalesce(jsonb_object_agg(reason, n), '{}'::jsonb) FROM (SELECT reason, count(*) n FROM e WHERE hidden GROUP BY reason) r),
      -- Scores que le seuil décide : ceux qui s'affichent, et ceux qu'il masque.
      'scores', (SELECT coalesce(jsonb_object_agg(score, n), '{}'::jsonb) FROM (SELECT score, count(*) n FROM e WHERE score < 60 AND (hidden IS NOT TRUE OR reason = 'below_threshold') GROUP BY score) s),
      'min_criteria', (SELECT value_int FROM public.feature_flags WHERE key = 'affinity_min_common_criteria'),
      'min_score', (SELECT value_int FROM public.feature_flags WHERE key = 'affinity_min_score_percent'))
  );
END $fn$;
REVOKE ALL ON FUNCTION public.admin_affinity_overview() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_affinity_overview() TO authenticated;

-- Journal : chaque geste avec le nom de ce qu'il touche. L'email d'un compte effacé ne sort pas.
CREATE OR REPLACE FUNCTION public.admin_journal(p_search text DEFAULT NULL, p_limit integer DEFAULT 100)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $fn$
-- out5_journal
DECLARE v_words text[] := regexp_split_to_array(btrim(lower(coalesce(p_search, ''))), '\s+');
BEGIN
  IF NOT coalesce(public.has_role(auth.uid(), 'admin'::public.app_role), false) THEN RAISE EXCEPTION 'ADMIN_ONLY' USING ERRCODE = '42501'; END IF;
  RETURN (
    WITH r AS (
      SELECT l.id, l.created_at, l.action, l.target_type, l.target_id, l.note, a.first_name AS admin,
        coalesce(l.metadata->>'title', l.metadata->>'slug', t.first_name, s.title, l.metadata->>'key') AS name,
        l.metadata->'old_value' AS old_value, l.metadata->'new_value' AS new_value
      FROM public.admin_action_logs l
      LEFT JOIN public.profiles a ON a.id = l.admin_id
      LEFT JOIN public.profiles t ON l.target_type = 'profile' AND t.id::text = l.target_id::text
      LEFT JOIN public.sits s ON l.target_type = 'sit' AND s.id::text = l.target_id::text
    ), f AS (
      SELECT * FROM r WHERE coalesce(p_search, '') = '' OR NOT EXISTS (
        SELECT 1 FROM unnest(v_words) w WHERE position(w IN lower(concat_ws(' ', r.name, r.note, r.admin, r.action))) = 0)
    )
    SELECT jsonb_build_object(
      'last_90_days', (SELECT count(*) FROM r WHERE created_at > now() - interval '90 days'),
      'total', (SELECT count(*) FROM f),
      'rows', (SELECT coalesce(jsonb_agg(to_jsonb(x) ORDER BY x.created_at DESC), '[]'::jsonb) FROM (SELECT * FROM f ORDER BY created_at DESC LIMIT least(greatest(p_limit, 1), 1000)) x))
  );
END $fn$;
REVOKE ALL ON FUNCTION public.admin_journal(text, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_journal(text, integer) TO authenticated;

-- La ligne « Messagerie » de la page Outils dit le même chiffre que la page.
DO $do$
DECLARE d text := pg_get_functiondef('public.admin_tools_summary()'::regprocedure); i int; j int;
BEGIN
  IF position('message_openings' IN d) > 0 THEN RETURN; END IF;
  i := position('''talks'', (' IN d); j := position('GROUP BY conversation_id) c)' IN d);
  IF i = 0 OR j < i THEN RAISE EXCEPTION 'admin_tools_summary : repère talks introuvable'; END IF;
  EXECUTE left(d, i - 1) || '''talks'', (SELECT jsonb_build_object(''started'', count(*), ''answered'', count(o.answered_at)) FROM public.message_openings(now() - interval ''30 days'') o WHERE NOT o.team)'
    || substr(d, j + length('GROUP BY conversation_id) c)'));
END $do$;

-- 3. Le voyant « Rendu SEO » comptait des rendus que personne ne lit : il devient la vitesse réelle, sur deux jours.
DO $do$
DECLARE d text := pg_get_functiondef('public.admin_site_health()'::regprocedure); i int; j int; fin text := '''link'', ''/admin/prerender'');';
BEGIN
  IF position('out5_vitesse' IN d) > 0 THEN RETURN; END IF;
  i := position('  -- Rendu SEO :' IN d); j := position(fin IN d);
  IF i = 0 OR j < i THEN RAISE EXCEPTION 'admin_site_health : repère Rendu SEO introuvable'; END IF;
  EXECUTE left(d, i - 1) || $new$  -- out5_vitesse : attente du serveur au téléphone (75e centile, 2 jours). Moins de 40 mesures : rien à dire.
  SELECT count(*)::int, round(percentile_cont(0.75) WITHIN GROUP (ORDER BY (a.metadata->'metrics'->'TTFB'->>'value')::numeric))::int INTO v_renders, v_allowance
    FROM public.analytics_events a
   WHERE a.event_type = 'web_vital' AND a.created_at > now() - interval '2 days'
     AND a.metadata->>'host' = 'guardiens.fr' AND a.metadata->>'device' = 'mobile' AND coalesce(a.metadata->>'path', '') NOT LIKE '/admin%'
     AND jsonb_typeof(a.metadata->'metrics'->'TTFB'->'value') = 'number';
  v_seo := jsonb_build_object(
    'key', 'speed', 'label', 'Vitesse',
    'state', CASE WHEN v_renders >= 40 AND v_allowance > 1000 THEN 'alert' ELSE 'ok' END,
    'detail', CASE WHEN v_renders < 40 THEN 'Trop peu de visites au téléphone depuis 2 jours pour mesurer'
      WHEN v_allowance > 1000 THEN format('Le site se fait attendre : %s s de réponse du serveur au téléphone depuis 2 jours, 0,8 s conseillé', replace(round(v_allowance / 1000.0, 1)::text, '.', ','))
      ELSE format('%s s de réponse du serveur au téléphone', replace(round(v_allowance / 1000.0, 1)::text, '.', ',')) END,
    'link', '/admin/diagnostics');$new$ || substr(d, j + length(fin));
END $do$;

-- out5_sans_instantanes : robots et visiteurs reçoivent le rendu du serveur depuis le 20/12/2026. Plus rien ne remplit ni ne vide la file.
CREATE OR REPLACE FUNCTION public.enqueue_seo_url(p_path text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $fn$
BEGIN
  -- out5_sans_instantanes : gardée pour les déclencheurs qui l'appellent, sans effet.
  RETURN;
END $fn$;
REVOKE ALL ON FUNCTION public.enqueue_seo_url(text) FROM PUBLIC, anon, authenticated;
DELETE FROM public.seo_url_outbox;
UPDATE public.admin_signals SET resolved_at = now() WHERE signal_type = 'prerender_monthly_budget_reached' AND resolved_at IS NULL;
DO $do$
BEGIN
  IF to_regclass('cron.job') IS NOT NULL THEN
    PERFORM cron.alter_job(job_id := j.jobid, active := false) FROM cron.job j
    WHERE j.jobname IN ('consume-seo-dirty-hourly', 'detect-deploy-and-mark-dirty-10min') AND j.active;
  END IF;
END $do$;
