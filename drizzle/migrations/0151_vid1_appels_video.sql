-- lovable-cron-fallback-reviewed: Cadence de 30 minutes autorisee par Jeremie, 48 passages par jour pour une fenetre de rappel de 45 a 75 minutes.
-- Lot VID1 (17/12/2026, audit claude/lots/audit-messagerie-16-decembre-2026.md,
-- maquettes « v13 · Messagerie » du canevas
-- https://claude.ai/artifact/LGSuGz8vnMmcFQ4nk7guZo, « Ok go » puis « je suis
-- tes recommandations » de Jérémie). Repère : vid1_appels_video.
--
-- Constat du 17/12 : le bouton caméra envoyait d'un toucher un lien
-- meet.jit.si, qui demande un compte Google, GitHub ou Facebook pour ouvrir
-- la salle depuis août 2023. 11 propositions en tout, 1 sur 30 jours,
-- plusieurs relances en rafale, deux membres passés au téléphone.
--
-- L'appel devient un rendez-vous :
-- 1. video_calls : une proposition par ligne (moment, mot, état), lisible par
--    les deux membres de la conversation, aucune écriture directe.
-- 2. video_call_propose(conversation, moment, maintenant, mot) : message de
--    proposition (metadata kind video_call) au nom du membre ; remplace les
--    propositions en attente et les appels acceptés à venir de la conversation.
-- 3. video_call_answer(appel, accepted | written | other_time, moment, mot) :
--    réponse de l'invité, message à son nom (kind video_call_answer) ; un autre
--    moment devient une nouvelle proposition de l'invité.
-- 4. video_call_room_context(appel) : pour la fonction video-room, appel
--    accepté, membre de la conversation, de 10 minutes avant à une heure après.
-- 5. video_call_set_room(appel, salle, adresse) : clé de service seule.
-- 6. video_call_send_reminders() : notification aux deux membres une heure
--    avant un appel accepté, tâche vid1-video-call-reminders toutes les 30 min (48 passages par jour ;
--    la fenêtre de 45 à 75 minutes avant le créneau fait 30 minutes, chaque
--    appel reçoit donc un seul rappel).
-- Les messages passent par les déclencheurs existants de messages
-- (notification, email, push, compte actif, modération des tarifs).
-- Rejouable.

