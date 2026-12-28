-- Lot OUT2 (23/12/2026, audit claude/lots/audit-controles-membres-admin-23-decembre-2026.md, « ok go » de Jérémie sur les maquettes).
-- Rejouable. Repères : out2_controles, out2_signalements, out2_sortie, out2_remplacer, out2_refuser.

-- 1. Qui a décidé d'une pièce d'identité : l'outil automatique ou une personne de l'équipe. Les lignes plus anciennes restent sans mention.
ALTER TABLE public.identity_verification_logs ADD COLUMN IF NOT EXISTS channel text;
ALTER TABLE public.identity_verification_logs ADD COLUMN IF NOT EXISTS decided_by uuid;

-- 2. Une sortie signalée se masque ou se rétablit depuis un signalement. Les inscrits d'une sortie à venir sont prévenus.
CREATE OR REPLACE FUNCTION public.moderate_outing(p_outing uuid, p_hidden boolean)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $fn$
-- out2_sortie
DECLARE
  v_outing public.outings%ROWTYPE;
  v_att record;
  v_told integer := 0;
BEGIN
  SELECT * INTO v_outing FROM public.outings WHERE id = p_outing FOR UPDATE;
  IF NOT FOUND OR p_hidden IS NULL THEN RAISE EXCEPTION 'OUTING_NOT_FOUND'; END IF;
  PERFORM set_config('guardiens.outing_rpc', '1', true);
  UPDATE public.outings SET hidden_at = CASE WHEN p_hidden THEN coalesce(hidden_at, now()) END WHERE id = p_outing;
  PERFORM set_config('guardiens.outing_rpc', '0', true);
  IF p_hidden AND v_outing.status = 'open' AND v_outing.starts_at > now() THEN
    FOR v_att IN SELECT a.user_id FROM public.outing_attendees a WHERE a.outing_id = p_outing AND a.status = 'going' LOOP
      INSERT INTO public.notifications (user_id, type, title, body, link)
      VALUES (v_att.user_id, 'outing_cancelled', 'Sortie annulée', '« ' || v_outing.title || ' » est annulée.', '/sorties');
      PERFORM public.outing_email_enqueue('cancelled', p_outing, v_att.user_id);
      v_told := v_told + 1;
    END LOOP;
  END IF;
  RETURN jsonb_build_object('ok', true, 'told', v_told);
