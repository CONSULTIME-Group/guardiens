-- Lot IMP1 (30/12/2026, « Go » de Jérémie sur la maquette « Impact de mes envois ») : ce que les membres font après un email.
-- Rejouable. Repères : imp1_envois, imp1_mois, imp1_semaines, imp1_objectif.

-- 1. Ce qu'on attend d'un envoi à tous, choisi en le préparant. Vide pour les envois d'avant.
ALTER TABLE public.mass_emails ADD COLUMN IF NOT EXISTS goal text
  CONSTRAINT mass_emails_goal_known CHECK (goal IN ('apply', 'publish', 'reply', 'help', 'visit', 'survey', 'inform'));
COMMENT ON COLUMN public.mass_emails.goal IS 'imp1_objectif : ce que l''équipe attend de cet envoi, lu par la page Impact de mes envois';

-- 2. Tous les emails partis, sur une seule forme. Un envoi écrit à la main n'est tenu que par mass_email_sends : sa clé est « mass: » et son identifiant.
CREATE OR REPLACE FUNCTION public.email_impact_sends(p_from timestamptz, p_to timestamptz)
RETURNS TABLE(name text, member uuid, sent_at timestamptz, delivered boolean, opened boolean, clicked_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $$
-- imp1_envois
  SELECT e.name, p.id, e.sent_at, e.delivered, e.opened, e.clicked_at FROM (
    SELECT l.template_name AS name, l.recipient_email AS email, l.created_at AS sent_at, l.delivered_at IS NOT NULL AS delivered, l.first_opened_at IS NOT NULL AS opened, l.first_clicked_at AS clicked_at
    FROM public.email_send_log l WHERE l.status = 'sent' AND l.created_at >= p_from AND l.created_at < p_to
    UNION ALL
    SELECT 'mass:' || m.id, x.recipient_email, x.sent_at, x.delivered_at IS NOT NULL, x.first_opened_at IS NOT NULL, x.first_clicked_at
    FROM public.mass_emails m JOIN public.mass_email_sends x ON x.mass_email_id = m.id
    WHERE m.filters->>'template_name' IS NULL AND m.segment <> 'listing_proximity' AND x.resend_id IS NOT NULL
      AND x.sent_at >= p_from AND x.sent_at < p_to
  ) e LEFT JOIN public.profiles p ON lower(p.email) = lower(e.email);
$$;

-- 3. Une période : envois, ouvertures, clics, puis ce que les membres ont fait dans les sept jours après un clic.
-- Candidatures et annonces datent de la période et reviennent au dernier email cliqué. Les autres gestes comptent les membres.
CREATE OR REPLACE FUNCTION public.email_impact_period(p_from timestamptz, p_to timestamptz)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $$
-- imp1_mois
  WITH adm AS (SELECT user_id FROM public.user_roles WHERE role = 'admin'::public.app_role),
  s AS MATERIALIZED (SELECT * FROM public.email_impact_sends(p_from - interval '90 days', p_to)),
  acts AS (
    SELECT 'apply' AS kind, a.id, a.sitter_id AS member, a.created_at AS at FROM public.applications a WHERE a.created_at >= p_from AND a.created_at < p_to
    UNION ALL
    SELECT 'publish', t.id, t.user_id, t.published_at FROM public.sits t WHERE t.published_at >= p_from AND t.published_at < p_to
  ),
  linked AS (
    SELECT DISTINCT ON (a.kind, a.id) a.kind, a.id, a.member, c.name
    FROM acts a LEFT JOIN s c ON c.member = a.member AND c.clicked_at > a.at - interval '7 days' AND c.clicked_at <= a.at
    WHERE a.member NOT IN (SELECT user_id FROM adm)
    ORDER BY a.kind, a.id, c.clicked_at DESC NULLS LAST
  ),
  won AS (
    SELECT name, count(*) FILTER (WHERE kind = 'apply') AS apply, count(DISTINCT member) FILTER (WHERE kind = 'apply') AS apply_people,
      count(*) FILTER (WHERE kind = 'publish') AS publish, count(DISTINCT member) FILTER (WHERE kind = 'publish') AS publish_people
    FROM linked WHERE name IS NOT NULL GROUP BY 1
  ),
  sent AS (
    SELECT name, count(*) AS sent, count(*) FILTER (WHERE delivered) AS delivered, count(*) FILTER (WHERE opened) AS opened, count(clicked_at) AS clicked
    FROM s WHERE sent_at >= p_from GROUP BY 1
  ),
  c AS (SELECT name, member, clicked_at AS at FROM s WHERE sent_at >= p_from AND clicked_at IS NOT NULL AND member IS NOT NULL AND member NOT IN (SELECT user_id FROM adm)),
  did AS (
    SELECT c.name, count(DISTINCT c.member) AS visit,
      count(DISTINCT c.member) FILTER (WHERE EXISTS (SELECT 1 FROM public.messages m WHERE m.sender_id = c.member AND NOT coalesce(m.is_system, false) AND m.created_at >= c.at AND m.created_at < c.at + interval '7 days')) AS reply,
      count(DISTINCT c.member) FILTER (WHERE EXISTS (SELECT 1 FROM public.small_missions m WHERE m.user_id = c.member AND m.created_at >= c.at AND m.created_at < c.at + interval '7 days')
        OR EXISTS (SELECT 1 FROM public.small_mission_responses r WHERE r.responder_id = c.member AND r.created_at >= c.at AND r.created_at < c.at + interval '7 days')) AS help,
      count(DISTINCT c.member) FILTER (WHERE EXISTS (SELECT 1 FROM public.member_survey_runs r WHERE r.user_id = c.member AND r.started_at >= c.at AND r.started_at < c.at + interval '7 days')) AS survey
    FROM c GROUP BY 1
  )
  SELECT jsonb_build_object(
    'sent', coalesce((SELECT sum(sent) FROM sent), 0), 'delivered', coalesce((SELECT sum(delivered) FROM sent), 0),
    'opened', coalesce((SELECT sum(opened) FROM sent), 0), 'clicked', coalesce((SELECT sum(clicked) FROM sent), 0),
    'applications', (SELECT count(*) FROM linked WHERE kind = 'apply'), 'applications_after', (SELECT count(*) FROM linked WHERE kind = 'apply' AND name IS NOT NULL),
    'sits', (SELECT count(*) FROM linked WHERE kind = 'publish'), 'sits_after', (SELECT count(*) FROM linked WHERE kind = 'publish' AND name IS NOT NULL),
    'emails', coalesce((SELECT jsonb_agg(jsonb_build_object(
        'name', name, 'sent', coalesce(e.sent, 0), 'delivered', coalesce(e.delivered, 0), 'opened', coalesce(e.opened, 0), 'clicked', coalesce(e.clicked, 0),
        'apply', coalesce(w.apply, 0), 'apply_people', coalesce(w.apply_people, 0), 'publish', coalesce(w.publish, 0), 'publish_people', coalesce(w.publish_people, 0),
        'reply', coalesce(d.reply, 0), 'help', coalesce(d.help, 0), 'visit', coalesce(d.visit, 0), 'survey', coalesce(d.survey, 0)) ORDER BY coalesce(e.sent, 0) DESC, name)
      FROM sent e FULL JOIN won w USING (name) LEFT JOIN did d USING (name)), '[]'::jsonb));
$$;

-- 4. La page : un mois et celui d'avant, à l'heure de Paris, avec les envois groupés et leur objectif.
CREATE OR REPLACE FUNCTION public.admin_email_impact(p_month date)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $$
-- imp1_mois
DECLARE m timestamp := date_trunc('month', p_month::timestamp);
BEGIN
  IF NOT coalesce(public.has_role(auth.uid(), 'admin'::public.app_role), false) THEN RAISE EXCEPTION 'ADMIN_ONLY' USING ERRCODE = '42501'; END IF;
  RETURN jsonb_build_object(
    'month', to_char(m, 'YYYY-MM-DD'),
    'first_month', (SELECT to_char(date_trunc('month', min(created_at) AT TIME ZONE 'Europe/Paris'), 'YYYY-MM-DD') FROM public.email_send_log),
    'current', public.email_impact_period(m AT TIME ZONE 'Europe/Paris', (m + interval '1 month') AT TIME ZONE 'Europe/Paris'),
    'previous', public.email_impact_period((m - interval '1 month') AT TIME ZONE 'Europe/Paris', m AT TIME ZONE 'Europe/Paris') - 'emails',
    'groups', (SELECT coalesce(jsonb_agg(jsonb_build_object('name', g.name, 'subject', g.subject, 'segment', g.segment, 'goal', g.goal)), '[]'::jsonb) FROM (
      SELECT DISTINCT ON (x.name) x.name, x.subject, x.segment, x.goal FROM (
        SELECT coalesce(filters->>'template_name', 'mass:' || id) AS name, subject, segment, goal, created_at
        FROM public.mass_emails WHERE segment <> 'listing_proximity' AND status <> 'cancelled') x
      ORDER BY x.name, x.goal IS NULL, x.created_at DESC) g));
END $$;

-- 5. Un email, semaine par semaine : les semaines entières qui touchent le mois.
CREATE OR REPLACE FUNCTION public.admin_email_impact_weeks(p_name text, p_month date)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $$
-- imp1_semaines
DECLARE m timestamp := date_trunc('month', p_month::timestamp);
BEGIN
  IF NOT coalesce(public.has_role(auth.uid(), 'admin'::public.app_role), false) THEN RAISE EXCEPTION 'ADMIN_ONLY' USING ERRCODE = '42501'; END IF;
  RETURN (SELECT coalesce(jsonb_agg(jsonb_build_object('week', to_char(w, 'YYYY-MM-DD'), 'email',
      (SELECT e FROM jsonb_array_elements(public.email_impact_period(w AT TIME ZONE 'Europe/Paris', (w + interval '7 days') AT TIME ZONE 'Europe/Paris')->'emails') e WHERE e->>'name' = p_name)) ORDER BY w DESC), '[]'::jsonb)
    FROM generate_series(date_trunc('week', m), least(m + interval '1 month' - interval '1 day', now() AT TIME ZONE 'Europe/Paris'), interval '7 days') w);
END $$;

-- 6. Dire après coup ce qu'on attendait d'un envoi à tous.
CREATE OR REPLACE FUNCTION public.admin_set_email_goal(p_name text, p_goal text)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $$
-- imp1_objectif
DECLARE n integer;
BEGIN
  IF NOT coalesce(public.has_role(auth.uid(), 'admin'::public.app_role), false) THEN RAISE EXCEPTION 'ADMIN_ONLY' USING ERRCODE = '42501'; END IF;
  UPDATE public.mass_emails SET goal = p_goal
  WHERE segment <> 'listing_proximity' AND coalesce(filters->>'template_name', 'mass:' || id) = p_name;
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n;
END $$;

REVOKE ALL ON FUNCTION public.email_impact_sends(timestamptz, timestamptz), public.email_impact_period(timestamptz, timestamptz),
  public.admin_email_impact(date), public.admin_email_impact_weeks(text, date), public.admin_set_email_goal(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.email_impact_sends(timestamptz, timestamptz), public.email_impact_period(timestamptz, timestamptz) TO service_role;
GRANT EXECUTE ON FUNCTION public.admin_email_impact(date), public.admin_email_impact_weeks(text, date), public.admin_set_email_goal(text, text) TO authenticated, service_role;
