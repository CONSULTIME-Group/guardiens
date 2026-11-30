-- Lot ENT-MSG1 (30 novembre 2026) : « Je peux » ouvre la conversation.
-- Repère : entmsg1_conversation_je_peux.
--
-- Pourquoi : le 30/11/2026, une autrice choisit son aidante depuis l'email
-- (consume_mission_choose_token). La conversation naît à ce moment, sans la
-- proposition de l'aidante, et le site y écrit un premier message au nom de
-- l'autrice (« Bonjour …, merci ! On se cale quand… »). L'aidante répond
-- « qd etes vous dispo ? », l'autrice ouvre le fil trois fois depuis l'email,
-- ne s'y retrouve pas et écrit au contact. Base du 30/11 : 4 conversations
-- d'entraide depuis septembre, aucune ne contient le message de l'aidant.
--
-- Comportement, aligné sur la candidature à une garde (ApplicationModal) :
--  1. Une réponse « Je peux » (fiche, liste, email en un clic, réactivation)
--     ouvre la conversation de contexte mission_help entre l'auteur du besoin
--     et la personne qui répond, et y écrit le message de cette personne
--     (metadata.kind = mission_offer, response_id). La réponse porte la
--     conversation (conversation_id). Déclencheur BEFORE, nommé pour passer
--     après les garde-fous ; un échec n'empêche jamais la réponse.
--  2. Ce message ne déclenche ni notification « Nouveau message », ni email,
--     ni push : l'alerte « … vous propose son aide » (notify_new_mission_response)
--     reste la seule, et son lien mène désormais au fil.
--  3. Le choix (accept_mission_response, depuis la fiche, le fil ou l'email)
--     écrit une ligne neutre dans le fil choisi (kind mission_chosen) et une
--     ligne de merci dans le fil des personnes écartées (kind mission_declined).
--     consume_mission_choose_token n'écrit plus de message au nom de l'auteur.
--  4. Rattrapage : les réponses en attente ou retenues d'un besoin ouvert, en
--     cours ou terminé reçoivent leur conversation et leur message d'offre,
--     daté de la réponse, sans aucune notification.

-- 1. Conversation ouverte par la réponse ---------------------------------
CREATE OR REPLACE FUNCTION public.open_mission_offer_conversation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  -- entmsg1_conversation_je_peux
  v_owner uuid;
  v_conv uuid;
  v_text text;
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.status IS DISTINCT FROM 'pending'::small_mission_response_status THEN
      RETURN NEW;
    END IF;
  ELSE
    -- Réactivation d'une réponse retirée (reactivate_my_mission_response).
    IF NOT (OLD.status = 'withdrawn'::small_mission_response_status
            AND NEW.status = 'pending'::small_mission_response_status) THEN
      RETURN NEW;
    END IF;
  END IF;

  BEGIN
    SELECT m.user_id INTO v_owner FROM public.small_missions m WHERE m.id = NEW.mission_id;
    IF v_owner IS NULL OR v_owner = NEW.responder_id THEN
      RETURN NEW;
    END IF;

    v_conv := NEW.conversation_id;
    IF v_conv IS NULL THEN
      SELECT c.id INTO v_conv FROM public.conversations c
       WHERE c.small_mission_id = NEW.mission_id
         AND ((c.owner_id = v_owner AND c.sitter_id = NEW.responder_id)
           OR (c.owner_id = NEW.responder_id AND c.sitter_id = v_owner))
       ORDER BY c.last_message_at DESC NULLS LAST
       LIMIT 1;
    END IF;
    IF v_conv IS NULL THEN
      INSERT INTO public.conversations (owner_id, sitter_id, small_mission_id, context_type)
      VALUES (v_owner, NEW.responder_id, NEW.mission_id, 'mission_help'::conversation_context)
      RETURNING id INTO v_conv;
    END IF;
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'open_mission_offer_conversation resp=% err=%', NEW.id, SQLERRM;
    RETURN NEW;
  END;

  -- Le fil existe : la réponse le porte, même si son message est refusé.
  NEW.conversation_id := v_conv;

  v_text := nullif(btrim(coalesce(NEW.message, '')), '');
  IF v_text IS NOT NULL THEN
    BEGIN
      INSERT INTO public.messages (conversation_id, sender_id, content, metadata)
      VALUES (v_conv, NEW.responder_id, v_text,
        jsonb_build_object('kind', 'mission_offer', 'response_id', NEW.id));
    EXCEPTION WHEN OTHERS THEN
      RAISE WARNING 'open_mission_offer_conversation[message] resp=% err=%', NEW.id, SQLERRM;
    END;
  END IF;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.open_mission_offer_conversation() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_zz_open_mission_offer_conversation ON public.small_mission_responses;
CREATE TRIGGER trg_zz_open_mission_offer_conversation
  BEFORE INSERT OR UPDATE OF status ON public.small_mission_responses
  FOR EACH ROW EXECUTE FUNCTION public.open_mission_offer_conversation();

-- 2. Le message d'offre ne double pas l'alerte de la réponse -------------
CREATE OR REPLACE FUNCTION public.notify_new_message()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_conv record;
  v_recipient_id uuid;
  v_sender_name text;
  v_sender_avatar text;
  v_sit_title text;
BEGIN
  IF NEW.is_system THEN RETURN NEW; END IF;
  -- entmsg1_conversation_je_peux : l'offre d'aide a sa propre alerte.
  IF coalesce(NEW.metadata ->> 'kind', '') = 'mission_offer' THEN RETURN NEW; END IF;

  SELECT c.owner_id, c.sitter_id, c.sit_id INTO v_conv
  FROM public.conversations c WHERE c.id = NEW.conversation_id;

  v_recipient_id := CASE WHEN v_conv.owner_id = NEW.sender_id THEN v_conv.sitter_id ELSE v_conv.owner_id END;

  SELECT p.first_name, p.avatar_url INTO v_sender_name, v_sender_avatar
  FROM public.profiles p WHERE p.id = NEW.sender_id;

  IF EXISTS (
    SELECT 1 FROM public.notifications
    WHERE user_id = v_recipient_id
    AND type = 'new_message'
    AND read_at IS NULL
    AND created_at > now() - interval '30 minutes'
    AND body LIKE '%' || coalesce(v_sender_name, '') || '%'
  ) THEN
    RETURN NEW;
  END IF;

  INSERT INTO public.notifications (user_id, type, title, body, link, actor_name, actor_avatar_url)
  VALUES (
    v_recipient_id,
    'new_message',
    'Nouveau message',
    coalesce(v_sender_name, 'Quelqu''un') || ' vous a envoyé un message',
    '/messages/' || NEW.conversation_id::text,
    v_sender_name,
    v_sender_avatar
  );
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.trg_notify_new_message_email()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_url         text := 'https://erhccyqevdyevpyctsjj.supabase.co/functions/v1/notify-new-message';
  v_service_key text;
  v_err         text;
BEGIN
  IF NEW.is_system THEN RETURN NEW; END IF;
  -- entmsg1_conversation_je_peux : l'offre d'aide a son propre email.
  IF coalesce(NEW.metadata ->> 'kind', '') = 'mission_offer' THEN RETURN NEW; END IF;

  BEGIN
    SELECT decrypted_secret INTO v_service_key
    FROM vault.decrypted_secrets
    WHERE name = 'supabase_service_role_key'
    LIMIT 1;

    IF v_service_key IS NULL THEN
      RAISE WARNING 'trg_notify_new_message_email: vault key missing';
      INSERT INTO public.admin_signals (signal_type, severity, entity_type, entity_id, metadata)
      VALUES ('notification_delivery_failed', 'critical', 'message', NEW.id,
        jsonb_build_object('phase','email','sqlerrm','vault_key_missing','conversation_id', NEW.conversation_id));
      RETURN NEW;
    END IF;

    PERFORM net.http_post(
      url := v_url,
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'Authorization', 'Bearer ' || v_service_key
      ),
      body := jsonb_build_object(
        'message_id', NEW.id,
        'conversation_id', NEW.conversation_id,
        'sender_id', NEW.sender_id,
        'content', NEW.content,
        'is_system', NEW.is_system
      )
    );
  EXCEPTION WHEN OTHERS THEN
    v_err := SQLERRM;
    RAISE WARNING 'trg_notify_new_message_email msg=% err=%', NEW.id, v_err;
    BEGIN
      INSERT INTO public.admin_signals (signal_type, severity, entity_type, entity_id, metadata)
      VALUES ('notification_delivery_failed', 'critical', 'message', NEW.id,
        jsonb_build_object('phase','email','sqlerrm', v_err, 'conversation_id', NEW.conversation_id));
    EXCEPTION WHEN OTHERS THEN NULL;
    END;
  END;

  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.push_enqueue_on_message()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_owner uuid;
  v_sitter uuid;
  v_recipient uuid;