END $fn$;
REVOKE ALL ON FUNCTION public.moderate_outing(uuid, boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.moderate_outing(uuid, boolean) TO service_role;

-- 3. Les signalements ouverts, avec le contenu visé et la personne concernée.
CREATE OR REPLACE FUNCTION public.admin_open_reports()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $fn$
-- out2_signalements
BEGIN
  IF NOT coalesce(public.has_role(auth.uid(), 'admin'::public.app_role), false) THEN RAISE EXCEPTION 'ADMIN_ONLY' USING ERRCODE = '42501'; END IF;
  RETURN (SELECT coalesce(jsonb_agg(jsonb_build_object(
      'id', r.id, 'type', r.kind, 'target_id', r.target_id, 'reason', r.reason, 'details', r.details, 'status', r.status,
      'note', r.admin_notes, 'created_at', r.created_at, 'reporter_id', r.reporter_id, 'reporter', nullif(btrim(rp.first_name), ''),
      'exists', t.owner_id IS NOT NULL, 'title', t.title, 'content', left(t.content, 1200), 'city', t.city, 'day', t.day, 'people', t.people,
      'hidden', coalesce(t.hidden, false), 'conversation_id', t.conversation_id,
      'owner_id', t.owner_id, 'owner', nullif(btrim(op.first_name), ''),
      'owner_status', op.account_status) ORDER BY r.created_at, r.id), '[]'::jsonb)
    FROM (SELECT x.*, CASE x.target_type WHEN 'user' THEN 'profile' WHEN 'listing' THEN 'sit' ELSE x.target_type END AS kind
          FROM public.reports x WHERE x.status IN ('new', 'in_progress')) r
    LEFT JOIN LATERAL (
      SELECT o.organizer_id AS owner_id, o.title, o.description AS content, o.city, o.starts_at AS day,
             (SELECT count(*)::int FROM public.outing_attendees a WHERE a.outing_id = o.id AND a.status = 'going') AS people,
             o.hidden_at IS NOT NULL AS hidden, NULL::uuid AS conversation_id
        FROM public.outings o WHERE r.kind = 'outing' AND o.id = r.target_id
      UNION ALL
      SELECT s.user_id, s.title, concat_ws(E'\n\n', nullif(btrim(s.specific_expectations), ''), nullif(btrim(s.owner_message), ''), nullif(btrim(s.daily_routine), '')),
             s.city, s.start_date::timestamptz, NULL, s.moderation_hidden_at IS NOT NULL, NULL
        FROM public.sits s WHERE r.kind = 'sit' AND s.id = r.target_id
      UNION ALL
      SELECT m.user_id, m.title, m.description, m.city, m.date_needed::timestamptz, NULL, m.moderation_hidden_at IS NOT NULL, NULL
        FROM public.small_missions m WHERE r.kind = 'small_mission' AND m.id = r.target_id
      UNION ALL
      SELECT q.asker_id, NULL, q.body, NULL, q.created_at, NULL, q.hidden_at IS NOT NULL, NULL
        FROM public.mission_questions q WHERE r.kind = 'mission_question' AND q.id = r.target_id
      UNION ALL
      SELECT v.reviewer_id, NULL, coalesce(v.comment, v.cancellation_reason), NULL, v.created_at, NULL, NOT coalesce(v.published, false), NULL
        FROM public.reviews v WHERE r.kind = 'review' AND v.id = r.target_id
      UNION ALL
      SELECT g.sender_id, NULL, g.content, NULL, g.created_at, NULL, g.moderation_hidden_at IS NOT NULL, g.conversation_id
        FROM public.messages g WHERE r.kind = 'message' AND g.id = r.target_id
      UNION ALL
      SELECT p.id, p.first_name, p.bio, p.city, NULL, NULL, p.account_status <> 'active', NULL
        FROM public.profiles p WHERE r.kind = 'profile' AND p.id = r.target_id
    ) t ON true
    LEFT JOIN public.profiles rp ON rp.id = r.reporter_id
    LEFT JOIN public.profiles op ON op.id = t.owner_id);
END $fn$;
REVOKE ALL ON FUNCTION public.admin_open_reports() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_open_reports() TO authenticated, service_role;

-- 4. La page « Contrôles des membres » : ce qui attend, puis ce qui est réglé.
CREATE OR REPLACE FUNCTION public.admin_member_checks()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $fn$
-- out2_controles
BEGIN
  IF NOT coalesce(public.has_role(auth.uid(), 'admin'::public.app_role), false) THEN RAISE EXCEPTION 'ADMIN_ONLY' USING ERRCODE = '42501'; END IF;
  RETURN jsonb_build_object(
    'waiting', (SELECT coalesce(jsonb_object_agg(q->>'key', (q->>'count')::int), '{}'::jsonb)
                FROM jsonb_array_elements(public.admin_human_queues()) q
                WHERE q->>'key' IN ('reports', 'verifications', 'reviewsModeration', 'reviewDisputes', 'experiences', 'skills', 'deletionRequests')),
    'skills', (SELECT coalesce(jsonb_agg(jsonb_build_object('label', s.label, 'members', s.members, 'count', s.n) ORDER BY s.n DESC, s.label), '[]'::jsonb)
               FROM (SELECT c.label, count(DISTINCT c.user_id)::int AS n,
                            array_agg(DISTINCT p.first_name) FILTER (WHERE nullif(btrim(p.first_name), '') IS NOT NULL) AS members
                     FROM (SELECT user_id, unnest(competences) AS label FROM public.sitter_profiles
                           UNION SELECT user_id, unnest(competences) FROM public.owner_profiles) c
                     LEFT JOIN public.profiles p ON p.id = c.user_id
                     WHERE c.label <> '' AND NOT EXISTS (SELECT 1 FROM public.competences_validees v WHERE v.label = c.label)
                     GROUP BY c.label) s),
    'library', (SELECT coalesce(jsonb_agg(label ORDER BY label), '[]'::jsonb) FROM public.competences_validees),
    'library_unused', (SELECT count(*) FROM public.competences_validees WHERE usage_count = 0),
    'verified', (SELECT count(*) FROM public.profiles WHERE identity_verification_status::text = 'verified'),
    'verified_last', (SELECT max(created_at) FROM public.identity_verification_logs WHERE result = 'verified'),
    'refused', (SELECT coalesce(jsonb_agg(coalesce(nullif(btrim(first_name), ''), 'Membre') ORDER BY first_name), '[]'::jsonb)
                FROM public.profiles WHERE identity_verification_status::text = 'rejected' AND account_status = 'active'),
    'reports_done', (SELECT count(*) FROM public.reports WHERE status NOT IN ('new', 'in_progress')),
    'reports_last', (SELECT max(resolved_at) FROM public.reports WHERE status NOT IN ('new', 'in_progress')),
    'reviews', (SELECT count(*) FROM public.reviews WHERE published),
    'reviews_low', (SELECT count(*) FROM public.reviews WHERE published AND overall_rating < 5),
    'disputes_done', (SELECT count(*) FROM public.review_disputes WHERE status <> 'pending'),
    'experiences', (SELECT count(*) FROM public.external_experiences WHERE verification_status::text = 'verified'),
    'experience_members', (SELECT count(DISTINCT user_id) FROM public.external_experiences WHERE verification_status::text = 'verified'),
    'deletions', (SELECT count(*) FROM public.account_deletion_requests WHERE status = 'completed'),
    'deletions_self', (SELECT count(*) FROM public.account_deletion_requests WHERE status = 'completed' AND source = 'self'),
    'deletions_30', (SELECT count(*) FROM public.account_deletion_requests WHERE status = 'completed' AND processed_at > now() - interval '30 days'),
    'deletions_prev', (SELECT count(*) FROM public.account_deletion_requests WHERE status = 'completed' AND processed_at <= now() - interval '30 days' AND processed_at > now() - interval '60 days')
  );
END $fn$;
REVOKE ALL ON FUNCTION public.admin_member_checks() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_member_checks() TO authenticated, service_role;

-- 5. Une compétence proposée : la remplacer par une compétence de la liste, ou la retirer. La personne est prévenue dans les deux cas.
CREATE OR REPLACE FUNCTION public.admin_replace_competence_label(p_from text, p_to text)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $fn$
-- out2_remplacer
DECLARE v_ids uuid[];
BEGIN
  IF NOT coalesce(public.has_role(auth.uid(), 'admin'::public.app_role), false) THEN RAISE EXCEPTION 'ADMIN_ONLY' USING ERRCODE = '42501'; END IF;
  IF EXISTS (SELECT 1 FROM public.competences_validees WHERE label = p_from) THEN RAISE EXCEPTION 'SKILL_ALREADY_LISTED'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.competences_validees WHERE label = p_to) THEN RAISE EXCEPTION 'SKILL_UNKNOWN'; END IF;
  SELECT array_agg(DISTINCT user_id) INTO v_ids FROM (
    SELECT user_id FROM public.sitter_profiles WHERE competences @> ARRAY[p_from]
    UNION SELECT user_id FROM public.owner_profiles WHERE competences @> ARRAY[p_from]) x;
  UPDATE public.sitter_profiles SET competences = CASE WHEN competences @> ARRAY[p_to] THEN array_remove(competences, p_from) ELSE array_replace(competences, p_from, p_to) END
   WHERE competences @> ARRAY[p_from];
  UPDATE public.owner_profiles SET competences = CASE WHEN competences @> ARRAY[p_to] THEN array_remove(competences, p_from) ELSE array_replace(competences, p_from, p_to) END
   WHERE competences @> ARRAY[p_from];
  INSERT INTO public.notifications (user_id, type, title, body, link)
  SELECT u, 'competence_replaced', 'Une compétence de votre profil a été précisée',
         '« ' || p_from || ' » s''affiche maintenant « ' || p_to || ' », pour que les membres vous trouvent plus facilement.', '/profile'
  FROM unnest(v_ids) u;
  INSERT INTO public.admin_action_logs (admin_id, action, target_type, target_id, metadata)
  VALUES (auth.uid(), 'replace_competence_label', 'competence', NULL, jsonb_build_object('label', p_from, 'replaced_by', p_to, 'affected_profiles', coalesce(cardinality(v_ids), 0)));
  RETURN coalesce(cardinality(v_ids), 0);
