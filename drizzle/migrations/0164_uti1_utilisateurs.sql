-- lovable-cron-fallback-reviewed: detection d'une panne des emails d'inscription, etat lu sur le temps ecoule sans envoi ni confirmation, aucun evenement ne signale une absence ; cadence de 5 minutes demandee par le proprietaire (lot UTI1)
-- UTI1 (22/12/2026, audit claude/lots/audit-utilisateurs-admin-22-decembre-2026.md, maquettes
-- https://claude.ai/artifact/MuV5BCfnnsJqymGRKRgUvD) : uti1_utilisateurs.
-- Constat du 22/12 : aucun email d'inscription n'est parti pendant deux jours et rien ne l'a dit ;
-- la page Utilisateurs montre 2 104 comptes « Actif » sans dire qui aider ni comment.
--  * detect_signup_email_outage : signal critique signup_email_down et email a l'equipe ;
--  * admin_member_facts (interne), admin_member_board, admin_member_facts_for, admin_member_journey ;
--  * admin_member_cities : villes d'une recherche, accents et tirets indifferents.
-- Aucune table, aucune donnee existante modifiee. Rejouable. S'applique avant la publication du site.

-- 1. Inscription par email dont le message de confirmation ne part pas.
CREATE OR REPLACE FUNCTION public.detect_signup_email_outage(p_now timestamptz DEFAULT now())
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $fn$
-- uti1_alerte_inscription
DECLARE
  v_entity constant uuid := '00000000-0000-0000-0000-0000000005a1';
  v_last record;
  v_waiting integer;
  v_silent boolean;
  v_unread boolean;
  v_last_sent timestamptz;
  v_summary text;
  v_meta jsonb;
  v_id uuid;
BEGIN
  -- La derniere inscription par email, vieille d'au moins 10 minutes, dit l'etat du circuit.
  SELECT u.created_at, u.email_confirmed_at,
         EXISTS (SELECT 1 FROM public.email_send_log l
                  WHERE l.recipient_email = lower(u.email) AND l.template_name = 'signup' AND l.status = 'sent'
                    AND l.created_at >= u.created_at - interval '1 minute') AS sent
    INTO v_last
    FROM auth.users u
   WHERE u.raw_app_meta_data->>'provider' = 'email' AND u.deleted_at IS NULL
     AND u.email NOT LIKE 'deleted+%'
     AND u.created_at <= p_now - interval '10 minutes' AND u.created_at > p_now - interval '7 days'
   ORDER BY u.created_at DESC LIMIT 1;

  v_silent := v_last.created_at IS NOT NULL AND v_last.email_confirmed_at IS NULL AND NOT v_last.sent;

  -- Les emails partent, mais les trois dernieres inscriptions d'il y a plus de 3 heures restent sans confirmation.
  SELECT count(*) = 3 AND bool_and(t.email_confirmed_at IS NULL) INTO v_unread
    FROM (SELECT u.email_confirmed_at FROM auth.users u
           WHERE u.raw_app_meta_data->>'provider' = 'email' AND u.deleted_at IS NULL
             AND u.email NOT LIKE 'deleted+%'
             AND u.created_at <= p_now - interval '3 hours' AND u.created_at > p_now - interval '7 days'
           ORDER BY u.created_at DESC LIMIT 3) t;
  -- Une inscription confirmee depuis prouve que le circuit marche.
  v_unread := COALESCE(v_unread, false) AND v_last.email_confirmed_at IS NULL;

  IF NOT v_silent AND NOT v_unread THEN
    UPDATE public.admin_signals SET resolved_at = p_now, action_taken = 'auto_resolved_signup_email_back'
     WHERE signal_type = 'signup_email_down' AND resolved_at IS NULL;
    RETURN CASE WHEN FOUND THEN 'resolved' ELSE 'ok' END;
  END IF;

  SELECT count(*) INTO v_waiting FROM auth.users u
   WHERE u.raw_app_meta_data->>'provider' = 'email' AND u.deleted_at IS NULL
     AND u.email NOT LIKE 'deleted+%'
     AND u.email_confirmed_at IS NULL
     AND u.created_at <= p_now - interval '10 minutes' AND u.created_at > p_now - interval '7 days'
     AND (NOT v_silent OR NOT EXISTS (SELECT 1 FROM public.email_send_log l
            WHERE l.recipient_email = lower(u.email) AND l.template_name = 'signup' AND l.status = 'sent'
              AND l.created_at >= u.created_at - interval '1 minute'));
  SELECT max(l.created_at) INTO v_last_sent FROM public.email_send_log l WHERE l.template_name = 'signup' AND l.status = 'sent';

  v_summary := CASE WHEN v_waiting > 1 THEN v_waiting || ' personnes attendent leur confirmation' ELSE '1 personne attend sa confirmation' END
    || CASE WHEN v_last_sent IS NULL THEN '' ELSE '. Dernier envoi au journal : le '
         || to_char(v_last_sent AT TIME ZONE 'Europe/Paris', 'DD/MM "à" HH24 "h" MI') END || '.';
  v_meta := jsonb_build_object('title', v_summary, 'summary', v_summary, 'waiting', v_waiting,
    'last_sent_at', v_last_sent, 'cause', CASE WHEN v_silent THEN 'no_send' ELSE 'no_confirmation' END);

  UPDATE public.admin_signals SET metadata = v_meta
   WHERE signal_type = 'signup_email_down' AND entity_id = v_entity AND resolved_at IS NULL;
  IF FOUND THEN RETURN 'open'; END IF;

  INSERT INTO public.admin_signals (signal_type, severity, entity_type, entity_id, metadata, detected_at)
  VALUES ('signup_email_down', 'critical', 'system', v_entity, v_meta, p_now)
  RETURNING id INTO v_id;

  -- Toujours envoye a l'equipe, sans reglage : la boite du point du matin.
  INSERT INTO public.email_deferred_queue
    (template_name, recipient_email, template_data, idempotency_key, defer_reason, scheduled_for)
  VALUES ('admin-team-alert', 'contact@guardiens.fr',
    jsonb_build_object('subject', 'Guardiens admin : les emails d''inscription sont à l''arrêt',
      'title', 'Vérifier les emails d''inscription',
      'action', v_summary || ' Ces personnes ont besoin de cet email pour entrer sur Guardiens.',
      'link', 'https://guardiens.fr/admin/users'),
    'admin-alert-signup-email-down-' || v_id::text, 'admin_alert', now());
  RETURN 'raised';
END
$fn$;
REVOKE ALL ON FUNCTION public.detect_signup_email_outage(timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.detect_signup_email_outage(timestamptz) TO service_role;

DO $do$
BEGIN
  IF to_regnamespace('cron') IS NOT NULL THEN
    PERFORM cron.unschedule(jobid) FROM cron.job WHERE jobname = 'detect-signup-email-outage';
    PERFORM cron.schedule('detect-signup-email-outage', '2-59/5 * * * *',
      $c$SELECT public.run_logged_cron('detect-signup-email-outage', 'SELECT public.detect_signup_email_outage();', 60);$c$);
  END IF;
END
$do$;

-- 2. Ce que l'on sait d'un membre, pour la liste, « A aider » et la fiche. Interne.
CREATE OR REPLACE FUNCTION public.admin_member_facts(p_ids uuid[])
RETURNS TABLE(id uuid, facts jsonb)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $fn$
  -- uti1_faits_membre
  SELECT p.id, jsonb_build_object(
    'id', p.id, 'first_name', NULLIF(btrim(p.first_name), ''), 'last_name', NULLIF(btrim(p.last_name), ''),
    'role', p.role, 'city', NULLIF(btrim(p.city), ''), 'postal_code', NULLIF(btrim(p.postal_code), ''),
    'avatar_url', p.avatar_url, 'email', u.email, 'account_status', COALESCE(p.account_status, 'active'),
    'created_at', p.created_at, 'last_seen_at', p.last_seen_at, 'completion', COALESCE(p.profile_completion, 0),
    'email_confirmed', u.email_confirmed_at IS NOT NULL, 'email_confirmed_at', u.email_confirmed_at,
    'sits', COALESCE((SELECT jsonb_object_agg(s.status, s.n) FROM (SELECT status, count(*) n FROM public.sits WHERE user_id = p.id GROUP BY status) s), '{}'::jsonb),
    'current_sit', (SELECT jsonb_build_object('id', s.id, 'status', s.status, 'start_date', s.start_date, 'end_date', s.end_date,
          'applications', (SELECT count(*) FROM public.applications a WHERE a.sit_id = s.id AND a.status::text NOT IN ('rejected', 'cancelled')))
        FROM public.sits s WHERE s.user_id = p.id AND s.status::text IN ('published', 'confirmed', 'in_progress', 'draft')
       ORDER BY (s.status::text = 'draft'), s.start_date NULLS LAST LIMIT 1),
    'applications', (SELECT count(*) FROM public.applications a WHERE a.sitter_id = p.id),
    'done_sits', COALESCE(p.completed_sits_count, 0),
    'missions', (SELECT count(*) FROM public.small_missions m WHERE m.user_id = p.id),
    'mission_responses', (SELECT count(*) FROM public.small_mission_responses r WHERE r.responder_id = p.id),
    'pets', COALESCE((SELECT jsonb_object_agg(x.species, x.n) FROM (SELECT t.species, count(*) n FROM public.pets t JOIN public.properties r ON r.id = t.property_id WHERE r.user_id = p.id GROUP BY t.species) x), '{}'::jsonb),
    'publish_visits', ev.visits, 'publish_last_at', ev.last_at,
    'last_auto', (SELECT jsonb_build_object('template', l.template_name, 'at', l.created_at, 'opened', l.first_opened_at IS NOT NULL)
        FROM public.email_send_log l
       WHERE l.recipient_email = lower(u.email) AND l.status = 'sent'
         AND l.template_name = ANY (ARRAY['onboarding-j1', 'owner-no-sit-j3', 'owner-no-sit-j10', 'owner-no-sit-j21', 'relance-profil-incomplet',
             'relance-cp-manquant', 'nudge-missing-photo', 'sitter-encourage-candidature', 'dormant-sitter-nudge', 'reactivation-d30', 'reactivation-d60', 'sit-draft-reminder'])
       ORDER BY l.created_at DESC LIMIT 1),
    'signup_sent_at', (SELECT max(l.created_at) FROM public.email_send_log l WHERE l.recipient_email = lower(u.email) AND l.template_name = 'signup' AND l.status = 'sent'),
    'email_refused', (SELECT bool_or(l.bounced_at IS NOT NULL OR l.status IN ('bounced', 'failed', 'dlq')) AND NOT bool_or(l.status = 'sent' AND l.bounced_at IS NULL)
        FROM public.email_send_log l WHERE l.recipient_email = lower(u.email) AND l.template_name = 'signup'),
    'gesture', g.gesture,
    'replied_conversation', (SELECT ml.conversation_id FROM public.admin_message_logs ml
        JOIN LATERAL (SELECT m.sender_id, m.created_at FROM public.messages m WHERE m.conversation_id = ml.conversation_id AND NOT COALESCE(m.is_system, false) ORDER BY m.created_at DESC LIMIT 1) lm ON true
       WHERE ml.recipient_id = p.id AND ml.status = 'success' AND ml.sent_at > now() - interval '30 days'
         AND lm.sender_id = p.id AND lm.created_at > ml.sent_at ORDER BY ml.sent_at DESC LIMIT 1),
    'twin', tw.twin)
  FROM public.profiles p
  JOIN auth.users u ON u.id = p.id
  LEFT JOIN LATERAL (
    SELECT count(DISTINCT COALESCE(e.metadata->>'visit_id', e.created_at::date::text))::int AS visits, max(e.created_at) AS last_at
      FROM public.analytics_events e
     WHERE e.user_id = p.id AND e.event_type IN ('publish_chooser_viewed', 'sits_create_step_started', 'sits_express_seen')
  ) ev ON true
  LEFT JOIN LATERAL (
    SELECT to_jsonb(x) AS gesture FROM (
      SELECT 'message_sent' AS kind, ml.sent_at AS at FROM public.admin_message_logs ml WHERE ml.recipient_id = p.id AND ml.status = 'success'
      UNION ALL
      SELECT 'email_sent', l.created_at FROM public.email_send_log l WHERE l.recipient_email = lower(u.email) AND l.template_name = 'admin-personal-message' AND l.status = 'sent'
      UNION ALL
      SELECT h.action, h.created_at FROM public.admin_action_logs h WHERE h.target_id::text = p.id::text AND h.action IN ('resend_signup_confirmation', 'member_set_aside')
    ) x ORDER BY x.at DESC LIMIT 1
  ) g ON true
  LEFT JOIN LATERAL (
    -- Meme debut d'adresse, email confirme : sans doute la meme personne.
    SELECT jsonb_build_object('id', b.id, 'email', b.email) AS twin
      FROM auth.users b
     WHERE u.email_confirmed_at IS NULL AND b.id <> u.id AND b.email_confirmed_at IS NOT NULL
       AND lower(split_part(b.email, '@', 1)) = lower(split_part(u.email, '@', 1))
       AND length(split_part(u.email, '@', 1)) >= 6
       AND lower(split_part(u.email, '@', 1)) NOT IN ('contact', 'bonjour', 'accueil', 'direction', 'secretariat')
     ORDER BY b.created_at DESC LIMIT 1
  ) tw ON true
  WHERE p.id = ANY (p_ids);
$fn$;
REVOKE ALL ON FUNCTION public.admin_member_facts(uuid[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_member_facts(uuid[]) TO service_role;

-- 3. « A aider » et les comptes des onglets.
CREATE OR REPLACE FUNCTION public.admin_member_board()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $fn$
-- uti1_a_aider
DECLARE
  v_rows jsonb;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'ADMIN_ONLY' USING ERRCODE = '42501';
  END IF;
  WITH cand AS MATERIALIZED (
    SELECT p.id, CASE
        WHEN u.email_confirmed_at IS NULL THEN CASE WHEN p.created_at > now() - interval '14 days' THEN 'confirm' END
        WHEN p.last_seen_at IS NULL OR p.last_seen_at <= now() - interval '14 days' THEN NULL
        WHEN COALESCE(btrim(p.first_name), '') = '' OR COALESCE(btrim(p.city), '') = ''
          THEN CASE WHEN p.last_seen_at > p.created_at + interval '1 hour' THEN 'finish' END
        WHEN p.role::text IN ('owner', 'both') AND NOT EXISTS (SELECT 1 FROM public.sits s WHERE s.user_id = p.id)
             -- « Les deux » : seulement qui a montre une envie de publier (ecran ouvert, ou animaux decrits).
             AND (p.role::text = 'owner'
               OR EXISTS (SELECT 1 FROM public.analytics_events e WHERE e.user_id = p.id AND e.event_type IN ('publish_chooser_viewed', 'sits_create_step_started', 'sits_express_seen'))
               OR EXISTS (SELECT 1 FROM public.pets t JOIN public.properties r ON r.id = t.property_id WHERE r.user_id = p.id)) THEN 'publish'
      END AS grp
      FROM public.profiles p JOIN auth.users u ON u.id = p.id
     WHERE COALESCE(p.account_status, 'active') = 'active' AND NOT COALESCE(p.is_founder, false)
       AND NOT public.has_role(p.id, 'admin'::public.app_role)
       AND (p.created_at > now() - interval '14 days' OR p.last_seen_at > now() - interval '14 days')
  )
  SELECT COALESCE(jsonb_agg(f.facts || jsonb_build_object('group', c.grp) ORDER BY COALESCE((f.facts->>'last_seen_at')::timestamptz, (f.facts->>'created_at')::timestamptz) DESC), '[]'::jsonb)
    INTO v_rows
    FROM cand c JOIN public.admin_member_facts(ARRAY(SELECT x.id FROM cand x WHERE x.grp IS NOT NULL)) f ON f.id = c.id;
  RETURN jsonb_build_object(
    'rows', v_rows,
    'members', (SELECT count(*) FROM public.profiles WHERE COALESCE(account_status, 'active') <> 'deleted'),
    'new_7d', (SELECT count(*) FROM public.profiles WHERE COALESCE(account_status, 'active') <> 'deleted' AND created_at > now() - interval '7 days'),
    'active_30d', (SELECT count(*) FROM public.profiles WHERE COALESCE(account_status, 'active') <> 'deleted' AND last_seen_at > now() - interval '30 days'));
END
$fn$;
REVOKE ALL ON FUNCTION public.admin_member_board() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_member_board() TO authenticated, service_role;

-- 4. Une page de la liste.
CREATE OR REPLACE FUNCTION public.admin_member_facts_for(p_ids uuid[])
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $fn$
-- uti1_page_de_liste
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'ADMIN_ONLY' USING ERRCODE = '42501';
  END IF;
  IF COALESCE(array_length(p_ids, 1), 0) > 200 THEN
    RAISE EXCEPTION 'TOO_MANY_IDS' USING ERRCODE = '22023';
  END IF;
  RETURN (SELECT COALESCE(jsonb_agg(f.facts), '[]'::jsonb) FROM public.admin_member_facts(p_ids) f);
END
$fn$;
REVOKE ALL ON FUNCTION public.admin_member_facts_for(uuid[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_member_facts_for(uuid[]) TO authenticated, service_role;

-- 5. La fiche : les faits, et les emails recus (titre du modele, jamais le contenu).
CREATE OR REPLACE FUNCTION public.admin_member_journey(p_user_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $fn$
-- uti1_fiche
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'ADMIN_ONLY' USING ERRCODE = '42501';
  END IF;
  RETURN (SELECT f.facts || jsonb_build_object('emails', COALESCE((
      SELECT jsonb_agg(jsonb_build_object('template', l.template_name, 'at', l.created_at, 'opened', l.first_opened_at IS NOT NULL, 'clicked', l.first_clicked_at IS NOT NULL) ORDER BY l.created_at DESC)
        FROM (SELECT * FROM public.email_send_log e WHERE e.recipient_email = lower(f.facts->>'email') AND e.status = 'sent' ORDER BY e.created_at DESC LIMIT 6) l), '[]'::jsonb))
    FROM public.admin_member_facts(ARRAY[p_user_id]) f);
END
$fn$;
REVOKE ALL ON FUNCTION public.admin_member_journey(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_member_journey(uuid) TO authenticated, service_role;

-- 6. Recherche par ville : « saint etienne » trouve Saint-Étienne.
CREATE OR REPLACE FUNCTION public.admin_member_cities(p_q text)
RETURNS text[]
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $fn$
-- uti1_villes
DECLARE
  v_q text := regexp_replace(lower(public.unaccent(COALESCE(p_q, ''))), '[^a-z0-9]+', ' ', 'g');
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'ADMIN_ONLY' USING ERRCODE = '42501';
  END IF;
  v_q := btrim(v_q);
  IF length(v_q) < 2 THEN RETURN '{}'; END IF;
  RETURN ARRAY(
    SELECT p.city FROM public.profiles p
     WHERE p.city IS NOT NULL AND btrim(p.city) <> ''
       AND regexp_replace(lower(public.unaccent(p.city)), '[^a-z0-9]+', ' ', 'g') LIKE v_q || '%'
     GROUP BY p.city ORDER BY count(*) DESC, p.city LIMIT 40);
END
$fn$;
REVOKE ALL ON FUNCTION public.admin_member_cities(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_member_cities(text) TO authenticated, service_role;