BEGIN
  BEGIN
    -- Evenement autoritaire : message humain, non masque, avec expediteur.
    IF NEW.is_system IS TRUE OR NEW.moderation_hidden_at IS NOT NULL
       OR NEW.sender_id IS NULL THEN
      RETURN NEW;
    END IF;
    -- entmsg1_conversation_je_peux : l'offre d'aide a son propre push
    -- (push_enqueue_on_mission_response).
    IF coalesce(NEW.metadata ->> 'kind', '') = 'mission_offer' THEN
      RETURN NEW;
    END IF;

    SELECT c.owner_id, c.sitter_id INTO v_owner, v_sitter
    FROM public.conversations c
    WHERE c.id = NEW.conversation_id;

    IF v_owner IS NULL OR v_sitter IS NULL THEN
      RETURN NEW;
    END IF;

    -- L'expediteur doit etre participant, le destinataire n'est jamais lui-meme.
    IF NEW.sender_id = v_owner THEN
      v_recipient := v_sitter;
    ELSIF NEW.sender_id = v_sitter THEN
      v_recipient := v_owner;
    ELSE
      RETURN NEW;
    END IF;

    IF v_recipient = NEW.sender_id THEN
      RETURN NEW;
    END IF;

    -- Cooldown 5 minutes par conversation, protege de la concurrence par un
    -- verrou consultatif transactionnel : deux messages simultanes ne peuvent
    -- pas produire deux notifications.
    IF NOT pg_try_advisory_xact_lock(
         hashtextextended('push_msg:' || v_recipient::text || ':' || NEW.conversation_id::text, 0)
       ) THEN
      RETURN NEW;
    END IF;

    IF EXISTS (
      SELECT 1 FROM public.push_delivery_jobs j
      WHERE j.user_id = v_recipient
        AND j.event_kind = 'message'
        AND j.context_id = NEW.conversation_id
        AND j.created_at > now() - interval '5 minutes'
    ) THEN
      RETURN NEW;
    END IF;

    INSERT INTO public.push_delivery_jobs (subscription_id, user_id, event_kind, source_id, context_id)
    SELECT s.id, v_recipient, 'message', NEW.id, NEW.conversation_id
    FROM public.push_subscriptions s
    WHERE s.user_id = v_recipient AND s.enabled AND s.opt_in_messages
    ON CONFLICT (subscription_id, event_kind, source_id) DO NOTHING;

  EXCEPTION WHEN OTHERS THEN
    -- Fail-open strict : un message ne doit jamais echouer a cause du push.
    RAISE WARNING 'push_enqueue_on_message error %', SQLSTATE;
  END;

  RETURN NEW;
