-- Lot OUT1 (23/12/2026, audit claude/lots/audit-outils-admin-23-decembre-2026.md, « ok go » de Jérémie sur les maquettes).
-- Rejouable. Repères : out1_competences_proposees, out1_resume.
-- 1. admin_human_queues : les compétences écrites par les membres et absentes du référentiel comptent dans la file « skills »
--    (même définition que admin_a10_pending_competences). Le reste de la fonction reste tel quel.
-- 2. admin_tools_summary : l'état de chaque outil, lu en une fois par la page /admin/outils.
DO $do$
DECLARE
  v_def text := pg_get_functiondef('public.admin_human_queues()'::regprocedure);
  v_anchor text := $a$'key', 'skills', 'count', count(*),$a$;
BEGIN
  IF position('out1_competences_proposees' IN v_def) > 0 THEN RETURN; END IF;
  IF position(v_anchor IN v_def) = 0 THEN RAISE EXCEPTION 'OUT1 : ancre skills introuvable dans admin_human_queues'; END IF;
  EXECUTE replace(v_def, v_anchor, $b$'key', 'skills', 'count', count(*) + (
        /* out1_competences_proposees */
        SELECT count(DISTINCT p.c) FROM (
          SELECT unnest(competences) AS c FROM sitter_profiles WHERE competences IS NOT NULL
          UNION ALL
          SELECT unnest(competences) FROM owner_profiles WHERE competences IS NOT NULL
        ) p
        WHERE p.c <> '' AND NOT EXISTS (SELECT 1 FROM competences_validees v WHERE v.label = p.c)),$b$);
END $do$;

CREATE OR REPLACE FUNCTION public.admin_tools_summary()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $fn$
-- out1_resume
BEGIN
  IF NOT coalesce(public.has_role(auth.uid(), 'admin'::public.app_role), false) THEN RAISE EXCEPTION 'ADMIN_ONLY' USING ERRCODE = '42501'; END IF;
  RETURN jsonb_build_object(
    'waiting', (SELECT coalesce(jsonb_object_agg(q->>'key', (q->>'count')::int), '{}'::jsonb)
                FROM jsonb_array_elements(public.admin_human_queues()) q
                WHERE q->>'key' IN ('reports', 'verifications', 'reviewsModeration', 'reviewDisputes', 'experiences', 'skills', 'deletionRequests', 'guideRequests')),
    'reports_done', (SELECT count(*) FROM public.reports WHERE status NOT IN ('new', 'in_progress')),
    'verified', (SELECT count(*) FROM public.profiles WHERE identity_verification_status::text = 'verified'),
    'reviews', (SELECT count(*) FROM public.reviews WHERE published),
    'experiences', (SELECT count(*) FROM public.external_experiences WHERE verification_status::text = 'verified'),
    'skills', (SELECT count(*) FROM public.competences_validees),
    'deletions_done', (SELECT count(*) FROM public.account_deletion_requests WHERE status = 'completed'),
    'paused_campaigns', (SELECT count(*) FROM public.mass_emails WHERE status = 'paused'),
    'paused_since', (SELECT min(created_at) FROM public.mass_emails WHERE status = 'paused'),
    'journeys', (SELECT count(*) FROM public.user_journeys WHERE status = 'active'),
    'blocked_emails', (SELECT count(*) FROM public.suppressed_emails),
    'emails', (SELECT jsonb_build_object('sent', count(*) FILTER (WHERE ok), 'failed', count(*) FILTER (WHERE ko AND NOT ok))
               FROM (SELECT bool_or(status = 'sent') AS ok, bool_or(status IN ('failed', 'dlq', 'bounced')) AS ko
                     FROM public.email_send_log WHERE created_at > now() - interval '7 days'
                     GROUP BY coalesce(message_id, id::text)) m),
    'guides', (SELECT count(*) FROM public.city_guides WHERE published),
    'articles', (SELECT count(*) FROM public.articles WHERE published),
    'cities', (SELECT count(*) FROM public.seo_city_pages WHERE published),
    'departments', (SELECT count(*) FROM public.seo_department_pages WHERE published),
    'breeds', (SELECT count(*) FROM public.breed_profiles),
    'associations', (SELECT count(*) FROM public.animal_associations WHERE status = 'published'),
    'faq', (SELECT count(*) FROM public.faq_entries WHERE published),
    'talks', (SELECT jsonb_build_object('started', count(*), 'answered', count(*) FILTER (WHERE n >= 2))
              FROM (SELECT count(DISTINCT sender_id) AS n FROM public.messages
                    WHERE NOT is_system AND created_at > now() - interval '30 days' GROUP BY conversation_id) c)
  );
END $fn$;
REVOKE ALL ON FUNCTION public.admin_tools_summary() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_tools_summary() TO authenticated, service_role;
