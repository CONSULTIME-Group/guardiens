-- lovable-cron-fallback-reviewed: cadence de 10 minutes demandée par le fichier TRF-7 pour ranger les visites, 144 passages par jour.
-- Lot TRF-7 (22/12/2026, audit claude/lots/audit-trafic-admin-22-decembre-2026.md, « ok go ca me va » de Jérémie).
-- Rejouable. Repères : trf7_visites, trf7_tableau.
--  1. admin_channel_leads prenait 7,2 s en moyenne pour une limite de 8 s : la source et le canal de chaque
--     visite étaient recalculés à chaque lecture. site_visits garde une ligne par visite, rangée une fois,
--     toutes les 10 minutes. Aucun identifiant de membre n'y est écrit.
--  2. admin_traffic_board : inscrits comparés à la période d'avant, parcours en personnes, arrivées Google et IA.
--  3. traffic_source_pauses : une source payante arrêtée exprès ne se signale plus, jusqu'à sa prochaine visite.

CREATE TABLE IF NOT EXISTS public.site_visits (
  visit_id text PRIMARY KEY,
  started_at timestamptz NOT NULL,
  channel text NOT NULL,
  campaign text,
  landing_path text NOT NULL DEFAULT '',
  referrer text,
  member boolean NOT NULL DEFAULT false
);
CREATE INDEX IF NOT EXISTS site_visits_started_idx ON public.site_visits (started_at, channel);
ALTER TABLE public.site_visits ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.site_visits FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.site_visits TO service_role;

CREATE TABLE IF NOT EXISTS public.traffic_source_pauses (
  channel text PRIMARY KEY CHECK (channel ~ '^[a-z_]{1,40}$'),
  paused_at timestamptz NOT NULL DEFAULT now(),
  admin_id uuid
);
ALTER TABLE public.traffic_source_pauses ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.traffic_source_pauses FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.traffic_source_pauses TO service_role;

-- Range les visites nouvelles : première page vue de chaque visite, hors équipe.
CREATE OR REPLACE FUNCTION public.record_site_visits(p_since timestamptz DEFAULT NULL)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $fn$
-- trf7_visites
DECLARE
  v_since timestamptz := coalesce(p_since,
    (SELECT max(v.started_at) - interval '2 hours' FROM public.site_visits v),
    '2026-11-12 00:00:00+01'::timestamptz);
  v_n integer;
BEGIN
  WITH admins AS MATERIALIZED (
    SELECT ur.user_id FROM public.user_roles ur WHERE ur.role = 'admin'::public.app_role
  ),
  first_views AS MATERIALIZED (
    SELECT DISTINCT ON (e.metadata ->> 'visit_id')
           e.metadata ->> 'visit_id' AS visit_id, e.created_at, e.source,
           jsonb_strip_nulls(jsonb_build_object('search', e.metadata ->> 'search', 'referrer', e.metadata ->> 'referrer', 'ap', e.metadata ->> 'ap')) AS meta,
           (e.user_id IS NOT NULL) AS member
      FROM public.analytics_events e
     WHERE e.event_type = 'page_view' AND e.created_at >= v_since
       AND e.metadata ? 'visit_id' AND coalesce(e.metadata ->> 'visit_id', '') <> ''
       AND (e.user_id IS NULL OR e.user_id NOT IN (SELECT a.user_id FROM admins a))
     ORDER BY e.metadata ->> 'visit_id', e.created_at
  ),
  fresh AS MATERIALIZED (
    SELECT f.*, public.trf2_page_view_source(f.meta) AS src FROM first_views f
     WHERE NOT EXISTS (SELECT 1 FROM public.site_visits v WHERE v.visit_id = f.visit_id)
  ),
  ranged AS (SELECT f.*, public.derive_signup_channel(f.src) AS ch FROM fresh f)
  INSERT INTO public.site_visits (visit_id, started_at, channel, campaign, landing_path, referrer, member)
  SELECT r.visit_id, r.created_at,
         -- Lot TRF-3 : l'accès direct d'un membre déjà connecté est un retour.
         CASE WHEN r.member AND r.ch = 'direct' THEN 'retour_membre' ELSE r.ch END,
         r.src ->> 'uc',
         regexp_replace(regexp_replace(coalesce(r.source, ''), '[?#].*$', ''), '(.)/$', '\1'),
         coalesce(r.src ->> 'rd', r.src ->> 'us'), r.member
    FROM ranged r
  ON CONFLICT (visit_id) DO NOTHING;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  RETURN v_n;