END;
$function$;

-- 3. L'alerte de la réponse mène au fil ------------------------------------
CREATE OR REPLACE FUNCTION public.notify_new_mission_response()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_mission_title text;
  v_mission_owner uuid;
  v_mission_slug text;
  v_mission_category text;
  v_link text;
  v_reactivated boolean := false;
  v_idem text;
  v_responder_name text;
  v_responder_avatar text;
  v_owner_email text;
  v_service_key text;
  v_preview text;
  v_err text;
  v_responders jsonb := '[]'::jsonb;
BEGIN
  IF TG_OP = 'UPDATE' THEN
    IF NOT (OLD.status = 'withdrawn'::small_mission_response_status
            AND NEW.status = 'pending'::small_mission_response_status) THEN
      RETURN NEW;
    END IF;
    v_reactivated := true;
  END IF;

  SELECT m.title, m.user_id, m.slug, m.category::text
    INTO v_mission_title, v_mission_owner, v_mission_slug, v_mission_category
  FROM public.small_missions m WHERE m.id = NEW.mission_id;

  IF v_mission_owner IS NULL OR v_mission_owner = NEW.responder_id THEN
    RETURN NEW;
  END IF;

  -- entmsg1_conversation_je_peux : la réponse ouvre un fil, l'alerte y mène.
  v_link := CASE
    WHEN NEW.conversation_id IS NOT NULL THEN '/messages/' || NEW.conversation_id::text
    ELSE public.mission_link_for(NEW.mission_id, v_mission_slug, v_mission_category)
  END;

  SELECT p.first_name, p.avatar_url INTO v_responder_name, v_responder_avatar
  FROM public.profiles p WHERE p.id = NEW.responder_id;

  v_preview := left(coalesce(NEW.message, ''), 220);

  BEGIN
    INSERT INTO public.notifications (user_id, type, title, body, link, actor_name, actor_avatar_url)
    VALUES (
      v_mission_owner,
      'mission_response_received',
      CASE WHEN v_mission_category = 'projet' THEN 'Nouvelle candidature à votre projet'
           ELSE 'Nouvelle réponse à votre coup de main' END,
      coalesce(v_responder_name, 'Un membre')
        || CASE WHEN v_reactivated THEN ' vous propose à nouveau son aide pour « ' ELSE ' vous propose son aide pour « ' END
        || coalesce(v_mission_title, 'votre annonce') || ' ».',
      v_link,
      v_responder_name,
      v_responder_avatar
    );
  EXCEPTION WHEN OTHERS THEN
    v_err := SQLERRM;
    RAISE WARNING 'notify_new_mission_response[inapp] resp=% err=%', NEW.id, v_err;
    BEGIN
      INSERT INTO public.admin_signals (signal_type, severity, entity_type, entity_id, metadata)
      VALUES ('notification_delivery_failed', 'critical', 'mission_response', NEW.id,
        jsonb_build_object('phase','in_app','sqlerrm', v_err, 'owner_id', v_mission_owner));
    EXCEPTION WHEN OTHERS THEN NULL;
    END;
  END;

  BEGIN
    SELECT p.email INTO v_owner_email FROM public.profiles p WHERE p.id = v_mission_owner;
    IF v_owner_email IS NULL OR v_owner_email = '' THEN
      RETURN NEW;
    END IF;

    SELECT decrypted_secret INTO v_service_key
    FROM vault.decrypted_secrets
    WHERE name = 'supabase_service_role_key' LIMIT 1;
    IF v_service_key IS NULL THEN
      RETURN NEW;
    END IF;

    v_idem := 'mission-response-received-' || NEW.id::text
      || CASE WHEN v_reactivated
              THEN '-r' || to_char(now() AT TIME ZONE 'Europe/Paris', 'YYYYMMDD')
              ELSE '' END;

    -- Lot E17 : chaque répondant en attente, avec son bouton « Choisir ».
    BEGIN
      v_responders := coalesce(public.mission_pending_responders(NEW.mission_id), '[]'::jsonb);
    EXCEPTION WHEN OTHERS THEN
      v_responders := '[]'::jsonb;
      RAISE WARNING 'notify_new_mission_response[responders] resp=% err=%', NEW.id, SQLERRM;
    END;

    PERFORM net.http_post(
      url := 'https://erhccyqevdyevpyctsjj.supabase.co/functions/v1/send-transactional-email',
      headers := jsonb_build_object(
        'Content-Type','application/json',
        'Authorization','Bearer ' || v_service_key
      ),
      body := jsonb_build_object(
        'templateName', 'mission-response-received',
        'recipientEmail', v_owner_email,
        'idempotencyKey', v_idem,
        'templateData', jsonb_build_object(
          'responderFirstName', coalesce(v_responder_name, 'Un membre'),
          'missionTitle', coalesce(v_mission_title, 'votre annonce'),
          'missionId', NEW.mission_id,
          'conversationId', NEW.conversation_id,
          'messagePreview', v_preview,
          'responders', v_responders
        ),
        'metadata', jsonb_build_object('mission_id', NEW.mission_id, 'response_id', NEW.id,
          'reactivated', v_reactivated, 'conversation_id', NEW.conversation_id)
      )
    );
  EXCEPTION WHEN OTHERS THEN
    v_err := SQLERRM;
    RAISE WARNING 'notify_new_mission_response[email] resp=% err=%', NEW.id, v_err;
  END;

  RETURN NEW;