CREATE TABLE IF NOT EXISTS public.video_calls (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  proposer_id uuid NOT NULL,
  invitee_id uuid NOT NULL,
  slot_at timestamptz NOT NULL,
  is_now boolean NOT NULL DEFAULT false,
  duration_min integer NOT NULL DEFAULT 20,
  note text,
  status text NOT NULL DEFAULT 'proposed'
    CHECK (status IN ('proposed', 'accepted', 'declined', 'rescheduled', 'replaced')),
  message_id uuid,
  answered_at timestamptz,
  reminded_at timestamptz,
  room_name text,
  room_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS video_calls_conversation_idx ON public.video_calls (conversation_id, created_at DESC);
CREATE INDEX IF NOT EXISTS video_calls_reminder_idx ON public.video_calls (slot_at) WHERE status = 'accepted' AND reminded_at IS NULL;

COMMENT ON TABLE public.video_calls IS 'vid1_appels_video : appels vidéo proposés dans une conversation (moment, mot, réponse, salle).';

ALTER TABLE public.video_calls ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.video_calls FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.video_calls TO authenticated;

DROP POLICY IF EXISTS "VID1 members of the conversation read its calls" ON public.video_calls;
CREATE POLICY "VID1 members of the conversation read its calls" ON public.video_calls
  FOR SELECT TO authenticated
  USING (auth.uid() = proposer_id OR auth.uid() = invitee_id);

-- Moment lisible en français, heure de Paris : « vendredi 18 décembre à 18 h ».
CREATE OR REPLACE FUNCTION public.video_call_when_label(p_at timestamptz)
 RETURNS text
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO 'public'
AS $function$
-- vid1_appels_video
DECLARE
  v_local timestamp := p_at AT TIME ZONE 'Europe/Paris';
  v_days text[] := ARRAY['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
  v_months text[] := ARRAY['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
  v_min integer := extract(minute FROM v_local)::integer;
BEGIN
  RETURN v_days[extract(dow FROM v_local)::integer + 1] || ' '
    || extract(day FROM v_local)::integer || ' '
    || v_months[extract(month FROM v_local)::integer] || ' à '
    || extract(hour FROM v_local)::integer || ' h'
    || CASE WHEN v_min = 0 THEN '' ELSE ' ' || lpad(v_min::text, 2, '0') END;
END;
$function$;

REVOKE ALL ON FUNCTION public.video_call_when_label(timestamptz) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.video_call_when_label(timestamptz) TO authenticated;

-- Création d'une proposition au nom de p_from (appelée par les deux RPC).
CREATE OR REPLACE FUNCTION public.video_call_insert(p_conversation_id uuid, p_from uuid, p_slot_at timestamptz, p_now boolean, p_note text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
-- vid1_appels_video
DECLARE
  v_conv record;
  v_to uuid;
  v_slot timestamptz;
  v_note text := nullif(btrim(coalesce(p_note, '')), '');
  v_call uuid;
  v_msg uuid;
  v_text text;
BEGIN
  SELECT c.id, c.owner_id, c.sitter_id INTO v_conv FROM public.conversations c WHERE c.id = p_conversation_id;
  IF v_conv.id IS NULL OR p_from IS NULL OR (p_from <> v_conv.owner_id AND p_from <> v_conv.sitter_id) THEN
    RAISE EXCEPTION 'not_participant';
  END IF;
  v_to := CASE WHEN p_from = v_conv.owner_id THEN v_conv.sitter_id ELSE v_conv.owner_id END;

  IF coalesce(p_now, false) THEN
    v_slot := now();
  ELSE
    v_slot := p_slot_at;
    IF v_slot IS NULL OR v_slot < now() + interval '5 minutes' OR v_slot > now() + interval '60 days' THEN
      RAISE EXCEPTION 'bad_slot';
    END IF;
  END IF;
  IF v_note IS NOT NULL AND length(v_note) > 300 THEN
    v_note := left(v_note, 300);
  END IF;

  IF (SELECT count(*) FROM public.video_calls v
      WHERE v.conversation_id = p_conversation_id AND v.proposer_id = p_from
        AND v.created_at > now() - interval '24 hours') >= 5 THEN
    RAISE EXCEPTION 'too_many';
  END IF;

  -- Une seule proposition vivante par conversation : la nouvelle remplace les
  -- propositions en attente et les appels acceptés qui ne sont pas passés.
  UPDATE public.video_calls v
     SET status = 'replaced', updated_at = now()
   WHERE v.conversation_id = p_conversation_id
     AND (v.status = 'proposed'
          OR (v.status = 'accepted' AND v.slot_at + make_interval(mins => v.duration_min + 60) > now()));

  INSERT INTO public.video_calls (conversation_id, proposer_id, invitee_id, slot_at, is_now, note)
  VALUES (p_conversation_id, p_from, v_to, v_slot, coalesce(p_now, false), v_note)
  RETURNING id INTO v_call;

  v_text := CASE WHEN coalesce(p_now, false)
    THEN 'Je vous propose un appel vidéo maintenant, si vous êtes disponible.'
    ELSE 'Je vous propose un appel vidéo ' || public.video_call_when_label(v_slot) || '.' END
    || CASE WHEN v_note IS NULL THEN '' ELSE E'\n\n' || v_note END;

  INSERT INTO public.messages (conversation_id, sender_id, content, metadata)
  VALUES (p_conversation_id, p_from, v_text, jsonb_build_object('kind', 'video_call', 'call_id', v_call))
  RETURNING id INTO v_msg;

  UPDATE public.video_calls SET message_id = v_msg WHERE id = v_call;
  UPDATE public.conversations SET updated_at = now() WHERE id = p_conversation_id;
  RETURN v_call;
END;
$function$;

REVOKE ALL ON FUNCTION public.video_call_insert(uuid, uuid, timestamptz, boolean, text) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.video_call_propose(p_conversation_id uuid, p_slot_at timestamptz, p_now boolean DEFAULT false, p_note text DEFAULT NULL)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
-- vid1_appels_video
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;
  RETURN public.video_call_insert(p_conversation_id, auth.uid(), p_slot_at, p_now, p_note);
END;
$function$;

REVOKE ALL ON FUNCTION public.video_call_propose(uuid, timestamptz, boolean, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.video_call_propose(uuid, timestamptz, boolean, text) TO authenticated;

-- Une proposition est encore ouverte jusqu'à la fin de son créneau ; un appel
-- « maintenant » attend sa réponse 30 minutes.
CREATE OR REPLACE FUNCTION public.video_call_is_open(p_slot_at timestamptz, p_is_now boolean, p_duration integer)
 RETURNS boolean
 LANGUAGE sql
 STABLE
 SET search_path TO 'public'
AS $function$
  -- vid1_appels_video
  SELECT CASE WHEN p_is_now THEN p_slot_at + interval '30 minutes' > now()
              ELSE p_slot_at + make_interval(mins => p_duration) > now() END;
$function$;

REVOKE ALL ON FUNCTION public.video_call_is_open(timestamptz, boolean, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.video_call_is_open(timestamptz, boolean, integer) TO authenticated;

CREATE OR REPLACE FUNCTION public.video_call_answer(p_call_id uuid, p_answer text, p_slot_at timestamptz DEFAULT NULL, p_note text DEFAULT NULL)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
-- vid1_appels_video
DECLARE
  v_call public.video_calls%ROWTYPE;
  v_note text := nullif(btrim(coalesce(p_note, '')), '');
  v_text text;
  v_when text;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;
  SELECT * INTO v_call FROM public.video_calls WHERE id = p_call_id FOR UPDATE;
  IF v_call.id IS NULL OR v_call.invitee_id <> auth.uid() THEN
    RAISE EXCEPTION 'not_invitee';
  END IF;
  IF v_call.status <> 'proposed' THEN
    RAISE EXCEPTION 'already_answered';
  END IF;
  IF NOT public.video_call_is_open(v_call.slot_at, v_call.is_now, v_call.duration_min) THEN
    RAISE EXCEPTION 'expired';
  END IF;

  v_when := CASE WHEN v_call.is_now THEN 'maintenant' ELSE public.video_call_when_label(v_call.slot_at) END;

  IF p_answer = 'accepted' THEN
    UPDATE public.video_calls SET status = 'accepted', answered_at = now(), updated_at = now() WHERE id = v_call.id;
    v_text := CASE WHEN v_call.is_now THEN 'J''accepte l''appel vidéo, j''arrive.'
                   ELSE 'J''accepte l''appel vidéo ' || v_when || '.' END;
  ELSIF p_answer = 'written' THEN
    UPDATE public.video_calls SET status = 'declined', answered_at = now(), updated_at = now() WHERE id = v_call.id;
    v_text := 'Merci pour la proposition. Je préfère continuer par écrit pour l''instant.';
  ELSIF p_answer = 'other_time' THEN
    UPDATE public.video_calls SET status = 'rescheduled', answered_at = now(), updated_at = now() WHERE id = v_call.id;
    RETURN public.video_call_insert(v_call.conversation_id, auth.uid(), p_slot_at, false, v_note);
  ELSE
    RAISE EXCEPTION 'bad_answer';
  END IF;

  v_text := v_text || CASE WHEN v_note IS NULL THEN '' ELSE E'\n\n' || left(v_note, 300) END;
  INSERT INTO public.messages (conversation_id, sender_id, content, metadata)
  VALUES (v_call.conversation_id, auth.uid(), v_text,
          jsonb_build_object('kind', 'video_call_answer', 'call_id', v_call.id, 'answer', p_answer));
  UPDATE public.conversations SET updated_at = now() WHERE id = v_call.conversation_id;
  RETURN v_call.id;
END;
$function$;

REVOKE ALL ON FUNCTION public.video_call_answer(uuid, text, timestamptz, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.video_call_answer(uuid, text, timestamptz, text) TO authenticated;

-- Pour la fonction video-room, avec le jeton du membre : l'appel accepté, de
-- 10 minutes avant à une heure après la fin du créneau.
CREATE OR REPLACE FUNCTION public.video_call_room_context(p_call_id uuid)
 RETURNS TABLE (call_id uuid, slot_at timestamptz, duration_min integer, room_name text, room_url text,
                my_first_name text, other_first_name text)
 LANGUAGE plpgsql
 STABLE
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
-- vid1_appels_video
DECLARE
  v_call public.video_calls%ROWTYPE;
BEGIN
  SELECT * INTO v_call FROM public.video_calls v WHERE v.id = p_call_id;
  IF v_call.id IS NULL OR auth.uid() IS NULL OR auth.uid() NOT IN (v_call.proposer_id, v_call.invitee_id) THEN
    RAISE EXCEPTION 'not_participant';
  END IF;
  IF v_call.status <> 'accepted' THEN
    RAISE EXCEPTION 'not_accepted';
  END IF;
  IF now() < v_call.slot_at - interval '10 minutes' THEN
    RAISE EXCEPTION 'too_early';
  END IF;
  IF now() > v_call.slot_at + make_interval(mins => v_call.duration_min + 60) THEN
    RAISE EXCEPTION 'too_late';
  END IF;
  RETURN QUERY
  SELECT v_call.id, v_call.slot_at, v_call.duration_min, v_call.room_name, v_call.room_url,
         (SELECT p.first_name FROM public.profiles p WHERE p.id = auth.uid()),
         (SELECT p.first_name FROM public.profiles p
           WHERE p.id = CASE WHEN auth.uid() = v_call.proposer_id THEN v_call.invitee_id ELSE v_call.proposer_id END);
END;
$function$;

REVOKE ALL ON FUNCTION public.video_call_room_context(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.video_call_room_context(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.video_call_set_room(p_call_id uuid, p_room_name text, p_room_url text)
 RETURNS void
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  -- vid1_appels_video
  UPDATE public.video_calls SET room_name = p_room_name, room_url = p_room_url, updated_at = now()
   WHERE id = p_call_id AND room_name IS NULL;
$function$;

REVOKE ALL ON FUNCTION public.video_call_set_room(uuid, text, text) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.video_call_send_reminders()
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
-- vid1_appels_video
DECLARE
  v_call record;
  v_n integer := 0;
  v_hour text;
BEGIN
  FOR v_call IN
    SELECT v.*, pp.first_name AS proposer_name, pi.first_name AS invitee_name
      FROM public.video_calls v
      LEFT JOIN public.profiles pp ON pp.id = v.proposer_id
      LEFT JOIN public.profiles pi ON pi.id = v.invitee_id
     WHERE v.status = 'accepted' AND v.reminded_at IS NULL AND NOT v.is_now
       AND v.slot_at >= now() + interval '45 minutes' AND v.slot_at < now() + interval '75 minutes'
     FOR UPDATE OF v SKIP LOCKED
  LOOP
    v_hour := extract(hour FROM v_call.slot_at AT TIME ZONE 'Europe/Paris')::integer || ' h'
      || CASE WHEN extract(minute FROM v_call.slot_at AT TIME ZONE 'Europe/Paris')::integer = 0 THEN ''
              ELSE ' ' || lpad(extract(minute FROM v_call.slot_at AT TIME ZONE 'Europe/Paris')::integer::text, 2, '0') END;
    INSERT INTO public.notifications (user_id, type, title, body, link, actor_name)
    VALUES
      (v_call.proposer_id, 'video_call_reminder', 'Appel vidéo dans une heure',
       'Avec ' || coalesce(v_call.invitee_name, 'votre contact') || ', à ' || v_hour || '.', '/appel/' || v_call.id, v_call.invitee_name),
      (v_call.invitee_id, 'video_call_reminder', 'Appel vidéo dans une heure',
       'Avec ' || coalesce(v_call.proposer_name, 'votre contact') || ', à ' || v_hour || '.', '/appel/' || v_call.id, v_call.proposer_name);
    UPDATE public.video_calls SET reminded_at = now() WHERE id = v_call.id;
    v_n := v_n + 1;
  END LOOP;
  RETURN v_n;
END;
$function$;

REVOKE ALL ON FUNCTION public.video_call_send_reminders() FROM PUBLIC, anon, authenticated;

DO $do$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_cron') THEN
    PERFORM cron.unschedule(jobid) FROM cron.job WHERE jobname = 'vid1-video-call-reminders';
    PERFORM cron.schedule(
      'vid1-video-call-reminders',
      '*/30 * * * *',
      $cmd$SELECT public.run_logged_cron('vid1-video-call-reminders', 'SELECT public.video_call_send_reminders();', 0);$cmd$
    );
  END IF;
END
$do$;