END
$fn$;
REVOKE ALL ON FUNCTION public.record_site_visits(timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_site_visits(timestamptz) TO service_role;

SELECT public.record_site_visits('2026-11-12 00:00:00+01'::timestamptz);

DO $do$ BEGIN PERFORM cron.unschedule(j.jobid) FROM cron.job j WHERE j.jobname = 'record-site-visits'; END $do$;
SELECT cron.schedule('record-site-visits', '4-59/10 * * * *',
  $cmd$SELECT public.run_logged_cron('record-site-visits', 'SELECT public.record_site_visits();', 1440);$cmd$);

-- Même réponse qu'avant, visites lues dans site_visits.
CREATE OR REPLACE FUNCTION public.admin_channel_leads(p_from date, p_to date)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_from timestamptz := (p_from::timestamp AT TIME ZONE 'Europe/Paris');
  v_to timestamptz := ((p_to + 1)::timestamp AT TIME ZONE 'Europe/Paris');
  v_rows jsonb;
  v_sits bigint;
BEGIN
  -- Repère : trf2_leads, trf3_retour_membre, trf7_visites.
  IF coalesce(auth.role(), '') <> 'service_role'
     AND (auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin'::public.app_role)) THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;

  WITH visits AS (
    SELECT sv.channel, sv.campaign FROM public.site_visits sv
     WHERE sv.started_at >= v_from AND sv.started_at < v_to
  ),
  cohort AS (
    SELECT pr.id, coalesce(s.channel, 'inconnu') AS channel, s.utm_campaign AS campaign
    FROM public.profiles pr
    LEFT JOIN public.profile_signup_sources s ON s.user_id = pr.id
     WHERE pr.created_at >= v_from AND pr.created_at < v_to
      AND (pr.account_status IS NULL OR pr.account_status::text <> 'deleted')
      AND NOT public.has_role(pr.id, 'admin'::public.app_role)
  ),
  acts AS (
    SELECT c.id, c.channel, c.campaign,
      EXISTS (SELECT 1 FROM public.sits st WHERE st.user_id = c.id AND st.published_at IS NOT NULL) AS published,
      EXISTS (SELECT 1 FROM public.applications a WHERE a.sitter_id = c.id) AS applied,
      (EXISTS (SELECT 1 FROM public.small_missions m WHERE m.user_id = c.id AND m.status <> 'cancelled')
        OR EXISTS (SELECT 1 FROM public.small_mission_responses r WHERE r.responder_id = c.id)) AS helped,
      (EXISTS (SELECT 1 FROM public.outings o WHERE o.organizer_id = c.id AND o.status <> 'cancelled')
        OR EXISTS (SELECT 1 FROM public.outing_attendees t WHERE t.user_id = c.id)) AS outing
    FROM cohort c
  ),
  v_by AS (
    SELECT channel, campaign, grouping(campaign) AS total_row, count(*) AS visits
    FROM visits GROUP BY GROUPING SETS ((channel), (channel, campaign))
  ),
  s_by AS (
    SELECT channel, campaign, grouping(campaign) AS total_row,
      count(*) AS signups,
      count(*) FILTER (WHERE published) AS published_members,
      count(*) FILTER (WHERE applied) AS applicants,
      count(*) FILTER (WHERE helped) AS helpers,
      count(*) FILTER (WHERE outing) AS outing_members
    FROM acts GROUP BY GROUPING SETS ((channel), (channel, campaign))
  ),
  merged AS (
    SELECT coalesce(v.channel, s.channel) AS channel,
           coalesce(v.campaign, s.campaign) AS campaign,
            (coalesce(v.total_row, s.total_row) = 0) AS is_campaign,
           coalesce(v.visits, 0) AS visits,
           coalesce(s.signups, 0) AS signups,
           coalesce(s.published_members, 0) AS published_members,
           coalesce(s.applicants, 0) AS applicants,
           coalesce(s.helpers, 0) AS helpers,
           coalesce(s.outing_members, 0) AS outing_members
    FROM v_by v
    FULL JOIN s_by s
      ON s.channel = v.channel
      AND s.total_row = v.total_row
     AND s.campaign IS NOT DISTINCT FROM v.campaign
  )
  -- Lignes de canal (is_campaign faux) puis lignes de campagne ; une campagne
  -- vide (is_campaign vrai, campaign nul) = arrivées sans campagne.
  SELECT coalesce(jsonb_agg(to_jsonb(m) ORDER BY m.is_campaign, m.signups DESC, m.visits DESC, m.channel, m.campaign NULLS LAST), '[]'::jsonb)
  INTO v_rows
  FROM merged m;

  SELECT count(*) INTO v_sits
   FROM public.sits st
  WHERE st.published_at >= v_from AND st.published_at < v_to;

  RETURN jsonb_build_object('sits_published', v_sits, 'rows', v_rows);
END;
$function$;
REVOKE ALL ON FUNCTION public.admin_channel_leads(date, date) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_channel_leads(date, date) TO authenticated, service_role;

-- Le tableau : p_days jours glissants comparés aux p_days d'avant ; nul = depuis le début du suivi.
CREATE OR REPLACE FUNCTION public.admin_traffic_board(p_days integer DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $fn$
-- trf7_tableau
DECLARE
  v_start constant timestamptz := '2026-11-12 00:00:00+01';
  v_days integer := CASE WHEN p_days IS NULL THEN NULL ELSE least(greatest(p_days, 1), 365) END;
  v_from timestamptz := coalesce(now() - make_interval(days => v_days), v_start);
  v_prev timestamptz := CASE WHEN v_days IS NULL THEN NULL ELSE now() - make_interval(days => 2 * v_days) END;
  v_monday date := date_trunc('week', now() AT TIME ZONE 'Europe/Paris')::date;
  v_out jsonb;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'ADMIN_ONLY' USING ERRCODE = '42501';
  END IF;

  WITH admins AS MATERIALIZED (SELECT ur.user_id FROM public.user_roles ur WHERE ur.role = 'admin'::public.app_role),
  members AS MATERIALIZED (
    SELECT pr.id, pr.created_at, (pr.role::text IN ('owner', 'both')) AS owner,
           coalesce(s.channel, 'inconnu') AS channel,
           regexp_replace(regexp_replace(coalesce(s.landing_path, ''), '[?#].*$', ''), '(.)/$', '\1') AS path
      FROM public.profiles pr LEFT JOIN public.profile_signup_sources s ON s.user_id = pr.id
     WHERE pr.created_at >= least(v_from, v_prev, v_start, ((v_monday - 35)::timestamp AT TIME ZONE 'Europe/Paris'))
       AND (pr.account_status IS NULL OR pr.account_status::text <> 'deleted')
       AND pr.id NOT IN (SELECT a.user_id FROM admins a)
  ),
  facts AS MATERIALIZED (
    SELECT m.*,
      EXISTS (SELECT 1 FROM auth.users u WHERE u.id = m.id AND u.email_confirmed_at IS NOT NULL) AS confirmed,
      EXISTS (SELECT 1 FROM public.sits st WHERE st.user_id = m.id) AS started,
      EXISTS (SELECT 1 FROM public.sits st WHERE st.user_id = m.id AND st.published_at IS NOT NULL) AS published,
      (EXISTS (SELECT 1 FROM public.applications a WHERE a.sitter_id = m.id)
        OR EXISTS (SELECT 1 FROM public.small_missions x WHERE x.user_id = m.id AND x.status <> 'cancelled')
        OR EXISTS (SELECT 1 FROM public.small_mission_responses r WHERE r.responder_id = m.id)
        OR EXISTS (SELECT 1 FROM public.outings o WHERE o.organizer_id = m.id AND o.status <> 'cancelled')
        OR EXISTS (SELECT 1 FROM public.outing_attendees t WHERE t.user_id = m.id)) AS joined
      FROM members m
  ),
  v AS (
    SELECT sv.channel, count(*) FILTER (WHERE sv.started_at >= v_from) AS visits,
           count(*) FILTER (WHERE sv.started_at >= v_prev AND sv.started_at < v_from) AS prev_visits,
            max(sv.started_at) AS last_visit
      FROM public.site_visits sv GROUP BY 1
  ),
  c AS (
    SELECT f.channel, count(*) FILTER (WHERE f.created_at >= v_from) AS signups,
           count(*) FILTER (WHERE f.created_at >= v_prev AND f.created_at < v_from) AS prev_signups,
           count(*) FILTER (WHERE f.created_at >= v_start) AS tracked_signups,
           count(*) FILTER (WHERE f.created_at >= v_start AND f.owner) AS owners,
           count(*) FILTER (WHERE f.created_at >= v_start AND f.owner AND f.published) AS published
      FROM facts f GROUP BY 1
  ),
  ch AS (
    SELECT coalesce(v.channel, c.channel) AS channel, coalesce(v.visits, 0) AS visits, coalesce(v.prev_visits, 0) AS prev_visits, v.last_visit,
           coalesce(c.signups, 0) AS signups, coalesce(c.prev_signups, 0) AS prev_signups, coalesce(c.tracked_signups, 0) AS tracked_signups,
           coalesce(c.owners, 0) AS owners, coalesce(c.published, 0) AS published, p.paused_at
      FROM v FULL JOIN c ON c.channel = v.channel
      LEFT JOIN public.traffic_source_pauses p ON p.channel = coalesce(v.channel, c.channel)
  ),
  left_sits AS (
    SELECT e.user_id, min(e.created_at) AS first_left FROM public.analytics_events e
      WHERE e.event_type = 'sits_create_abandoned' AND e.created_at >= v_from AND e.user_id IS NOT NULL
       AND e.user_id NOT IN (SELECT a.user_id FROM admins a) GROUP BY 1
  )
  SELECT jsonb_build_object(
    'days', v_days, 'read_at', now(),
    -- La source s'enregistre depuis le 12/11 : avant, une comparaison par source serait fausse.
    'compare_sources', coalesce(v_prev >= v_start, false),
    'signups', (SELECT count(*) FROM facts f WHERE f.created_at >= v_from),
    'prev_signups', CASE WHEN v_prev IS NOT NULL THEN (SELECT count(*) FROM facts f WHERE f.created_at >= v_prev AND f.created_at < v_from) END,
    'channels', (SELECT coalesce(jsonb_agg(to_jsonb(ch) ORDER BY ch.signups DESC, ch.prev_signups DESC, ch.visits DESC, ch.channel), '[]'::jsonb) FROM ch),
    'weeks', (SELECT jsonb_agg(jsonb_build_object('monday', w.d, 'signups', (
        SELECT count(*) FROM facts f WHERE f.created_at >= (w.d::timestamp AT TIME ZONE 'Europe/Paris') AND f.created_at < ((w.d + 7)::timestamp AT TIME ZONE 'Europe/Paris'))) ORDER BY w.d)
      FROM (SELECT v_monday - 7 * g AS d FROM generate_series(1, 5) g) w),
    'people', (SELECT jsonb_build_object(
        'created', count(*), 'confirmed', count(*) FILTER (WHERE f.confirmed), 'acted', count(*) FILTER (WHERE f.published OR f.joined),
        'owners', count(*) FILTER (WHERE f.owner), 'started', count(*) FILTER (WHERE f.owner AND f.started), 'published', count(*) FILTER (WHERE f.owner AND f.published))
      FROM facts f WHERE f.created_at >= v_from),
    'left_sits', (SELECT count(*) FROM left_sits l WHERE NOT EXISTS (
        SELECT 1 FROM public.sits st WHERE st.user_id = l.user_id AND st.published_at >= l.first_left)),
    'arrivals', (SELECT jsonb_object_agg(k.channel, jsonb_build_object(
        'visits', (SELECT count(*) FROM public.site_visits sv WHERE sv.channel = k.channel AND sv.started_at >= v_from),
        'signups', (SELECT count(*) FROM facts f WHERE f.channel = k.channel AND f.created_at >= v_from),
        'from', (SELECT coalesce(jsonb_agg(jsonb_build_object('name', t.referrer, 'visits', t.n) ORDER BY t.n DESC, t.referrer), '[]'::jsonb) FROM (
            SELECT sv.referrer, count(*) n FROM public.site_visits sv WHERE sv.channel = k.channel AND sv.started_at >= v_from AND sv.referrer IS NOT NULL GROUP BY 1 ORDER BY 2 DESC, 1 LIMIT 5) t),
        'pages', (SELECT coalesce(jsonb_agg(jsonb_build_object('path', t.landing_path, 'visits', t.n,
            'signups', (SELECT count(*) FROM facts f WHERE f.channel = k.channel AND f.created_at >= v_from AND f.path = t.landing_path)) ORDER BY t.n DESC, t.landing_path), '[]'::jsonb) FROM (
            SELECT sv.landing_path, count(*) n FROM public.site_visits sv WHERE sv.channel = k.channel AND sv.started_at >= v_from GROUP BY 1 ORDER BY 2 DESC, 1 LIMIT 6) t)))
      FROM (VALUES ('ia'), ('recherche_naturelle')) k(channel)))
  INTO v_out;
  RETURN v_out;
END
$fn$;
REVOKE ALL ON FUNCTION public.admin_traffic_board(integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_traffic_board(integer) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.admin_pause_traffic_source(p_channel text, p_paused boolean DEFAULT true)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $fn$
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'ADMIN_ONLY' USING ERRCODE = '42501';
  END IF;
  IF p_paused THEN
    INSERT INTO public.traffic_source_pauses (channel, paused_at, admin_id) VALUES (p_channel, now(), auth.uid())
    ON CONFLICT (channel) DO UPDATE SET paused_at = now(), admin_id = auth.uid();
  ELSE
    DELETE FROM public.traffic_source_pauses WHERE channel = p_channel;
  END IF;
END
$fn$;
REVOKE ALL ON FUNCTION public.admin_pause_traffic_source(text, boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_pause_traffic_source(text, boolean) TO authenticated, service_role;