END;
$function$;

-- 4. Le choix : une ligne neutre, un merci aux autres ----------------------
CREATE OR REPLACE FUNCTION public.accept_mission_response(p_response_id uuid, p_decline_others boolean DEFAULT false)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  -- entmsg1_conversation_je_peux
  v_me uuid := auth.uid();
  v_mission_id uuid;
  v_owner_id uuid;
  v_mission_status small_mission_status;
  v_mission_title text;
  v_responder_id uuid;
  v_resp_status small_mission_response_status;
  v_conv_id uuid;
  v_declined_ids uuid[] := ARRAY[]::uuid[];
  v_declined_count int := 0;
  v_owner_name text;
  v_helper_name text;
  v_title text;
  d record;
BEGIN
  IF v_me IS NULL THEN
    RAISE EXCEPTION 'not_authenticated' USING ERRCODE = '42501';
  END IF;

  SELECT r.mission_id, r.responder_id, r.status,
         m.user_id, m.status, m.title
    INTO v_mission_id, v_responder_id, v_resp_status,
         v_owner_id, v_mission_status, v_mission_title
  FROM public.small_mission_responses r
  JOIN public.small_missions m ON m.id = r.mission_id
  WHERE r.id = p_response_id;

  IF v_mission_id IS NULL THEN
    RAISE EXCEPTION 'response_not_found' USING ERRCODE = 'P0002';
  END IF;

  IF v_owner_id <> v_me THEN
    RAISE EXCEPTION 'not_mission_owner' USING ERRCODE = '42501';
  END IF;

  IF v_resp_status <> 'pending' THEN
    RAISE EXCEPTION 'response_not_pending: %', v_resp_status USING ERRCODE = '22023';
  END IF;

  IF v_mission_status NOT IN ('open', 'in_progress') THEN
    RAISE EXCEPTION 'mission_closed: %', v_mission_status USING ERRCODE = '22023';
  END IF;

  UPDATE public.small_mission_responses
     SET status = 'accepted', accepted_at = now()
   WHERE id = p_response_id;

  IF v_mission_status = 'open' THEN
    UPDATE public.small_missions
       SET status = 'in_progress', updated_at = now()
     WHERE id = v_mission_id;
  END IF;

  IF p_decline_others THEN
    WITH decl AS (
      UPDATE public.small_mission_responses
         SET status = 'declined'
       WHERE mission_id = v_mission_id
         AND id <> p_response_id
         AND status = 'pending'
       RETURNING responder_id
    )
    SELECT array_agg(responder_id), count(*) INTO v_declined_ids, v_declined_count FROM decl;
    v_declined_ids := COALESCE(v_declined_ids, ARRAY[]::uuid[]);
  END IF;

  v_conv_id := public.get_or_create_conversation(
    p_other_user_id := v_responder_id,
    p_context_type  := 'mission_help'::conversation_context,
    p_sit_id        := NULL,
    p_small_mission_id := v_mission_id
  );

  SELECT nullif(initcap(split_part(btrim(coalesce(first_name, '')), ' ', 1)), '')
    INTO v_owner_name FROM public.profiles WHERE id = v_owner_id;
  SELECT nullif(initcap(split_part(btrim(coalesce(first_name, '')), ' ', 1)), '')
    INTO v_helper_name FROM public.profiles WHERE id = v_responder_id;
  v_title := COALESCE(nullif(btrim(v_mission_title), ''), 'ce coup de main');

  -- Ligne neutre lue par les deux, jamais un message au nom de l'auteur.
  IF v_conv_id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM public.messages
     WHERE conversation_id = v_conv_id
       AND is_system = true
       AND (content LIKE 'Personne retenue pour%' OR metadata ->> 'kind' = 'mission_chosen')
  ) THEN
    INSERT INTO public.messages (conversation_id, sender_id, content, is_system, metadata)
    VALUES (
      v_conv_id, v_me,
      COALESCE(v_owner_name, 'L''auteur du besoin') || ' a choisi '
        || COALESCE(v_helper_name, 'cette personne') || ' pour « ' || v_title
        || ' ». Convenez ensemble du jour et du lieu.',
      true,
      jsonb_build_object('kind', 'mission_chosen', 'response_id', p_response_id)
    );
  END IF;

  -- Un merci dans le fil de chaque personne écartée.
  IF v_declined_count > 0 THEN
    FOR d IN
      SELECT DISTINCT c.id AS conv_id
        FROM public.conversations c
       WHERE c.small_mission_id = v_mission_id
         AND c.owner_id = v_owner_id
         AND c.sitter_id = ANY (v_declined_ids)
    LOOP
      INSERT INTO public.messages (conversation_id, sender_id, content, is_system, metadata)
      VALUES (
        d.conv_id, v_me,
        COALESCE(v_owner_name, 'L''auteur du besoin') || ' a choisi une autre personne pour « '
          || v_title || ' ». Merci pour votre proposition.',
        true,
        jsonb_build_object('kind', 'mission_declined', 'mission_id', v_mission_id)
      );
    END LOOP;
  END IF;

  RETURN jsonb_build_object(
    'success', true,
    'response_id', p_response_id,
    'mission_id', v_mission_id,
    'conversation_id', v_conv_id,
    'declined_count', v_declined_count,
    'declined_responder_ids', to_jsonb(v_declined_ids)
  );
