-- ANN8 (22/12/2026, audit claude/lots/audit-annonces-admin-22-decembre-2026.md, maquettes
-- https://claude.ai/artifact/8XfcoWcmGh5oWjH4BDc5BT validees par Jeremie) : ann8_memoire_des_gestes.
-- Constat du 22/12 : sur 7 annonces "candidats en attente depuis plus de 7 jours", 3 proprietaires
-- avaient deja repondu ; la page reproposait un message envoye la veille ; une diffusion qui n'a
-- touche personne comptait comme un geste ; une annonce a deux jours du depart revenait aussitot traitee.
--  * application_waiting_since(id) : depuis quand un candidat attend, null si le proprietaire a le dernier mot ;
--  * admin_gesture_return_at(geste, depart) : retour apres 72 h, ou la veille du depart a 8 h si elle tombe avant ;
--  * table admin_listing_gestures : gestes de l'equipe sur une annonce ;
--  * admin_log_listing_gesture : inscrit le geste et ferme les signaux ouverts de l'annonce ;
--  * admin_listings_follow : attentes, refus, dernier geste et date de retour, par annonce ;
--  * silences d'ADM23 et file des gardes commencees alignes sur ces deux regles.
-- Rejouable.

CREATE OR REPLACE FUNCTION public.application_waiting_since(p_application_id uuid)
 RETURNS timestamptz
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  WITH a AS (
    SELECT ap.id, ap.sit_id, ap.sitter_id, ap.created_at, s.user_id AS owner_id
      FROM public.applications ap JOIN public.sits s ON s.id = ap.sit_id
     WHERE ap.id = p_application_id AND ap.status::text IN ('pending', 'viewed', 'discussing')
  ), msg AS (
    SELECT m.sender_id, m.created_at
      FROM a
      JOIN public.conversations c ON c.sit_id = a.sit_id AND c.sitter_id = a.sitter_id
      JOIN public.messages m ON m.conversation_id = c.id AND COALESCE(m.is_system, false) = false
  ), o AS (
    SELECT max(msg.created_at) AS last_owner FROM msg, a WHERE msg.sender_id = a.owner_id
  )
  SELECT CASE
           WHEN o.last_owner IS NULL THEN a.created_at
           ELSE (SELECT min(msg.created_at) FROM msg WHERE msg.sender_id = a.sitter_id AND msg.created_at > o.last_owner)
         END
    FROM a, o;
$function$;
REVOKE ALL ON FUNCTION public.application_waiting_since(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.application_waiting_since(uuid) TO service_role;

-- Retour d'une ligne traitee. Depart aujourd'hui ou demain : 24 h. Garde commencee ou sans date : 72 h.
CREATE OR REPLACE FUNCTION public.admin_gesture_return_at(p_at timestamptz, p_start date)
 RETURNS timestamptz
 LANGUAGE sql
 STABLE
 SET search_path TO 'public'
AS $function$
  SELECT CASE
    WHEN p_start IS NULL OR p_start < (p_at AT TIME ZONE 'Europe/Paris')::date THEN p_at + interval '72 hours'
    WHEN ((p_start - 1) + time '08:00') AT TIME ZONE 'Europe/Paris' <= p_at THEN p_at + interval '24 hours'
    ELSE LEAST(p_at + interval '72 hours', ((p_start - 1) + time '08:00') AT TIME ZONE 'Europe/Paris')
  END;
$function$;
REVOKE ALL ON FUNCTION public.admin_gesture_return_at(timestamptz, date) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_gesture_return_at(timestamptz, date) TO service_role;

CREATE TABLE IF NOT EXISTS public.admin_listing_gestures (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sit_id     uuid NOT NULL REFERENCES public.sits(id) ON DELETE CASCADE,
  kind       text NOT NULL CHECK (kind IN ('owner_written', 'candidates_notified', 'broadcast_sent', 'shared')),
  target_ids uuid[] NOT NULL DEFAULT '{}',
  admin_id   uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS admin_listing_gestures_sit_idx ON public.admin_listing_gestures (sit_id, created_at DESC);
ALTER TABLE public.admin_listing_gestures ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admins read admin_listing_gestures" ON public.admin_listing_gestures;
CREATE POLICY "Admins read admin_listing_gestures" ON public.admin_listing_gestures
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
REVOKE ALL ON public.admin_listing_gestures FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.admin_listing_gestures TO authenticated;
GRANT ALL ON public.admin_listing_gestures TO service_role;

-- Inscrit un geste et ferme les signaux que ce geste traite (le declencheur ADM23 pose le silence).
CREATE OR REPLACE FUNCTION public.admin_log_listing_gesture(p_sit_id uuid, p_kind text, p_target_ids uuid[] DEFAULT '{}')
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
  INSERT INTO public.admin_listing_gestures (sit_id, kind, target_ids, admin_id)
  VALUES (p_sit_id, p_kind, COALESCE(p_target_ids, '{}'), auth.uid());

  UPDATE public.admin_signals g
     SET resolved_at = now(), action_taken = p_kind, admin_id = auth.uid()
   WHERE g.resolved_at IS NULL
     AND (
       (g.entity_type = 'sit' AND g.entity_id = p_sit_id AND (
          (p_kind IN ('broadcast_sent', 'shared') AND g.signal_type = 'no_applications')
          OR (p_kind = 'owner_written' AND g.signal_type IN ('no_applications', 'owner_sit_unconfirmed', 'stale_draft'))
       ))
       OR (g.entity_type = 'application' AND g.signal_type IN ('pending_application', 'stalled_discussion')
           AND EXISTS (SELECT 1 FROM public.applications a
                        WHERE a.id = g.entity_id AND a.sit_id = p_sit_id
                          AND (p_kind = 'owner_written'
                               OR (p_kind = 'candidates_notified' AND a.sitter_id = ANY (p_target_ids)))))
     );
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n;
END;
$function$;
REVOKE ALL ON FUNCTION public.admin_log_listing_gesture(uuid, text, uuid[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_log_listing_gesture(uuid, text, uuid[]) TO authenticated, service_role;

-- Une ligne par annonce demandee, toujours : une reponse vide se lit comme une panne.
CREATE OR REPLACE FUNCTION public.admin_listings_follow(p_sit_ids uuid[])
 RETURNS TABLE(sit_id uuid, waiting_count integer, oldest_waiting_at timestamptz, newest_waiting_at timestamptz,
               discussing_count integer, refused_count integer, to_notify_ids uuid[],
               gesture_kind text, gesture_at timestamptz, gesture_by uuid, gesture_count integer,
               gesture_names text[], return_at timestamptz)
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
    SELECT s.id, s.user_id, s.start_date::date AS start_day, s.published_at
      FROM public.sits s WHERE s.id = ANY (p_sit_ids)
  ), apps AS (
    SELECT a.sit_id AS sid, a.sitter_id, a.status::text AS st,
           CASE WHEN a.status::text IN ('pending', 'viewed', 'discussing') THEN public.application_waiting_since(a.id) END AS since
      FROM public.applications a WHERE a.sit_id = ANY (p_sit_ids)
  ), agg AS (
    SELECT p.sid,
           (count(*) FILTER (WHERE p.since IS NOT NULL))::int AS w,
           min(p.since) AS w_old, max(p.since) AS w_new,
           (count(*) FILTER (WHERE p.st IN ('pending', 'viewed', 'discussing') AND p.since IS NULL))::int AS d,
           (count(*) FILTER (WHERE p.st = 'rejected'))::int AS r,
           COALESCE(array_agg(p.sitter_id ORDER BY p.since) FILTER (WHERE p.since IS NOT NULL AND NOT EXISTS (
             SELECT 1 FROM public.admin_listing_gestures g
              WHERE g.sit_id = p.sid AND g.kind = 'candidates_notified'
                AND p.sitter_id = ANY (g.target_ids) AND g.created_at > p.since)), '{}'::uuid[]) AS todo
      FROM apps p GROUP BY p.sid
  ), gest AS (
    SELECT g.sit_id AS sid, g.kind, g.created_at AS at, g.admin_id AS by_id, cardinality(g.target_ids) AS n, g.target_ids AS targets
      FROM public.admin_listing_gestures g WHERE g.sit_id = ANY (p_sit_ids) AND g.kind <> 'broadcast_sent'
    UNION ALL
    -- Une diffusion compte quand au moins un gardien l'a recue ou va la recevoir.
    SELECT i.id, 'broadcast_sent', m.created_at, m.sent_by, x.n, '{}'::uuid[]
      FROM ids i
      JOIN public.mass_emails m ON m.segment = 'listing_proximity' AND m.filters->>'sit_id' = i.id::text
      CROSS JOIN LATERAL (SELECT count(*)::int AS n FROM public.mass_email_sends ms
                           WHERE ms.mass_email_id = m.id AND ms.status::text NOT IN ('skipped', 'failed', 'suppressed')) x
     WHERE x.n > 0
    UNION ALL
    -- Messages au proprietaire partis d'un autre ecran depuis la publication.
    SELECT i.id, 'owner_written', l.sent_at, l.admin_id, 1, ARRAY[i.user_id]
      FROM ids i JOIN public.admin_message_logs l ON l.recipient_id = i.user_id AND l.sent_at > i.published_at
  ), last_g AS (
    SELECT DISTINCT ON (g.sid) g.* FROM gest g ORDER BY g.sid, g.at DESC
  )
  SELECT i.id, COALESCE(a.w, 0), a.w_old, a.w_new, COALESCE(a.d, 0), COALESCE(a.r, 0), COALESCE(a.todo, '{}'::uuid[]),
         l.kind, l.at, l.by_id, l.n,
         CASE WHEN l.kind = 'candidates_notified'
              THEN (SELECT array_agg(p.first_name ORDER BY p.first_name) FROM public.profiles p WHERE p.id = ANY (l.targets)) END,
         CASE WHEN l.at IS NOT NULL THEN public.admin_gesture_return_at(l.at, i.start_day) END
    FROM ids i LEFT JOIN agg a ON a.sid = i.id LEFT JOIN last_g l ON l.sid = i.id;
END;
$function$;
REVOKE ALL ON FUNCTION public.admin_listings_follow(uuid[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_listings_follow(uuid[]) TO authenticated, service_role;

-- ADM23 : le silence s'arrete a la date de retour commune, pour les gestes comme pour les relectures.
CREATE OR REPLACE FUNCTION public.admin_signals_snooze_after_gesture()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  -- ann8_retour_la_veille
  IF NEW.resolved_at IS NOT NULL AND OLD.resolved_at IS NULL
     AND NEW.entity_id IS NOT NULL
     AND NEW.admin_id IS NOT NULL
     AND NEW.action_taken IS NOT NULL
     AND NEW.action_taken NOT LIKE 'auto_resolved%'
     AND NEW.action_taken <> 'snoozed' THEN
    INSERT INTO public.admin_signal_snoozes
      (signal_type, entity_id, entity_type, gesture, admin_id, metadata, created_at, snoozed_until)
    VALUES
      (NEW.signal_type, NEW.entity_id, NEW.entity_type, NEW.action_taken, NEW.admin_id,
       jsonb_build_object('severity', NEW.severity, 'signal_id', NEW.id,
                          'sit_title', NEW.metadata->>'sit_title',
                          'sit_city', NEW.metadata->>'sit_city',
                          'owner_first_name', NEW.metadata->>'owner_first_name',
                          'sitter_first_name', NEW.metadata->>'sitter_first_name'),
       now(), public.admin_gesture_return_at(now(), public.admin_signal_sit_start(NEW.entity_type, NEW.entity_id, NEW.metadata)))
    ON CONFLICT (signal_type, entity_id) DO UPDATE
      SET gesture = EXCLUDED.gesture, admin_id = EXCLUDED.admin_id, metadata = EXCLUDED.metadata,
          created_at = EXCLUDED.created_at, snoozed_until = EXCLUDED.snoozed_until;
  ELSIF NEW.resolved_at IS NULL AND OLD.resolved_at IS NOT NULL
     AND NEW.entity_id IS NOT NULL
     AND OLD.admin_id IS NOT NULL
     AND OLD.action_taken IS NOT NULL
     AND OLD.action_taken NOT LIKE 'auto_resolved%' THEN
    DELETE FROM public.admin_signal_snoozes
     WHERE signal_type = NEW.signal_type AND entity_id = NEW.entity_id;
  END IF;
  RETURN NEW;
END;
$function$;
REVOKE ALL ON FUNCTION public.admin_signals_snooze_after_gesture() FROM PUBLIC, anon, authenticated;

-- "Reporter 3 ou 7 jours" garde la remontee a deux jours du depart ; un geste a deja sa date de retour.
CREATE OR REPLACE FUNCTION public.admin_signals_respect_snooze()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_start date;
  v_gesture text;
BEGIN
  -- ann8_retour_la_veille
  IF NEW.entity_id IS NULL THEN
    RETURN NEW;
  END IF;
  SELECT z.gesture INTO v_gesture FROM public.admin_signal_snoozes z
   WHERE z.signal_type = NEW.signal_type AND z.entity_id = NEW.entity_id AND z.snoozed_until > now();
  IF v_gesture IS NULL THEN
    RETURN NEW;
  END IF;
  IF v_gesture = 'snoozed' THEN
    v_start := public.admin_signal_sit_start(NEW.entity_type, NEW.entity_id, NEW.metadata);
    IF v_start IS NOT NULL AND v_start <= ((now() AT TIME ZONE 'Europe/Paris')::date + 2) THEN
      DELETE FROM public.admin_signal_snoozes WHERE signal_type = NEW.signal_type AND entity_id = NEW.entity_id;
      RETURN NEW;
    END IF;
  END IF;
  RETURN NULL;
END;
$function$;
REVOKE ALL ON FUNCTION public.admin_signals_respect_snooze() FROM PUBLIC, anon, authenticated;

-- Gardes commencees : seuls comptent les candidats qui attendent vraiment.
DO $ann8$
DECLARE
  d text := pg_get_functiondef('public.admin_human_queues()'::regprocedure);
  a1 constant text := $a$'count', count(DISTINCT s.id), 'oldest', min(a.created_at))$a$;
  a2 constant text := $a$         AND a.status IN ('pending', 'viewed', 'discussing')),$a$;
BEGIN
  IF position('application_waiting_since' IN d) > 0 THEN
    RETURN;
  END IF;
  IF position(a1 IN d) = 0 OR position(a2 IN d) = 0 THEN
    RAISE EXCEPTION 'ANN8 : ancre absente de admin_human_queues, migration a reprendre depuis pg_get_functiondef';
  END IF;
  d := replace(d, a1, $n$'count', count(DISTINCT s.id), 'oldest', min(public.application_waiting_since(a.id)))$n$);
  d := replace(d, a2, $n$         AND a.status IN ('pending', 'viewed', 'discussing')
         -- ann8_dernier_mot_au_gardien
         AND public.application_waiting_since(a.id) IS NOT NULL),$n$);
  EXECUTE d;
END
$ann8$;

-- Reprise : candidats deja prevenus a la main depuis 7 jours (le message cite la commune ou le prenom du proprietaire).
INSERT INTO public.admin_listing_gestures (sit_id, kind, target_ids, admin_id, created_at)
SELECT s.id, 'candidates_notified', array_agg(DISTINCT a.sitter_id), (array_agg(l.admin_id))[1], max(l.sent_at)
  FROM public.sits s
  JOIN public.profiles o ON o.id = s.user_id
  JOIN public.applications a ON a.sit_id = s.id AND a.status::text IN ('pending', 'viewed', 'discussing')
  JOIN public.admin_message_logs l ON l.recipient_id = a.sitter_id AND l.sent_at > now() - interval '7 days' AND l.sent_at > a.created_at
 WHERE s.status::text = 'published'
   AND (position('garde à ' || s.city IN l.content) > 0
        OR position('proposée par ' || trim(o.first_name) IN l.content) > 0)
   AND NOT EXISTS (SELECT 1 FROM public.admin_listing_gestures g WHERE g.sit_id = s.id AND g.kind = 'candidates_notified')
 GROUP BY s.id;
