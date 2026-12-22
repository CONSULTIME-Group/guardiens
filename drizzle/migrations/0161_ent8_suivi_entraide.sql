-- ENT8 (22/12/2026, audit claude/lots/audit-entraide-admin-22-decembre-2026.md, maquettes
-- https://claude.ai/artifact/AVudsA9ThF7VAfGaNY1hKi validees par Jeremie) : ent8_suivi_entraide.
-- Constat du 22/12 : une personne retenue n'etait plus suivie (Saint-Paul, a deux jours du depart) ;
-- aucun geste de l'equipe n'etait rattache a un besoin ; la relance ecrivait a des membres qui ne se sont
-- pas declares prets a aider ; l'alerte "personne de plus a prevenir" recomptait les personnes deja
-- prevenues et se taisait depuis le 06/11.
--  * admin_mission_gestures : gestes de l'equipe sur un besoin ;
--  * mission_helpers_left(id) : personnes pretes a aider qui n'ont pas encore recu ce besoin ;
--  * admin_log_mission_gesture : inscrit le geste et ferme les signaux ouverts du besoin ;
--  * admin_missions_follow : reponses en attente, personne retenue et dernier mot, geste et retour ;
--  * detect_missions_without_audience repart de mission_helpers_left ;
--  * admin_signal_sit_start connait la date d'un besoin (retour la veille, comme les annonces).
-- Rejouable.

CREATE TABLE IF NOT EXISTS public.admin_mission_gestures (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  mission_id uuid NOT NULL REFERENCES public.small_missions(id) ON DELETE CASCADE,
  kind       text NOT NULL CHECK (kind IN ('author_written', 'helpers_notified', 'shared')),
  target_ids uuid[] NOT NULL DEFAULT '{}',
  admin_id   uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS admin_mission_gestures_mission_idx ON public.admin_mission_gestures (mission_id, created_at DESC);
ALTER TABLE public.admin_mission_gestures ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admins read admin_mission_gestures" ON public.admin_mission_gestures;
CREATE POLICY "Admins read admin_mission_gestures" ON public.admin_mission_gestures
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
REVOKE ALL ON public.admin_mission_gestures FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.admin_mission_gestures TO authenticated;
GRANT ALL ON public.admin_mission_gestures TO service_role;

-- Meme audience que les vagues (disponible pour aider, rayon choisi, reglages, blocages, 30 km au plus),
-- moins les personnes deja prevenues et celles qui ont deja repondu.
CREATE OR REPLACE FUNCTION public.mission_helpers_left(p_mission_id uuid)
 RETURNS TABLE(helper_id uuid, distance_km numeric)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT a.helper_id, a.distance_km
    FROM public.mission_wave_audience_floor(p_mission_id, 30, 100000, 0) a
    JOIN public.profiles p ON p.id = a.helper_id
   WHERE NOT EXISTS (SELECT 1 FROM public.mission_notification_queue q
                      WHERE q.mission_id = p_mission_id AND q.helper_id = a.helper_id AND q.status::text <> 'skipped')
     AND NOT EXISTS (SELECT 1 FROM public.small_mission_responses r
                      WHERE r.mission_id = p_mission_id AND r.responder_id = a.helper_id)
     AND NOT EXISTS (SELECT 1 FROM public.mass_emails m JOIN public.mass_email_sends s ON s.mass_email_id = m.id
                      WHERE m.segment = 'proximity' AND m.filters->>'mission_id' = p_mission_id::text
                        AND lower(s.recipient_email) = lower(p.email)
                        AND s.status::text NOT IN ('skipped', 'failed', 'suppressed'));
$function$;
REVOKE ALL ON FUNCTION public.mission_helpers_left(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.mission_helpers_left(uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.admin_signal_sit_start(p_entity_type text, p_entity_id uuid, p_metadata jsonb)
 RETURNS date
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_sit uuid;
  v_start date;
BEGIN
  -- ent8_date_du_besoin
  IF p_entity_type = 'small_mission' THEN
    SELECT COALESCE(m.date_needed::date, m.end_date::date) INTO v_start FROM public.small_missions m WHERE m.id = p_entity_id;
    RETURN v_start;
  END IF;
  IF p_entity_type = 'sit' THEN
    v_sit := p_entity_id;
  ELSIF p_entity_type = 'application' THEN
    SELECT a.sit_id INTO v_sit FROM public.applications a WHERE a.id = p_entity_id;
  END IF;
  IF v_sit IS NULL AND p_metadata ? 'sit_id' THEN
    BEGIN
      v_sit := (p_metadata->>'sit_id')::uuid;
    EXCEPTION WHEN OTHERS THEN
      v_sit := NULL;
    END;
  END IF;
  IF v_sit IS NULL THEN
    RETURN NULL;
  END IF;
  SELECT s.start_date::date INTO v_start FROM public.sits s WHERE s.id = v_sit;
  RETURN v_start;
EXCEPTION WHEN OTHERS THEN
  RETURN NULL;
END;
$function$;

CREATE OR REPLACE FUNCTION public.admin_log_mission_gesture(p_mission_id uuid, p_kind text, p_target_ids uuid[] DEFAULT '{}')
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  n integer;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Not authorized' USING ERRCODE = '42501';
  END IF;
  -- La campagne de proximite s'inscrit seule (mass_emails) : ici, elle ferme seulement le signal.
  IF p_kind <> 'broadcast_sent' THEN
    INSERT INTO public.admin_mission_gestures (mission_id, kind, target_ids, admin_id)
    VALUES (p_mission_id, p_kind, COALESCE(p_target_ids, '{}'), auth.uid());
  END IF;
  UPDATE public.admin_signals g
     SET resolved_at = now(), action_taken = p_kind, admin_id = auth.uid()
   WHERE g.resolved_at IS NULL
     AND g.entity_type = 'small_mission' AND g.entity_id = p_mission_id
     AND (g.signal_type = 'mission_no_audience'
          OR (g.signal_type = 'sit_like_mission' AND p_kind = 'author_written'));
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n;
END;
$function$;
REVOKE ALL ON FUNCTION public.admin_log_mission_gesture(uuid, text, uuid[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_log_mission_gesture(uuid, text, uuid[]) TO authenticated, service_role;

-- Une ligne par besoin demande, toujours : une reponse vide se lit comme une panne.
CREATE OR REPLACE FUNCTION public.admin_missions_follow(p_mission_ids uuid[])
 RETURNS TABLE(mission_id uuid, waiting_count integer, oldest_waiting_at timestamptz, newest_waiting_at timestamptz,
               waiting_names text[], discussing_count integer, to_notify_ids uuid[],
               kept_id uuid, kept_name text, kept_at timestamptz, kept_seen_at timestamptz,
               last_word text, last_word_at timestamptz, silent_since timestamptz,
               response_count integer, notified_count integer, helpers_left integer,
               gesture_kind text, gesture_at timestamptz, gesture_count integer, gesture_names text[], return_at timestamptz)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Not authorized' USING ERRCODE = '42501';
  END IF;
  RETURN QUERY
  WITH ids AS (
    SELECT m.id, m.user_id, m.status::text AS st, m.created_at,
           COALESCE(m.date_needed::date, m.end_date::date) AS start_day,
           COALESCE(m.end_date::date, m.date_needed::date) AS end_day
      FROM public.small_missions m WHERE m.id = ANY (p_mission_ids)
  ), resp AS (
    SELECT r.id AS rid, r.mission_id AS mid, r.responder_id AS hid, r.status::text AS rst, r.created_at AS at, r.accepted_at AS kept,
           p.first_name AS hname, p.last_seen_at AS hseen,
           w.last_author, w.last_helper,
           (SELECT min(g.created_at) FROM public.messages g WHERE g.conversation_id = r.conversation_id AND COALESCE(g.is_system, false) = false
               AND g.sender_id = r.responder_id AND (w.last_author IS NULL OR g.created_at > w.last_author)) AS helper_since,
           (SELECT min(g.created_at) FROM public.messages g WHERE g.conversation_id = r.conversation_id AND COALESCE(g.is_system, false) = false
               AND g.sender_id = i.user_id AND (w.last_helper IS NULL OR g.created_at > w.last_helper)) AS author_since
      FROM ids i
      JOIN public.small_mission_responses r ON r.mission_id = i.id AND r.status::text IN ('pending', 'accepted')
      LEFT JOIN public.profiles p ON p.id = r.responder_id
      CROSS JOIN LATERAL (
        SELECT max(g.created_at) FILTER (WHERE g.sender_id = i.user_id) AS last_author,
               max(g.created_at) FILTER (WHERE g.sender_id = r.responder_id) AS last_helper
          FROM public.messages g WHERE g.conversation_id = r.conversation_id AND COALESCE(g.is_system, false) = false) w
  ), pend AS (
    -- Une personne attend tant que l'auteur n'a pas eu le dernier mot.
    SELECT x.*, CASE WHEN x.last_author IS NULL THEN x.at ELSE x.helper_since END AS since
      FROM resp x WHERE x.rst = 'pending'
  ), agg AS (
    SELECT q.mid,
           (count(*) FILTER (WHERE q.since IS NOT NULL))::int AS w,
           min(q.since) AS w_old, max(q.since) AS w_new,
           array_agg(q.hname::text ORDER BY q.since) FILTER (WHERE q.since IS NOT NULL) AS names,
           (count(*) FILTER (WHERE q.since IS NULL))::int AS d,
           COALESCE(array_agg(q.hid ORDER BY q.since) FILTER (WHERE q.since IS NOT NULL AND NOT EXISTS (
             SELECT 1 FROM public.admin_mission_gestures g
              WHERE g.mission_id = q.mid AND g.kind = 'helpers_notified'
                AND q.hid = ANY (g.target_ids) AND g.created_at > q.since)), '{}'::uuid[]) AS todo
      FROM pend q GROUP BY q.mid
  ), kept AS (
    SELECT DISTINCT ON (x.mid) x.*,
           CASE WHEN x.last_author IS NULL AND x.last_helper IS NULL THEN NULL
                WHEN x.last_helper IS NULL OR x.last_author > x.last_helper THEN 'author' ELSE 'helper' END AS word
      FROM resp x WHERE x.rst = 'accepted' ORDER BY x.mid, x.kept DESC NULLS LAST, x.at DESC
  ), told AS (
    SELECT z.mid, count(DISTINCT z.who)::int AS n FROM (
      SELECT q.mission_id AS mid, lower(p.email) AS who
        FROM public.mission_notification_queue q JOIN public.profiles p ON p.id = q.helper_id
       WHERE q.mission_id = ANY (p_mission_ids) AND q.status::text = 'sent'
      UNION ALL
      SELECT i.id, lower(s.recipient_email)
        FROM ids i JOIN public.mass_emails m ON m.segment = 'proximity' AND m.filters->>'mission_id' = i.id::text
        JOIN public.mass_email_sends s ON s.mass_email_id = m.id AND s.status::text NOT IN ('skipped', 'failed', 'suppressed')
    ) z GROUP BY z.mid
  ), gest AS (
    SELECT g.mission_id AS mid, g.kind, g.created_at AS at, cardinality(g.target_ids) AS n, g.target_ids AS targets
      FROM public.admin_mission_gestures g WHERE g.mission_id = ANY (p_mission_ids)
    UNION ALL
    SELECT i.id, 'broadcast_sent', m.created_at, x.n, '{}'::uuid[]
      FROM ids i
      JOIN public.mass_emails m ON m.segment = 'proximity' AND m.filters->>'mission_id' = i.id::text
      CROSS JOIN LATERAL (SELECT count(*)::int AS n FROM public.mass_email_sends ms
                           WHERE ms.mass_email_id = m.id AND ms.status::text NOT IN ('skipped', 'failed', 'suppressed')) x
     WHERE x.n > 0
    UNION ALL
    -- Meme depart, deux publications : un message sur l'annonce de garde vaut aussi pour le besoin.
    SELECT i.id, 'author_written_sit', l.sent_at, 1, ARRAY[i.user_id]
      FROM ids i
      JOIN public.sits s ON s.user_id = i.user_id AND s.status::text = 'published'
       AND s.start_date::date <= i.end_day AND s.end_date::date >= i.start_day
      JOIN public.admin_message_logs l ON l.recipient_id = i.user_id AND l.sent_at > s.published_at AND l.sent_at > i.created_at
  ), last_g AS (
    SELECT DISTINCT ON (g.mid) g.* FROM gest g ORDER BY g.mid, g.at DESC
  )
  SELECT i.id, COALESCE(a.w, 0), a.w_old, a.w_new, COALESCE(a.names, '{}'::text[]), COALESCE(a.d, 0), COALESCE(a.todo, '{}'::uuid[]),
         k.hid, k.hname::text, k.kept, k.hseen, k.word,
         CASE k.word WHEN 'author' THEN k.last_author WHEN 'helper' THEN k.last_helper END,
         CASE k.word WHEN 'author' THEN k.author_since WHEN 'helper' THEN k.helper_since END,
         (SELECT count(*)::int FROM public.small_mission_responses r WHERE r.mission_id = i.id),
         COALESCE(t.n, 0),
         CASE WHEN i.st = 'open' THEN (SELECT count(*)::int FROM public.mission_helpers_left(i.id)) ELSE 0 END,
         l.kind, l.at, l.n,
         CASE WHEN l.kind = 'helpers_notified'
              THEN (SELECT array_agg(p.first_name::text ORDER BY p.first_name) FROM public.profiles p WHERE p.id = ANY (l.targets)) END,
         CASE WHEN l.at IS NOT NULL THEN public.admin_gesture_return_at(l.at, i.start_day) END
    FROM ids i LEFT JOIN agg a ON a.mid = i.id LEFT JOIN kept k ON k.mid = i.id
    LEFT JOIN told t ON t.mid = i.id LEFT JOIN last_g l ON l.mid = i.id;
END;
$function$;
REVOKE ALL ON FUNCTION public.admin_missions_follow(uuid[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_missions_follow(uuid[]) TO authenticated, service_role;

-- L'alerte compte les personnes qui restent, et seulement pour un besoin que personne n'a pris en main.
CREATE OR REPLACE FUNCTION public.detect_missions_without_audience()
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_inserted integer := 0;
BEGIN
  UPDATE public.admin_signals s
     SET resolved_at = now(), action_taken = 'audience_found_or_closed'
   WHERE s.signal_type = 'mission_no_audience'
     AND s.resolved_at IS NULL
     AND (
       NOT EXISTS (SELECT 1 FROM public.small_missions m WHERE m.id = s.entity_id AND m.status = 'open')
       OR EXISTS (SELECT 1 FROM public.small_mission_responses r WHERE r.mission_id = s.entity_id AND r.status::text IN ('pending', 'accepted'))
       OR EXISTS (SELECT 1 FROM public.mission_helpers_left(s.entity_id))
     );

  INSERT INTO public.admin_signals (signal_type, severity, entity_type, entity_id, metadata)
  SELECT 'mission_no_audience',
         CASE WHEN COALESCE(m.date_needed::date, m.end_date::date) <= (now() AT TIME ZONE 'Europe/Paris')::date + 7 THEN 'critical' ELSE 'warning' END,
         'small_mission', m.id,
         jsonb_build_object('title', m.title, 'city', m.city, 'open_since', m.created_at, 'radius_floor', 30)
  FROM public.small_missions m
  WHERE m.status = 'open'
    AND m.mission_type = 'besoin'
    AND m.category::text <> 'projet'
    AND m.created_at < now() - interval '72 hours'
    AND NOT EXISTS (SELECT 1 FROM public.small_mission_responses r WHERE r.mission_id = m.id AND r.status::text IN ('pending', 'accepted'))
    AND NOT EXISTS (SELECT 1 FROM public.mission_helpers_left(m.id))
  ON CONFLICT (signal_type, entity_id) WHERE resolved_at IS NULL DO NOTHING;
  GET DIAGNOSTICS v_inserted = ROW_COUNT;
  RETURN v_inserted;
END;
$function$;