END;
$function$;

-- 5. Le choix par email n'écrit plus au nom de l'auteur --------------------
CREATE OR REPLACE FUNCTION public.consume_mission_choose_token(p_token text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  -- entmsg1_conversation_je_peux
  t record;
  v_owner uuid;
  v_response uuid;
  v_result jsonb;
  v_category text;
  v_conv uuid;
BEGIN
  SELECT * INTO t FROM public.mission_action_tokens WHERE token = p_token AND action = 'choose' FOR UPDATE;
  IF NOT FOUND THEN RETURN jsonb_build_object('ok', false, 'reason', 'invalid'); END IF;
  IF t.used_at IS NOT NULL THEN RETURN jsonb_build_object('ok', false, 'reason', 'already_used'); END IF;
  IF t.expires_at <= now() THEN RETURN jsonb_build_object('ok', false, 'reason', 'expired'); END IF;
  SELECT user_id, category::text INTO v_owner, v_category FROM public.small_missions WHERE id = t.mission_id;
  SELECT id INTO v_response FROM public.small_mission_responses
   WHERE mission_id = t.mission_id AND responder_id = t.helper_id AND status = 'pending';
  IF v_owner IS NULL OR v_response IS NULL THEN RETURN jsonb_build_object('ok', false, 'reason', 'mission_closed'); END IF;

  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_owner, 'role', 'authenticated')::text, true);
  PERFORM set_config('request.jwt.claim.sub', v_owner::text, true);
  -- Lot E17 : comme la page du besoin, le choix écarte les autres réponses en
  -- attente ; un projet garde les autres candidatures. La ligne du choix est
  -- écrite par accept_mission_response, aucun message au nom de l'auteur.
  v_result := public.accept_mission_response(v_response, coalesce(v_category, '') <> 'projet');
  UPDATE public.mission_action_tokens SET used_at = now() WHERE id = t.id;

  v_conv := nullif(v_result ->> 'conversation_id', '')::uuid;

  RETURN jsonb_build_object('ok', true, 'mission_id', t.mission_id, 'response_id', v_response,
    'owner_id', v_owner, 'helper_id', t.helper_id, 'conversation_id', v_conv,
    'declined_responder_ids', coalesce(v_result -> 'declined_responder_ids', '[]'::jsonb),
    'accept', v_result);