END $fn$;
REVOKE ALL ON FUNCTION public.admin_replace_competence_label(text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_replace_competence_label(text, text) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.admin_reject_competence_label(p_label text)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
-- out2_refuser
DECLARE v_ids uuid[];
BEGIN
  IF NOT coalesce(public.has_role(auth.uid(), 'admin'::public.app_role), false) THEN RAISE EXCEPTION 'forbidden: admin role required'; END IF;
  SELECT array_agg(DISTINCT user_id) INTO v_ids FROM (
    SELECT user_id FROM public.sitter_profiles WHERE competences @> ARRAY[p_label]
    UNION SELECT user_id FROM public.owner_profiles WHERE competences @> ARRAY[p_label]) x;
  UPDATE public.sitter_profiles SET competences = array_remove(competences, p_label) WHERE competences @> ARRAY[p_label];
  UPDATE public.owner_profiles SET competences = array_remove(competences, p_label) WHERE competences @> ARRAY[p_label];
  INSERT INTO public.notifications (user_id, type, title, body, link)
  SELECT u, 'competence_removed', 'Une compétence retirée de votre profil',
         '« ' || p_label || ' » a été retirée après relecture par l''équipe. Vos autres compétences restent en place, et vous pouvez en ajouter depuis votre profil.', '/profile'
  FROM unnest(v_ids) u;
  RETURN coalesce(cardinality(v_ids), 0);
END $fn$;
REVOKE ALL ON FUNCTION public.admin_reject_competence_label(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_reject_competence_label(text) TO authenticated, service_role;

-- 6. Compte signalé pour arnaque le 03/09/2026 : suspendu pour agir, il restait affiché sur le site (accord de Jérémie du 23/12/2026).
--    Retour en arrière : « Réactiver » depuis la fiche du membre.
DO $do$
BEGIN
  PERFORM set_config('app.allow_internal_profile_update', 'on', true);
  UPDATE public.profiles p SET account_status = 'suspended', suspension_reason = coalesce(p.suspension_reason, 'Signalement du 03/09/2026 : arnaque au don de chatons')
   WHERE p.account_status = 'active' AND p.suspended_at IS NOT NULL AND p.suspended_until IS NULL
     AND p.id = (SELECT r.target_id FROM public.reports r WHERE r.id = 'a4f3558b-2c31-4910-8256-0e76a5806e6b');
  PERFORM set_config('app.allow_internal_profile_update', 'off', true);
END $do$;