EXCEPTION WHEN OTHERS THEN
  RETURN jsonb_build_object('ok', false, 'reason', 'error', 'detail', SQLERRM);
END;
$function$;

-- 6. Rattrapage : le message d'offre dans les fils existants ---------------
DO $$
DECLARE
  r record;
  v_conv uuid;
BEGIN
  FOR r IN
    SELECT resp.id, resp.mission_id, resp.responder_id, resp.message, resp.created_at,
           resp.conversation_id, m.user_id AS owner_id
      FROM public.small_mission_responses resp
      JOIN public.small_missions m ON m.id = resp.mission_id
     WHERE resp.status IN ('pending'::small_mission_response_status, 'accepted'::small_mission_response_status)
       AND m.status IN ('open'::small_mission_status, 'in_progress'::small_mission_status, 'completed'::small_mission_status)
       AND m.user_id IS DISTINCT FROM resp.responder_id
       AND nullif(btrim(coalesce(resp.message, '')), '') IS NOT NULL
  LOOP
   BEGIN
    v_conv := r.conversation_id;
    IF v_conv IS NULL THEN
      SELECT c.id INTO v_conv FROM public.conversations c
       WHERE c.small_mission_id = r.mission_id
         AND ((c.owner_id = r.owner_id AND c.sitter_id = r.responder_id)
           OR (c.owner_id = r.responder_id AND c.sitter_id = r.owner_id))
       ORDER BY c.last_message_at DESC NULLS LAST
       LIMIT 1;
    END IF;
    IF v_conv IS NULL THEN
      INSERT INTO public.conversations (owner_id, sitter_id, small_mission_id, context_type, created_at, updated_at)
      VALUES (r.owner_id, r.responder_id, r.mission_id, 'mission_help'::conversation_context, r.created_at, r.created_at)
      RETURNING id INTO v_conv;
    END IF;

    IF NOT EXISTS (
      SELECT 1 FROM public.messages
       WHERE conversation_id = v_conv AND metadata ->> 'kind' = 'mission_offer'
    ) THEN
      INSERT INTO public.messages (conversation_id, sender_id, content, metadata, created_at, read_at)
      VALUES (v_conv, r.responder_id, btrim(r.message),
        jsonb_build_object('kind', 'mission_offer', 'response_id', r.id, 'backfill', true),
        r.created_at, now());
    END IF;

    -- update_conversation_on_message a posé la date du message rattrapé :
    -- le fil reprend la date de son dernier message.
    UPDATE public.conversations c
       SET last_message_at = sub.last_at, first_message_sent = true
      FROM (SELECT max(created_at) AS last_at FROM public.messages
             WHERE conversation_id = v_conv AND coalesce(is_system, false) = false) sub
     WHERE c.id = v_conv;

    IF r.conversation_id IS NULL THEN
      -- Champ réservé au répondant par les garde-fous : écriture en son nom.
      PERFORM set_config('request.jwt.claims', json_build_object('sub', r.responder_id, 'role', 'authenticated')::text, true);
      PERFORM set_config('request.jwt.claim.sub', r.responder_id::text, true);
      UPDATE public.small_mission_responses SET conversation_id = v_conv WHERE id = r.id AND conversation_id IS NULL;
    END IF;
   EXCEPTION WHEN OTHERS THEN
    -- Un compte bloqué ou un message refusé n'arrête pas le rattrapage.
    RAISE WARNING 'entmsg1 rattrapage resp=% err=%', r.id, SQLERRM;
   END;
  END LOOP;
  PERFORM set_config('request.jwt.claims', '', true);
  PERFORM set_config('request.jwt.claim.sub', '', true);
END;
$$;
