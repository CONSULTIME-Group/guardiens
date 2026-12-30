-- Lot PER4 (30/12/2026) : un groupe est « à définir » ou « défini », on entre directement, et ses emails.
-- Règles validées par Jérémie le 30/12, de 12 h 56 à 13 h 03. Maquettes : https://claude.ai/artifact/RTWq8PfcRAumzvxupD4jHp, version 18.
-- Rejouable. Marqueur : per4_groupe. Tout reste derrière le drapeau « perrons », éteint. Aucune tâche planifiée n'est créée.

-- ------------------------------------------------------------------ colonnes
ALTER TABLE public.perrons ADD COLUMN IF NOT EXISTS asked_at timestamptz;
ALTER TABLE public.perrons ADD COLUMN IF NOT EXISTS no_day_at timestamptz;
ALTER TABLE public.perron_members ADD COLUMN IF NOT EXISTS nudged_at timestamptz;
ALTER TABLE public.perron_members ADD COLUMN IF NOT EXISTS mailed_at timestamptz;
-- Qui a arrêté les rappels des groupes. Les emails où il faut agir, et ceux du rendez-vous, continuent.
CREATE TABLE IF NOT EXISTS public.perron_mail_stops (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.perron_mail_stops ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.perron_mail_stops FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.perron_mail_stops TO service_role;

-- Un nouveau tour de question : le groupe s'ouvre, se rouvre, ou change de mois.
CREATE OR REPLACE FUNCTION public.perron_new_round() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per4_groupe
BEGIN
  IF NEW.status = 'open' AND (OLD.status <> 'open' OR NEW.month <> OLD.month) THEN
    NEW.asked_at := now();
    NEW.no_day_at := NULL;
    UPDATE public.perron_members SET nudged_at = NULL WHERE perron_id = NEW.id AND nudged_at IS NOT NULL;
  END IF;
  RETURN NEW;
END $fn$;
DROP TRIGGER IF EXISTS trg_perron_new_round ON public.perrons;
CREATE TRIGGER trg_perron_new_round BEFORE UPDATE OF status, month ON public.perrons FOR EACH ROW EXECUTE FUNCTION public.perron_new_round();

-- ------------------------------------------------------------------ les emails du groupe
CREATE OR REPLACE FUNCTION public.perron_hour_label(p_at timestamptz) RETURNS text
LANGUAGE sql STABLE SET search_path = public AS $fn$
  -- per4_groupe : « 9 h 30 »
  SELECT extract(hour FROM t)::int || ' h' || CASE WHEN extract(minute FROM t)::int = 0 THEN '' ELSE ' ' || lpad(extract(minute FROM t)::int::text, 2, '0') END
  FROM (SELECT p_at AT TIME ZONE 'Europe/Paris' AS t) x;
$fn$;

-- Un email, une personne. La base donne les faits, le gabarit écrit les phrases. Les rappels ont leur propre arrêt.
CREATE OR REPLACE FUNCTION public.perron_mail(p_perron uuid, p_kind text, p_user uuid, p_extra jsonb DEFAULT '{}'::jsonb) RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per4_groupe
DECLARE v_p public.perrons%ROWTYPE; v_o public.outings%ROWTYPE; v_email text; v_name text; v_key text; v_n integer := 0;
  v_news boolean := p_kind IN ('remind', 'messages', 'closing');
BEGIN
  IF (SELECT count(*) FROM public.feature_flags WHERE key IN ('perrons', 'sorties_emails') AND enabled) < 2 THEN RETURN 0; END IF;
  IF v_news AND EXISTS (SELECT 1 FROM public.perron_mail_stops WHERE user_id = p_user) THEN RETURN 0; END IF;
  SELECT * INTO v_p FROM public.perrons WHERE id = p_perron;
  IF NOT FOUND THEN RETURN 0; END IF;
  SELECT u.email, nullif(btrim(p.first_name), '') INTO v_email, v_name FROM auth.users u JOIN public.profiles p ON p.id = u.id WHERE u.id = p_user AND coalesce(p.account_status, 'active') = 'active';
  IF coalesce(v_email, '') = '' THEN RETURN 0; END IF;
  SELECT * INTO v_o FROM public.outings WHERE id = v_p.outing_id;
  v_key := 'group-' || p_kind || '-' || p_perron::text || '-' || p_user::text || '-' || to_char(now(), 'YYYYMMDDHH24MI');
  INSERT INTO public.email_deferred_queue (template_name, recipient_email, template_data, idempotency_key, defer_reason, scheduled_for)
  SELECT CASE WHEN v_news THEN 'group-news' ELSE 'group-update' END, v_email, jsonb_strip_nulls(jsonb_build_object(
      'kind', p_kind, 'firstName', v_name, 'link', 'https://guardiens.fr/perron/' || v_p.slug,
      'activity', v_p.activity, 'title', public.perron_title(v_p), 'month', to_char(v_p.month, 'YYYY-MM'), 'place', public.perron_place(v_p.scope, v_p.place_label),
      'people', (SELECT coalesce(jsonb_agg(jsonb_build_object('firstName', x.first_name, 'avatarUrl', x.avatar_url, 'captain', x.id = v_p.captain_id) ORDER BY (x.id = v_p.captain_id) DESC NULLS LAST, x.joined_at), '[]'::jsonb)
                 FROM (SELECT pr.id, nullif(btrim(pr.first_name), '') AS first_name, nullif(btrim(pr.avatar_url), '') AS avatar_url, m.joined_at
                       FROM public.perron_members m JOIN public.profiles pr ON pr.id = m.user_id
                       WHERE m.perron_id = p_perron AND m.status = 'in' AND m.user_id <> p_user AND NOT public.members_blocked(p_user, m.user_id)
                         AND (v_o.id IS NULL OR m.user_id = v_o.organizer_id OR EXISTS (SELECT 1 FROM public.outing_attendees a WHERE a.outing_id = v_o.id AND a.user_id = m.user_id AND a.status = 'going'))
                       ORDER BY m.joined_at LIMIT 5) x),
      'outing', CASE WHEN v_o.id IS NOT NULL THEN jsonb_build_object('when', public.outing_when_label(v_o.starts_at), 'day', extract(day FROM v_o.starts_at AT TIME ZONE 'Europe/Paris')::int,
        'date', to_char(v_o.starts_at AT TIME ZONE 'Europe/Paris', 'YYYY-MM-DD'), 'hour', public.perron_hour_label(v_o.starts_at), 'place', v_o.place_label, 'city', v_o.city,
        'left', greatest(0, v_o.capacity - v_o.reserved - (SELECT count(*) FROM public.outing_attendees a WHERE a.outing_id = v_o.id AND a.status = 'going'))) END)
      || coalesce(p_extra, '{}'::jsonb)), v_key, 'group_' || p_kind, now()
  WHERE NOT EXISTS (SELECT 1 FROM public.email_deferred_queue q WHERE q.idempotency_key = v_key);
  GET DIAGNOSTICS v_n = ROW_COUNT;
  RETURN v_n;
EXCEPTION WHEN OTHERS THEN
  RETURN 0; -- l'email ne bloque jamais un geste
END $fn$;

-- Les jours que les autres ont donnés, quatre au plus.
CREATE OR REPLACE FUNCTION public.perron_other_days(p_perron uuid, p_user uuid) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  -- per4_groupe
  SELECT coalesce(jsonb_agg(jsonb_build_object('day', x.day, 'names', x.names) ORDER BY x.day), '[]'::jsonb) FROM (
    SELECT v.day, jsonb_agg(coalesce(nullif(btrim(p.first_name), ''), 'Un membre') ORDER BY p.first_name) AS names
    FROM public.perron_day_votes v JOIN public.profiles p ON p.id = v.user_id
    WHERE v.perron_id = p_perron AND v.user_id <> p_user AND public.perron_in(p_perron, v.user_id) AND NOT public.members_blocked(p_user, v.user_id) AND v.day > (now() AT TIME ZONE 'Europe/Paris')::date
    GROUP BY v.day ORDER BY count(*) DESC, v.day LIMIT 4) x;
$fn$;

-- La cloche, puis l'email quand il faut agir ou quand le rendez-vous change.
CREATE OR REPLACE FUNCTION public.perron_notify(p_perron uuid, p_type text, p_title text, p_body text, p_except uuid DEFAULT NULL, p_only uuid DEFAULT NULL)
RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per1_perron
-- per3_groupe : à l'écran on dit « groupe » ; les titres écrits par perrons_tick suivent ici.
-- per4_groupe : l'email part d'ici, pour les seuls types qui en demandent un.
DECLARE v_slug text; v_count integer := 0; v_kind text; v_title text := replace(p_title, 'Le perron ', 'Le groupe '); v_to record;
BEGIN
  SELECT slug INTO v_slug FROM public.perrons WHERE id = p_perron;
  v_kind := CASE p_type WHEN 'perron_open' THEN 'formed' WHEN 'perron_no_day' THEN 'no_day' WHEN 'perron_captain_offer' THEN 'offer' WHEN 'perron_dated' THEN 'dated'
    WHEN 'perron_relay' THEN 'relay' WHEN 'perron_alone' THEN 'alone' WHEN 'perron_nudge' THEN 'remind' WHEN 'perron_closing' THEN CASE WHEN p_title LIKE '%demain soir%' THEN NULL ELSE 'closing' END END;
  FOR v_to IN SELECT m.user_id AS id FROM public.perron_members m WHERE p_only IS NULL AND m.perron_id = p_perron AND m.status = 'in' AND m.user_id IS DISTINCT FROM p_except
              UNION SELECT p_only WHERE p_only IS NOT NULL LOOP
    INSERT INTO public.notifications (user_id, type, title, body, link)
    VALUES (v_to.id, p_type, v_title, replace(p_body, 'autres perrons ouverts', 'autres groupes ouverts'), '/perron/' || v_slug);
    v_count := v_count + 1;
    -- Le brassard libre ne concerne que les personnes inscrites.
    IF v_kind IS NOT NULL AND (v_kind <> 'relay' OR EXISTS (SELECT 1 FROM public.perrons p JOIN public.outing_attendees a ON a.outing_id = p.outing_id AND a.user_id = v_to.id AND a.status = 'going' WHERE p.id = p_perron)) THEN
      PERFORM public.perron_mail(p_perron, v_kind, v_to.id, jsonb_build_object('headline', v_title)
        || CASE WHEN v_kind IN ('no_day', 'remind') THEN jsonb_build_object('days', public.perron_other_days(p_perron, v_to.id)) ELSE '{}'::jsonb END
        || CASE WHEN v_kind = 'offer' THEN jsonb_build_object('voted', p_title NOT LIKE 'Le brassard%') ELSE '{}'::jsonb END
        || CASE WHEN v_kind IN ('dated', 'relay') THEN jsonb_build_object('going', EXISTS (SELECT 1 FROM public.perrons p JOIN public.outing_attendees a ON a.outing_id = p.outing_id AND a.user_id = v_to.id AND a.status = 'going' WHERE p.id = p_perron)) ELSE '{}'::jsonb END
        || CASE WHEN v_kind = 'closing' THEN (SELECT jsonb_build_object('closes', to_char(public.perron_closes_on(p.month), 'YYYY-MM-DD'), 'canPostpone', p.postponed < 2) FROM public.perrons p WHERE p.id = p_perron) ELSE '{}'::jsonb END);
    END IF;
  END LOOP;
  RETURN v_count;
EXCEPTION WHEN OTHERS THEN
  RETURN 0; -- la cloche ne bloque jamais un geste
END $fn$;

-- Arrêter ou reprendre les rappels des groupes, depuis le groupe ou depuis l'email (jeton, sans connexion).
CREATE OR REPLACE FUNCTION public.group_news_set(p_enabled boolean DEFAULT NULL) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per4_groupe : sans valeur, on lit le réglage.
BEGIN
  IF auth.uid() IS NULL THEN RETURN NULL; END IF;
  IF p_enabled THEN DELETE FROM public.perron_mail_stops WHERE user_id = auth.uid();
  ELSIF NOT p_enabled THEN INSERT INTO public.perron_mail_stops (user_id) VALUES (auth.uid()) ON CONFLICT DO NOTHING;
  END IF;
  RETURN NOT EXISTS (SELECT 1 FROM public.perron_mail_stops WHERE user_id = auth.uid());
END $fn$;
CREATE OR REPLACE FUNCTION public.group_news_set_by_token(p_token text, p_enabled boolean) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per4_groupe
DECLARE v_user uuid;
BEGIN
  IF p_token IS NULL OR length(p_token) < 32 OR p_enabled IS NULL THEN RETURN jsonb_build_object('ok', false); END IF;
  SELECT p.id INTO v_user FROM public.email_unsubscribe_tokens t JOIN public.profiles p ON lower(p.email) = lower(t.email) WHERE t.token = p_token LIMIT 1;
  IF v_user IS NULL THEN RETURN jsonb_build_object('ok', false); END IF;
  IF p_enabled THEN DELETE FROM public.perron_mail_stops WHERE user_id = v_user;
  ELSE INSERT INTO public.perron_mail_stops (user_id) VALUES (v_user) ON CONFLICT DO NOTHING;
  END IF;
  RETURN jsonb_build_object('ok', true);
END $fn$;

-- ------------------------------------------------------------------ entrer
CREATE OR REPLACE FUNCTION public.perron_open(p_perron uuid, p_now timestamptz) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per1_perron
-- per4_groupe : la personne qui vient de dire oui est déjà à l'écran, seules les autres sont prévenues.
DECLARE v_p public.perrons%ROWTYPE;
BEGIN
  UPDATE public.perrons SET status = 'open', opened_at = coalesce(opened_at, p_now), alone_since = NULL, reminded_at = NULL, updated_at = p_now
   WHERE id = p_perron AND status = 'waiting' RETURNING * INTO v_p;
  IF NOT FOUND THEN RETURN; END IF;
  PERFORM public.perron_notify(p_perron, 'perron_open', 'Votre groupe est formé', public.perron_title(v_p) || ' : dites quels jours vous vont.', auth.uid());
END $fn$;

-- Entrer dans un groupe à définir : un geste suffit. Une fois la date fixée, on prend sa place sur la sortie.
CREATE OR REPLACE FUNCTION public.perron_join(p_perron uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per4_groupe
DECLARE v_me uuid := auth.uid(); v_p public.perrons%ROWTYPE; v_name text;
BEGIN
  IF NOT public.perrons_open_to(v_me) THEN RETURN jsonb_build_object('ok', false, 'reason', 'off'); END IF;
  SELECT * INTO v_p FROM public.perrons WHERE id = p_perron FOR UPDATE;
  IF NOT FOUND OR v_p.hidden_at IS NOT NULL OR public.perron_blocked(p_perron, v_me) THEN RETURN jsonb_build_object('ok', false, 'reason', 'not_found'); END IF;
  IF public.perron_in(p_perron, v_me) THEN RETURN jsonb_build_object('ok', true, 'state', 'already', 'perron', v_p.id, 'slug', v_p.slug); END IF;
  IF v_p.status = 'dated' THEN RETURN jsonb_build_object('ok', false, 'reason', 'dated'); END IF;
  -- L'envie d'une personne seule reste privée : elle ne se rejoint que par le même oui.
  IF v_p.status = 'closed' OR (v_p.status = 'waiting' AND v_p.origin = 'wish' AND v_p.opened_at IS NULL) THEN RETURN jsonb_build_object('ok', false, 'reason', 'not_found'); END IF;
  IF public.perron_seats(p_perron) >= v_p.capacity THEN RETURN jsonb_build_object('ok', false, 'reason', 'full'); END IF;
  IF (SELECT count(*) FROM public.perron_members m JOIN public.perrons p ON p.id = m.perron_id WHERE m.user_id = v_me AND m.status = 'in' AND p.status IN ('waiting', 'open')) >= 6 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'too_many');
  END IF;
  INSERT INTO public.perron_members (perron_id, user_id) VALUES (p_perron, v_me)
  ON CONFLICT (perron_id, user_id) DO UPDATE SET status = 'in', joined_at = now(), captain_ok = true, seats = 1, nudged_at = NULL, updated_at = now();
  IF v_p.status = 'waiting' THEN
    PERFORM public.perron_open(p_perron, now());
  ELSE
    SELECT coalesce(nullif(btrim(first_name), ''), 'Un membre') INTO v_name FROM public.profiles WHERE id = v_me;
    PERFORM public.perron_notify(p_perron, 'perron_joined', v_name || ' vous rejoint', public.perron_title(v_p) || '.', v_me);
  END IF;
  RETURN jsonb_build_object('ok', true, 'state', CASE WHEN v_p.status = 'waiting' THEN 'opened' ELSE 'joined' END, 'perron', v_p.id, 'slug', v_p.slug);
END $fn$;

CREATE OR REPLACE FUNCTION public.perron_say_yes(
  p_category text, p_activity text, p_month date, p_note text DEFAULT NULL, p_destination text DEFAULT NULL,
  p_capacity integer DEFAULT 6, p_public boolean DEFAULT false)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per1_perron
-- per4_groupe : un groupe à définir s'ouvre d'un oui ; une sortie déjà définie se propose, avec ses places restantes.
DECLARE
  v_me uuid := auth.uid();
  v_today date := (now() AT TIME ZONE 'Europe/Paris')::date;
  v_month date := date_trunc('month', p_month)::date;
  v_note text := CASE WHEN p_activity = 'autre' THEN nullif(btrim(regexp_replace(coalesce(p_note, ''), '\s+', ' ', 'g')), '') END;
  v_dest text := nullif(btrim(regexp_replace(coalesce(p_destination, ''), '\s+', ' ', 'g')), '');
  v_scope text;
  v_lat numeric; v_lng numeric; v_city text;
  v_id uuid := gen_random_uuid();
  v_found public.perrons%ROWTYPE;
  v_label text;
  v_dated jsonb;
BEGIN
  IF NOT public.perrons_open_to(v_me) THEN RETURN jsonb_build_object('ok', false, 'reason', 'off'); END IF;
  v_label := public.perron_activity_label(p_activity, v_note);
  IF v_label IS NULL OR (v_note IS NOT NULL AND char_length(v_note) NOT BETWEEN 2 AND 40)
     OR p_category IS NULL OR p_category NOT IN ('jeux', 'balades', 'chiens', 'velo', 'jardin', 'repas', 'culture', 'ateliers', 'autre') THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'activity');
  END IF;
  IF v_month IS NULL OR v_month < date_trunc('month', v_today)::date OR v_month > (date_trunc('month', v_today) + interval '6 months')::date
     OR public.perron_closes_on(v_month) < v_today + 7 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'month');
  END IF;
  IF p_capacity IS NULL OR p_capacity NOT BETWEEN 2 AND 20 THEN RETURN jsonb_build_object('ok', false, 'reason', 'capacity'); END IF;
  IF v_dest IS NOT NULL AND char_length(v_dest) NOT BETWEEN 2 AND 80 THEN RETURN jsonb_build_object('ok', false, 'reason', 'place'); END IF;
  IF public.perron_child_care(v_note) OR public.perron_child_care(v_dest) THEN RETURN jsonb_build_object('ok', false, 'reason', 'child_care'); END IF;

  SELECT round(p.latitude::numeric, 2), round(p.longitude::numeric, 2), nullif(btrim(p.city), '') INTO v_lat, v_lng, v_city FROM public.profiles p WHERE p.id = v_me;
  v_scope := CASE WHEN v_dest IS NULL THEN 'near' ELSE 'destination' END;
  IF v_scope = 'near' AND (v_lat IS NULL OR v_lng IS NULL OR v_city IS NULL) THEN RETURN jsonb_build_object('ok', false, 'reason', 'no_place'); END IF;

  -- Deux « Ça me dit » au même instant se retrouvent : un seul passage à la fois par activité et par mois.
  PERFORM pg_advisory_xact_lock(hashtext('perron:' || p_activity || ':' || v_month::text));

  SELECT p.* INTO v_found FROM public.perrons p JOIN public.perron_members m ON m.perron_id = p.id AND m.user_id = v_me AND m.status = 'in'
   WHERE p.activity = p_activity AND lower(coalesce(p.activity_note, '')) = lower(coalesce(v_note, '')) AND p.month = v_month AND p.scope = v_scope
     AND (v_scope = 'near' OR lower(p.place_label) = lower(v_dest)) AND p.status IN ('waiting', 'open') LIMIT 1;
  IF FOUND THEN RETURN jsonb_build_object('ok', true, 'state', 'already', 'perron', v_found.id, 'slug', v_found.slug); END IF;

  IF (SELECT count(*) FROM public.perron_members m JOIN public.perrons p ON p.id = m.perron_id
       WHERE m.user_id = v_me AND m.status = 'in' AND p.status IN ('waiting', 'open')) >= 6 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'too_many');
  END IF;

  SELECT p.* INTO v_found FROM public.perrons p
   WHERE p.activity = p_activity AND lower(coalesce(p.activity_note, '')) = lower(coalesce(v_note, '')) AND p.month = v_month AND p.scope = v_scope
     AND p.status IN ('waiting', 'open') AND p.hidden_at IS NULL
     AND (CASE WHEN v_scope = 'near' THEN public.outing_distance_km(p.latitude, p.longitude, v_lat, v_lng) <= 30 ELSE lower(p.place_label) = lower(v_dest) END)
     AND public.perron_seats(p.id) < p.capacity
     AND NOT public.perron_blocked(p.id, v_me)
     AND NOT EXISTS (SELECT 1 FROM public.perron_members m WHERE m.perron_id = p.id AND m.user_id = v_me)
     AND NOT EXISTS (SELECT 1 FROM public.perron_requests q WHERE q.perron_id = p.id AND q.user_id = v_me AND q.status = 'later')
   ORDER BY (p.status = 'open') DESC,
            CASE WHEN v_scope = 'near' THEN public.outing_distance_km(p.latitude, p.longitude, v_lat, v_lng) END, p.created_at
   LIMIT 1 FOR UPDATE OF p;

  IF FOUND AND v_found.status = 'waiting' THEN
    -- Deux envies qui se rencontrent : chacune a dit oui, le groupe se forme.
    INSERT INTO public.perron_members (perron_id, user_id) VALUES (v_found.id, v_me);
    PERFORM public.perron_open(v_found.id, now());
    RETURN jsonb_build_object('ok', true, 'state', 'opened', 'perron', v_found.id, 'slug', v_found.slug);
  ELSIF v_found.id IS NOT NULL THEN
    RETURN public.perron_join(v_found.id);
  END IF;

  -- La sortie est déjà définie : on la propose, sauf à qui cherche un autre jour.
  IF coalesce(current_setting('guardiens.other_day', true), '0') <> '1' THEN
    SELECT jsonb_build_object('ok', true, 'state', 'dated', 'perron', p.id, 'slug', p.slug, 'outing', o.id, 'outing_slug', o.slug, 'starts_at', o.starts_at, 'meeting', o.place_label,
        'left', o.capacity - o.reserved - g.n) INTO v_dated
    FROM public.perrons p JOIN public.outings o ON o.id = p.outing_id
    CROSS JOIN LATERAL (SELECT count(*)::integer AS n FROM public.outing_attendees a WHERE a.outing_id = o.id AND a.status = 'going') g
    WHERE p.status = 'dated' AND p.activity = p_activity AND lower(coalesce(p.activity_note, '')) = lower(coalesce(v_note, '')) AND p.month = v_month AND p.scope = v_scope AND p.hidden_at IS NULL
      AND o.status = 'open' AND o.hidden_at IS NULL AND o.starts_at > now() AND o.capacity - o.reserved - g.n > 0
      AND (CASE WHEN v_scope = 'near' THEN public.outing_distance_km(p.latitude, p.longitude, v_lat, v_lng) <= 30 ELSE lower(p.place_label) = lower(v_dest) END)
      AND o.organizer_id <> v_me AND NOT public.perron_blocked(p.id, v_me) AND NOT public.members_blocked(o.organizer_id, v_me)
      AND NOT EXISTS (SELECT 1 FROM public.outing_attendees a WHERE a.outing_id = o.id AND a.user_id = v_me)
    ORDER BY o.starts_at LIMIT 1;
    IF v_dated IS NOT NULL THEN RETURN v_dated; END IF;
  END IF;

  INSERT INTO public.perrons (id, slug, category, activity, activity_note, month, scope, place_label, latitude, longitude, capacity, origin, alone_since)
  VALUES (v_id,
    left(btrim(regexp_replace(lower(translate(v_label || ' ' || coalesce(v_dest, v_city),
      'àâäáãéèêëíìîïóòôöõúùûüçñÀÂÄÁÃÉÈÊËÍÌÎÏÓÒÔÖÕÚÙÛÜÇÑ', 'aaaaaeeeeiiiiooooouuuucnaaaaaeeeeiiiiooooouuuucn')), '[^a-z0-9]+', '-', 'g'), '-'), 60)
      || '-' || substr(replace(v_id::text, '-', ''), 1, 8),
    p_category, p_activity, v_note, v_month, v_scope, left(coalesce(v_dest, v_city), 80),
    CASE WHEN v_scope = 'near' THEN v_lat END, CASE WHEN v_scope = 'near' THEN v_lng END,
    p_capacity, CASE WHEN p_public THEN 'member' ELSE 'wish' END, now())
  RETURNING * INTO v_found;
  INSERT INTO public.perron_members (perron_id, user_id) VALUES (v_id, v_me);
  RETURN jsonb_build_object('ok', true, 'state', 'waiting', 'perron', v_id, 'slug', v_found.slug);
END $fn$;

-- « Un autre jour » : la même envie, à côté de la sortie déjà définie.
CREATE OR REPLACE FUNCTION public.perron_other_day(p_category text, p_activity text, p_month date, p_note text DEFAULT NULL, p_destination text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per4_groupe
DECLARE v_r jsonb;
BEGIN
  PERFORM set_config('guardiens.other_day', '1', true);
  v_r := public.perron_say_yes(p_category, p_activity, p_month, p_note, p_destination);
  PERFORM set_config('guardiens.other_day', '0', true);
  RETURN v_r;
END $fn$;

-- ------------------------------------------------------------------ les jours et le capitaine
-- Dès que tout le monde a donné ses jours, on avance. Sans jour commun, chacun lit les jours des autres, une fois.
CREATE OR REPLACE FUNCTION public.perron_settle(p_perron uuid, p_now timestamptz) RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per4_groupe : interne, le groupe est déjà verrouillé par l'appelant.
DECLARE v_p public.perrons%ROWTYPE; v_user record;
BEGIN
  SELECT * INTO v_p FROM public.perrons WHERE id = p_perron;
  IF v_p.status <> 'open' OR v_p.captain_id IS NOT NULL OR v_p.offered_id IS NOT NULL OR v_p.captain_open_at IS NOT NULL THEN RETURN NULL; END IF;
  IF (SELECT count(DISTINCT v.user_id) FROM public.perron_day_votes v WHERE v.perron_id = p_perron AND public.perron_in(p_perron, v.user_id)) < 2 THEN RETURN NULL; END IF;
  IF EXISTS (SELECT 1 FROM public.perron_best_days(p_perron)) THEN
    PERFORM public.perron_elect(p_perron, p_now);
    RETURN 'captain';
  END IF;
  IF v_p.no_day_at IS NOT NULL THEN RETURN NULL; END IF;
  UPDATE public.perrons SET no_day_at = p_now, updated_at = p_now WHERE id = p_perron;
  PERFORM public.perron_notify(p_perron, 'perron_no_day', 'Vos jours ne se croisent pas encore', public.perron_title(v_p) || ' : un des jours des autres vous irait ?');
  RETURN 'no_day';
END $fn$;

CREATE OR REPLACE FUNCTION public.perron_try_elect(p_perron uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per1_perron
-- per4_groupe : les jours de chacun suffisent ; les voix déjà données départagent.
BEGIN
  IF (SELECT count(*) >= 2 AND bool_and(EXISTS (SELECT 1 FROM public.perron_day_votes d WHERE d.perron_id = p_perron AND d.user_id = m.user_id))
        FROM public.perron_members m WHERE m.perron_id = p_perron AND m.status = 'in') THEN
    PERFORM public.perron_settle(p_perron, now());
  END IF;
END $fn$;

CREATE OR REPLACE FUNCTION public.perron_elect(p_perron uuid, p_now timestamptz) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per4_groupe : pas de capitaine sans jour commun, il n'aurait rien à fixer.
-- per3_groupe : le brassard va à une personne libre le jour qui réunit le plus de monde.
-- per1_perron : interne, le perron est déjà verrouillé par l'appelant.
DECLARE v_p public.perrons%ROWTYPE; v_who uuid; v_votes integer;
BEGIN
  SELECT * INTO v_p FROM public.perrons WHERE id = p_perron;
  IF v_p.status <> 'open' OR v_p.captain_id IS NOT NULL OR v_p.offered_id IS NOT NULL OR v_p.captain_open_at IS NOT NULL THEN RETURN NULL; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.perron_best_days(p_perron)) THEN RETURN NULL; END IF;
  SELECT m.user_id, (SELECT count(*) FROM public.perron_captain_votes v WHERE v.perron_id = p_perron AND v.choice_id = m.user_id AND public.perron_in(p_perron, v.voter_id))
    INTO v_who, v_votes
    FROM public.perron_members m WHERE m.perron_id = p_perron AND m.status = 'in' AND m.captain_ok
     AND (EXISTS (SELECT 1 FROM public.perron_best_days(p_perron) b JOIN public.perron_day_votes v ON v.perron_id = p_perron AND v.day = b.day AND v.user_id = m.user_id))
   ORDER BY 2 DESC, (SELECT count(*) FROM public.perrons q WHERE q.captain_id = m.user_id AND q.outing_id IS NOT NULL), random() LIMIT 1;
  IF v_who IS NULL THEN
    -- Tout le monde a passé son tour : le brassard est à qui le prend.
    UPDATE public.perrons SET captain_open_at = p_now, updated_at = p_now WHERE id = p_perron;
    PERFORM public.perron_notify(p_perron, 'perron_no_captain', 'Le brassard est libre', public.perron_title(v_p) || ' : qui choisit le jour et le lieu ?');
    RETURN NULL;
  END IF;
  UPDATE public.perrons SET offered_id = v_who, offered_at = p_now, updated_at = p_now WHERE id = p_perron;
  PERFORM public.perron_notify(p_perron, 'perron_captain_offer', CASE WHEN v_votes > 0 THEN 'Capitaine, c''est vous ?' ELSE 'Le brassard vous est proposé' END,
    public.perron_title(v_p) || CASE WHEN v_votes > 0 THEN ' : votre groupe vous a choisi. Il reste l''heure et le lieu.' ELSE ' : il reste l''heure et le lieu à donner.' END, NULL, v_who);
  RETURN v_who;
END $fn$;

-- Ma réponse en un envoi : mes jours et, à trois et plus, ma voix. La dernière réponse fait avancer le groupe.
CREATE OR REPLACE FUNCTION public.perron_reply(p_perron uuid, p_days date[], p_vote boolean DEFAULT false, p_choice uuid DEFAULT NULL, p_me_ok boolean DEFAULT true) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per4_groupe
DECLARE v_me uuid := auth.uid(); v_p public.perrons%ROWTYPE;
BEGIN
  IF NOT public.perrons_open_to(v_me) THEN RETURN jsonb_build_object('ok', false, 'reason', 'off'); END IF;
  SELECT * INTO v_p FROM public.perrons WHERE id = p_perron FOR UPDATE;
  IF NOT FOUND OR v_p.status <> 'open' OR NOT public.perron_in(p_perron, v_me) THEN RETURN jsonb_build_object('ok', false, 'reason', 'not_found'); END IF;
  IF p_vote AND p_choice = v_me THEN RETURN jsonb_build_object('ok', false, 'reason', 'self'); END IF;
  IF p_vote AND p_choice IS NOT NULL AND NOT public.perron_in(p_perron, p_choice) THEN RETURN jsonb_build_object('ok', false, 'reason', 'choice'); END IF;
  -- La voix d'abord : les jours, eux, peuvent clore le tour.
  IF p_vote AND v_p.captain_id IS NULL AND v_p.offered_id IS NULL AND v_p.captain_open_at IS NULL THEN
    INSERT INTO public.perron_captain_votes (perron_id, voter_id, choice_id) VALUES (p_perron, v_me, p_choice)
    ON CONFLICT (perron_id, voter_id) DO UPDATE SET choice_id = EXCLUDED.choice_id;
    UPDATE public.perron_members SET captain_ok = coalesce(p_me_ok, true), updated_at = now() WHERE perron_id = p_perron AND user_id = v_me;
  END IF;
  RETURN public.perron_choose_days(p_perron, p_days);
END $fn$;

CREATE OR REPLACE FUNCTION public.perron_fix(p_perron uuid, p_day date, p_time time, p_place_label text, p_latitude numeric DEFAULT NULL, p_longitude numeric DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per1_perron
-- per4_groupe : fixer l'heure et le lieu vaut accord pour la personne à qui le brassard est proposé, ou qui le trouve libre.
-- per3_groupe : le jour va au plus grand nombre, le capitaine tranche entre les jours à égalité.
DECLARE
  v_me uuid := auth.uid(); v_p public.perrons%ROWTYPE; v_seats integer; v_outing uuid; v_slug text; v_title text;
  v_starts timestamptz; v_place text := btrim(coalesce(p_place_label, '')); v_member record; v_lat numeric; v_lng numeric;
BEGIN
  IF NOT public.perrons_open_to(v_me) THEN RETURN jsonb_build_object('ok', false, 'reason', 'off'); END IF;
  SELECT * INTO v_p FROM public.perrons WHERE id = p_perron FOR UPDATE;
  IF NOT FOUND OR v_p.status <> 'open' OR NOT public.perron_in(p_perron, v_me) THEN RETURN jsonb_build_object('ok', false, 'reason', 'not_found'); END IF;
  IF v_p.captain_id IS DISTINCT FROM v_me AND NOT (v_p.captain_id IS NULL AND (v_p.offered_id IS NOT DISTINCT FROM v_me OR v_p.captain_open_at IS NOT NULL)) THEN RETURN jsonb_build_object('ok', false, 'reason', 'not_captain'); END IF;
  IF p_time IS NULL OR char_length(v_place) NOT BETWEEN 2 AND 120 THEN RETURN jsonb_build_object('ok', false, 'reason', 'place'); END IF;
  IF EXISTS (SELECT 1 FROM public.perron_best_days(p_perron)) AND NOT EXISTS (SELECT 1 FROM public.perron_best_days(p_perron) b WHERE b.day = p_day) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'best_day');
  END IF;
  INSERT INTO public.perron_day_votes (perron_id, day, user_id) SELECT p_perron, d.day, v_me FROM public.perron_days d WHERE d.perron_id = p_perron AND d.day = p_day ON CONFLICT DO NOTHING;
  IF (SELECT count(*) FROM public.perron_day_votes v WHERE v.perron_id = p_perron AND v.day = p_day AND public.perron_in(p_perron, v.user_id)) < 2 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'two_needed');
  END IF;
  v_starts := (p_day + p_time) AT TIME ZONE 'Europe/Paris';
  IF v_starts <= now() THEN RETURN jsonb_build_object('ok', false, 'reason', 'day'); END IF;
  -- Le point du secteur : la ville de rattachement, à défaut un point large. Jamais la commune précise d'un membre.
  IF v_p.scope = 'near' THEN
    SELECT c.latitude::numeric, c.longitude::numeric INTO v_lat, v_lng FROM public.seo_city_pages c WHERE c.slug = v_p.town_slug AND c.latitude IS NOT NULL AND public.outing_distance_km(c.latitude::numeric, c.longitude::numeric, v_p.latitude, v_p.longitude) <= 15;
    v_lat := coalesce(v_lat, round(v_p.latitude, 1)); v_lng := coalesce(v_lng, round(v_p.longitude, 1));
  END IF;
  -- Places déjà prises par le capitaine et par ceux qui viennent à deux : les inscrits comptent chacun pour un.
  SELECT greatest(1, coalesce(sum(seats), 0) - count(*) + 1) INTO v_seats FROM public.perron_members m WHERE m.perron_id = p_perron AND m.status = 'in'
    AND EXISTS (SELECT 1 FROM public.perron_day_votes v WHERE v.perron_id = p_perron AND v.day = p_day AND v.user_id = m.user_id);
  v_title := left(public.perron_activity_label(v_p.activity, v_p.activity_note) || ' ' || public.perron_place(v_p.scope, v_p.place_label), 80);
  -- Ni alerte aux gens du coin ni email par personne tant que le groupe n'est pas inscrit.
  PERFORM set_config('guardiens.perron_fix', '1', true);
  INSERT INTO public.outings (organizer_id, slug, title, category, activity, activity_note, starts_at, place_kind, place_label, city, latitude, longitude, capacity, reserved, place_exact)
  VALUES (v_me, '', v_title, v_p.category, v_p.activity, v_p.activity_note, v_starts, 'public', v_place, v_p.place_label,
          coalesce(p_latitude, v_lat), coalesce(p_longitude, v_lng), least(20, greatest(v_p.capacity, v_seats + 1)), v_seats, p_latitude IS NOT NULL AND p_longitude IS NOT NULL)
  RETURNING id, slug INTO v_outing, v_slug;
  FOR v_member IN SELECT v.user_id FROM public.perron_day_votes v WHERE v.perron_id = p_perron AND v.day = p_day AND v.user_id <> v_me AND public.perron_in(p_perron, v.user_id) LOOP
    INSERT INTO public.outing_attendees (outing_id, user_id, status, source) VALUES (v_outing, v_member.user_id, 'going', 'perron');
  END LOOP;
  PERFORM set_config('guardiens.perron_fix', '0', true);
  UPDATE public.perrons SET status = 'dated', outing_id = v_outing, captain_id = v_me, captain_since = coalesce(captain_since, now()), offered_id = NULL, offered_at = NULL, captain_open_at = NULL, updated_at = now() WHERE id = p_perron;
  UPDATE public.perron_members SET captain_ok = true WHERE perron_id = p_perron AND user_id = v_me;
  PERFORM public.perron_notify(p_perron, 'perron_dated', 'La date est fixée : le ' || to_char(p_day, 'DD/MM'), v_title || ', ' || to_char(p_time, 'HH24 "h" MI') || ', ' || v_place || '.', v_me);
  BEGIN
    PERFORM public.outing_alert_enqueue(v_outing);
  EXCEPTION WHEN OTHERS THEN NULL; -- l'alerte ne bloque jamais une publication
  END;
  RETURN jsonb_build_object('ok', true, 'outing', v_outing, 'slug', v_slug);
END $fn$;

CREATE OR REPLACE FUNCTION public.outing_alert_on_publish() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- sort4_alertes_sorties
-- per4_groupe : la sortie d'un groupe s'annonce une fois le groupe inscrit (perron_fix).
BEGIN
  IF current_setting('guardiens.perron_fix', true) = '1' THEN RETURN NEW; END IF;
  BEGIN
    PERFORM public.outing_alert_enqueue(NEW.id);
  EXCEPTION WHEN OTHERS THEN
    NULL; -- l'alerte ne bloque jamais une publication
  END;
  RETURN NEW;
END $fn$;

CREATE OR REPLACE FUNCTION public.outing_email_enqueue(p_kind text, p_outing uuid, p_recipient uuid, p_actor_name text DEFAULT NULL::text, p_stamp text DEFAULT ''::text)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $fn$
-- sort3_emails_sorties
-- eml1_email_sortie_personne
-- sort15_organisateur_prevenu
DECLARE
  v_going integer;
  v_left integer;
  v_after text := NULL;
  v_cta text;
  v_link text;
  v_more_label text := NULL;
  v_more_link text := NULL;
  v_outing public.outings%ROWTYPE;
  v_email text;
  v_subject text;
  v_title text;
  v_body text;
  v_place text;
  v_key text;
  v_count integer := 0;
  v_actor jsonb := NULL;
  v_actor_id uuid;
  v_group text;
BEGIN
  IF NOT COALESCE((SELECT enabled FROM public.feature_flags WHERE key = 'sorties_emails'), false) THEN
    RETURN 0;
  END IF;
  SELECT * INTO v_outing FROM public.outings WHERE id = p_outing;
  IF NOT FOUND THEN RETURN 0; END IF;
  -- per4_groupe : une sortie née d'un groupe parle par les emails du groupe. Reste l'inscription de dernière minute.
  SELECT p.slug INTO v_group FROM public.perrons p WHERE p.outing_id = p_outing LIMIT 1;
  IF current_setting('guardiens.perron_fix', true) = '1' OR (v_group IS NOT NULL AND (p_kind IN ('left', 'repropose')
      OR (p_kind = 'joined' AND v_outing.starts_at > now() + interval '24 hours')
      OR (p_kind = 'cancelled' AND EXISTS (SELECT 1 FROM public.perrons p JOIN public.perron_members m ON m.perron_id = p.id WHERE p.outing_id = p_outing AND m.user_id = p_recipient AND m.status = 'in')))) THEN
    RETURN 0;
  END IF;
  SELECT u.email INTO v_email FROM auth.users u WHERE u.id = p_recipient;
  IF v_email IS NULL OR v_email = '' THEN RETURN 0; END IF;

  v_place := CASE v_outing.place_kind
    WHEN 'online' THEN 'En ligne'
    ELSE COALESCE(NULLIF(btrim(v_outing.place_label), ''), v_outing.city)
  END;

  v_link := 'https://guardiens.fr/sorties/' || v_outing.slug;
  v_cta := CASE WHEN p_kind = 'cancelled' THEN 'Voir les sorties' WHEN p_kind = 'joined' THEN 'Lui écrire depuis la sortie' ELSE 'Voir la sortie' END;
  v_going := (SELECT count(*)::int FROM public.outing_attendees a WHERE a.outing_id = p_outing AND a.status = 'going');
  v_left := GREATEST(v_outing.capacity - v_outing.reserved - v_going, 0);

  IF p_kind = 'joined' THEN
    v_subject := COALESCE(p_actor_name, 'Un membre') || ' vient à votre sortie';
    v_title := 'Une place prise : ' || v_outing.title;
    v_body := COALESCE(p_actor_name, 'Un membre') || ' vient. Vous lui donnez le rendez-vous par message, depuis la fiche de votre sortie.';
    IF left(p_stamp, 36) ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' THEN
      v_actor_id := left(p_stamp, 36)::uuid;
      SELECT jsonb_build_object(
        'firstName', NULLIF(btrim(p.first_name), ''),
        'avatarUrl', NULLIF(btrim(p.avatar_url), ''),
        'city', NULLIF(btrim(p.city), ''),
        'memberSince', to_char(p.created_at AT TIME ZONE 'Europe/Paris', 'YYYY-MM'),
        'verified', COALESCE(p.identity_verified, false),
        'profileUrl', 'https://guardiens.fr/gardiens/' || p.id::text)
      INTO v_actor
      FROM public.profiles p WHERE p.id = v_actor_id;
    END IF;
    IF v_group IS NOT NULL THEN
      v_body := COALESCE(p_actor_name, 'Un membre') || ' vient, et vous lit dans la conversation du groupe.';
      v_cta := 'Ouvrir le groupe';
      v_link := 'https://guardiens.fr/perron/' || v_group;
    END IF;
  ELSIF p_kind = 'left' THEN
    v_subject := COALESCE(p_actor_name, 'Un membre') || ' a libéré sa place';
    v_title := v_subject;
    v_body := COALESCE(p_actor_name, 'Un membre') || ' a changé de programme pour « ' || v_outing.title || ' ».';
    v_after := CASE WHEN v_left > 1 THEN 'Il reste ' || v_left || ' places à prendre sur ' || v_outing.capacity
                    ELSE 'Il reste une place à prendre sur ' || v_outing.capacity END
      || CASE WHEN v_going = 0 THEN '. À cette heure, votre sortie attend son premier inscrit.'
              WHEN v_going = 1 THEN '. Une autre personne vient toujours.'
              ELSE '. ' || v_going || ' personnes viennent toujours.' END;
    v_cta := 'Envoyer le lien à des proches';
    v_more_label := 'Modifier ou annuler ma sortie';
    v_more_link := v_link;
  ELSIF p_kind = 'alone' THEN
    v_subject := 'Demain' || CASE WHEN v_outing.city <> '' THEN ' à ' || v_outing.city ELSE '' END || ' : votre sortie attend son premier inscrit';
    v_title := 'Votre sortie est demain';
    v_body := 'Votre sortie est toujours ouverte, et elle attend son premier inscrit.';
    v_after := 'Le lien envoyé dans un groupe du coin suffit parfois à trouver de la compagnie. Vous pouvez aussi garder l''idée pour un autre jour.';
    v_cta := 'Envoyer le lien';
    v_more_label := 'Choisir une autre date';
    v_more_link := 'https://guardiens.fr/sorties/proposer?modifier=' || v_outing.slug;
  ELSIF p_kind = 'repropose' THEN
    v_subject := 'On la reprogramme, votre sortie ?';
    v_title := 'Et si vous choisissiez une autre date ?';
    v_body := '« ' || v_outing.title || ' » peut repartir en un geste : tout est déjà rempli, il reste le jour à choisir.';
    v_after := 'Avec une dizaine de jours devant elle, une sortie laisse à chacun le temps de s''organiser.';
    v_cta := 'Choisir une nouvelle date';
    v_link := 'https://guardiens.fr/sorties/proposer?depuis=' || v_outing.slug;
  ELSIF p_kind = 'changed' THEN
    v_subject := 'Changement pour ' || v_outing.title;
    v_title := 'Le rendez-vous a changé : ' || v_outing.title;
    v_body := 'Voici le nouveau rendez-vous. Votre place reste réservée, et vous la libérez d''un geste depuis la fiche si ce jour vous convient moins.';
  ELSIF p_kind = 'cancelled' THEN
    v_subject := 'Sortie annulée : ' || v_outing.title;
    v_title := 'Sortie annulée : ' || v_outing.title;
    v_body := COALESCE('Un mot de l''organisateur : « ' || v_outing.cancel_note || ' » ', '')
      || 'D''autres sorties vous attendent près de chez vous.';
  ELSIF p_kind = 'reminder' THEN
    v_subject := 'Demain : ' || v_outing.title;
    v_title := 'C''est demain : ' || v_outing.title;
    v_body := CASE WHEN p_recipient = v_outing.organizer_id
      THEN 'Votre sortie a lieu demain. La liste des inscrits est sur la fiche, avec un bouton pour écrire à chacun.'
      ELSE 'Votre place est réservée. Un empêchement ? Libérez-la d''un geste depuis la fiche, elle revient aux gens du coin.'
    END;
  ELSE
    RETURN 0;
  END IF;

  v_key := 'outing-' || p_kind || '-' || p_outing::text || '-' || p_recipient::text || COALESCE(NULLIF('-' || p_stamp, '-'), '');

  INSERT INTO public.email_deferred_queue
    (template_name, recipient_email, template_data, idempotency_key, defer_reason, scheduled_for)
  SELECT
    'outing-update', v_email,
    jsonb_strip_nulls(jsonb_build_object(
      'kind', p_kind,
      'subject', v_subject, 'title', v_title, 'body', v_body,
      'whenWhere', public.outing_when_label(v_outing.starts_at) || ' · ' || v_place,
      'link', v_link,
      'cta', v_cta,
      'after', v_after, 'moreLabel', v_more_label, 'moreLink', v_more_link,
      'actor', v_actor)),
    v_key, 'outing_' || p_kind, now()
  WHERE NOT EXISTS (SELECT 1 FROM public.email_deferred_queue q WHERE q.idempotency_key = v_key);
  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END
$fn$;

CREATE OR REPLACE FUNCTION public.outing_alert_recipients(p_outing uuid, p_now timestamptz DEFAULT now())
RETURNS TABLE(user_id uuid, distance_km numeric)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $fn$
  -- sort8_alerte_tous_les_membres
  -- sort15_audience
  -- blk1_blocage
  SELECT t.user_id, t.distance_km
    FROM public.outings o
    CROSS JOIN LATERAL public.outing_alert_audience(o.latitude, o.longitude, o.postal_code, o.organizer_id) t
   WHERE o.id = p_outing
     AND o.status = 'open' AND o.hidden_at IS NULL
     AND o.place_kind <> 'online'
     AND o.starts_at > p_now
     -- Une alerte sortie par semaine et par membre.
     AND NOT EXISTS (SELECT 1 FROM public.outing_alert_log l
                      WHERE l.user_id = t.user_id AND l.created_at > p_now - interval '7 days')
     AND NOT EXISTS (SELECT 1 FROM public.outing_attendees a
                      WHERE a.outing_id = o.id AND a.user_id = t.user_id)
     AND NOT public.members_blocked(o.organizer_id, t.user_id)
     -- per4_groupe : le groupe d'où vient la sortie la connaît déjà.
     AND NOT EXISTS (SELECT 1 FROM public.perrons g JOIN public.perron_members m ON m.perron_id = g.id AND m.status = 'in' WHERE g.outing_id = o.id AND m.user_id = t.user_id)
   ORDER BY t.distance_km NULLS FIRST, t.user_id
   LIMIT 300;
$fn$;

CREATE OR REPLACE FUNCTION public.outings_place_point() RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $fn$
-- sort15_lieu
BEGIN
  IF TG_OP = 'UPDATE' AND (NEW.place_kind, NEW.postal_code, NEW.latitude, NEW.longitude, NEW.place_exact)
       IS NOT DISTINCT FROM (OLD.place_kind, OLD.postal_code, OLD.latitude, OLD.longitude, OLD.place_exact) THEN
    RETURN NEW;
  END IF;
  IF NEW.place_exact AND NEW.place_kind = 'public'
     AND NEW.latitude BETWEEN -90 AND 90 AND NEW.longitude BETWEEN -180 AND 180 THEN
    RETURN NEW;
  END IF;
  -- per4_groupe : la sortie d'un groupe garde le point de son secteur, posé par perron_fix.
  IF TG_OP = 'INSERT' AND current_setting('guardiens.perron_fix', true) = '1' AND NEW.place_kind = 'public' THEN
    NEW.place_exact := false;
    RETURN NEW;
  END IF;
  -- Sans point choisi : la position du profil quand la sortie se tient chez lui ou dans sa commune.
  NEW.place_exact := false;
  NEW.latitude := NULL;
  NEW.longitude := NULL;
  IF NEW.place_kind <> 'online' THEN
    SELECT p.latitude, p.longitude INTO NEW.latitude, NEW.longitude
      FROM public.profiles p
     WHERE p.id = NEW.organizer_id
       AND (NEW.place_kind = 'home' OR (NEW.postal_code <> '' AND p.postal_code = NEW.postal_code));
  END IF;
  RETURN NEW;
END
$fn$;

CREATE OR REPLACE FUNCTION public.perron_postpone(p_perron uuid)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per1_perron
-- per4_groupe : le mois change, les jours et le capitaine se choisissent de nouveau.
DECLARE v_me uuid := auth.uid(); v_p public.perrons%ROWTYPE;
BEGIN
  IF NOT public.perrons_open_to(v_me) THEN RETURN jsonb_build_object('ok', false, 'reason', 'off'); END IF;
  SELECT * INTO v_p FROM public.perrons WHERE id = p_perron FOR UPDATE;
  IF NOT FOUND OR v_p.status NOT IN ('waiting', 'open') OR NOT public.perron_in(p_perron, v_me) THEN RETURN jsonb_build_object('ok', false, 'reason', 'not_found'); END IF;
  IF v_p.postponed >= 2 THEN RETURN jsonb_build_object('ok', false, 'reason', 'twice'); END IF;
  DELETE FROM public.perron_days WHERE perron_id = p_perron;
  UPDATE public.perrons SET month = (v_p.month + interval '1 month')::date, postponed = postponed + 1, reminded_at = NULL, closing_notice_at = NULL, closing_last_at = NULL, captain_id = NULL, captain_since = NULL, offered_id = NULL, offered_at = NULL, captain_open_at = NULL, updated_at = now()
   WHERE id = p_perron RETURNING * INTO v_p;
  IF v_p.status = 'open' THEN
    PERFORM public.perron_notify(p_perron, 'perron_postponed', 'On garde l''idée pour ' || public.perron_month_label(v_p.month), public.perron_title(v_p) || ' : dites quels jours vous vont.', v_me);
  END IF;
  RETURN jsonb_build_object('ok', true, 'month', v_p.month);
END $fn$;

-- ------------------------------------------------------------------ la sortie et le groupe restent d'accord
-- Une sortie annulée rend le groupe « à définir ». Le nom, s'il y en a un, vient du geste en cours.
CREATE OR REPLACE FUNCTION public.perron_on_outing_cancelled() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per4_groupe
DECLARE v_p public.perrons%ROWTYPE; v_in integer; v_name text := nullif(current_setting('guardiens.perron_name', true), '');
BEGIN
  SELECT * INTO v_p FROM public.perrons WHERE outing_id = NEW.id AND status = 'dated' FOR UPDATE;
  IF NOT FOUND OR NEW.starts_at <= now() THEN RETURN NEW; END IF;
  SELECT count(*) INTO v_in FROM public.perron_members WHERE perron_id = v_p.id AND status = 'in';
  DELETE FROM public.perron_day_votes WHERE perron_id = v_p.id;
  DELETE FROM public.perron_captain_votes WHERE perron_id = v_p.id;
  UPDATE public.perron_members SET captain_ok = true WHERE perron_id = v_p.id AND status = 'in';
  UPDATE public.perrons SET status = CASE WHEN v_in = 0 THEN 'closed' WHEN v_in = 1 THEN 'waiting' ELSE 'open' END,
    closed_at = CASE WHEN v_in = 0 THEN now() END, alone_since = CASE WHEN v_in = 1 THEN now() END, opened_at = now(), reminded_at = NULL,
    outing_id = NULL, captain_id = NULL, captain_since = NULL, offered_id = NULL, offered_at = NULL, captain_open_at = NULL, updated_at = now()
   WHERE id = v_p.id;
  PERFORM public.perron_notify(v_p.id, 'perron_alone', CASE WHEN v_name IS NULL THEN 'La sortie est annulée' ELSE v_name || ' a un empêchement' END,
    public.perron_title(v_p) || CASE WHEN v_in > 1 THEN ' : le groupe reste ouvert, choisissez un autre jour.' ELSE ' : l''idée reste visible, on vous écrit dès que quelqu''un répond.' END, auth.uid());
  RETURN NEW;
END $fn$;
DROP TRIGGER IF EXISTS trg_perron_on_outing_cancelled ON public.outings;
CREATE TRIGGER trg_perron_on_outing_cancelled AFTER UPDATE OF status ON public.outings FOR EACH ROW WHEN (OLD.status = 'open' AND NEW.status = 'cancelled') EXECUTE FUNCTION public.perron_on_outing_cancelled();

-- Qui prend une place entre dans la conversation ; qui est retiré de la sortie la quitte. Le capitaine resté seul ne part pas seul.
CREATE OR REPLACE FUNCTION public.perron_follow_outing() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per4_groupe
DECLARE v_p public.perrons%ROWTYPE; v_o public.outings%ROWTYPE;
BEGIN
  IF current_setting('guardiens.perron_fix', true) = '1' OR (TG_OP = 'UPDATE' AND NEW.status = OLD.status) THEN RETURN NEW; END IF;
  SELECT * INTO v_p FROM public.perrons WHERE outing_id = NEW.outing_id AND status = 'dated';
  IF NOT FOUND THEN RETURN NEW; END IF;
  IF NEW.status = 'going' THEN
    IF NOT public.perron_in(v_p.id, NEW.user_id) AND NOT public.perron_blocked(v_p.id, NEW.user_id) THEN
      INSERT INTO public.perron_members (perron_id, user_id) VALUES (v_p.id, NEW.user_id)
      ON CONFLICT (perron_id, user_id) DO UPDATE SET status = 'in', joined_at = now(), captain_ok = true, seats = 1, updated_at = now();
    END IF;
  ELSIF NEW.status = 'removed' THEN
    UPDATE public.perron_members SET status = 'left', updated_at = now() WHERE perron_id = v_p.id AND user_id = NEW.user_id AND status = 'in';
  ELSIF NEW.status = 'left' AND TG_OP = 'UPDATE' AND OLD.status = 'going' THEN
    SELECT * INTO v_o FROM public.outings WHERE id = NEW.outing_id;
    IF v_o.status = 'open' AND v_o.starts_at > now() AND v_o.reserved <= 1
       -- Un capitaine empêché, encore inscrit comme organisateur, ne compte pas parmi ceux qui viennent.
       AND (SELECT count(*) FROM public.outing_attendees a WHERE a.outing_id = NEW.outing_id AND a.status = 'going') + (v_p.captain_id IS NOT NULL)::integer < 2 THEN
      PERFORM set_config('guardiens.perron_name', coalesce((SELECT nullif(btrim(first_name), '') FROM public.profiles WHERE id = NEW.user_id), 'Un membre'), true);
      PERFORM set_config('guardiens.outing_rpc', '1', true);
      UPDATE public.outings SET status = 'cancelled', cancelled_at = now() WHERE id = NEW.outing_id;
      PERFORM set_config('guardiens.outing_rpc', '0', true);
      PERFORM set_config('guardiens.perron_name', '', true);
    END IF;
  END IF;
  RETURN NEW;
END $fn$;
DROP TRIGGER IF EXISTS trg_zz_perron_follow_outing ON public.outing_attendees;
CREATE TRIGGER trg_zz_perron_follow_outing AFTER INSERT OR UPDATE OF status ON public.outing_attendees FOR EACH ROW EXECUTE FUNCTION public.perron_follow_outing();

CREATE OR REPLACE FUNCTION public.perron_sorry(p_perron uuid, p_stay boolean DEFAULT true)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per1_perron
-- per4_groupe : l'annulation rouvre le groupe par le déclencheur de la sortie.
DECLARE v_me uuid := auth.uid(); v_p public.perrons%ROWTYPE; v_o public.outings%ROWTYPE; v_name text; v_going integer; v_next integer; v_state text := 'freed';
BEGIN
  IF v_me IS NULL THEN RETURN jsonb_build_object('ok', false, 'reason', 'auth'); END IF;
  SELECT * INTO v_p FROM public.perrons WHERE id = p_perron FOR UPDATE;
  IF NOT FOUND OR v_p.status <> 'dated' OR NOT public.perron_in(p_perron, v_me) THEN RETURN jsonb_build_object('ok', false, 'reason', 'not_found'); END IF;
  SELECT * INTO v_o FROM public.outings WHERE id = v_p.outing_id FOR UPDATE;
  IF NOT FOUND OR v_o.starts_at <= now() THEN RETURN jsonb_build_object('ok', false, 'reason', 'past'); END IF;
  IF v_o.organizer_id <> v_me THEN
    IF v_o.status = 'open' THEN
      PERFORM public.outing_leave(v_o.id);
      -- La dernière personne inscrite part : la sortie s'annule, le groupe redevient à définir.
      IF EXISTS (SELECT 1 FROM public.perrons WHERE id = p_perron AND status <> 'dated') THEN v_state := 'reopened'; END IF;
    END IF;
  ELSIF v_o.status = 'open' THEN
    SELECT coalesce(nullif(btrim(first_name), ''), 'Un membre') INTO v_name FROM public.profiles WHERE id = v_me;
    SELECT count(*), count(*) FILTER (WHERE public.perron_in(p_perron, a.user_id)) INTO v_going, v_next
      FROM public.outing_attendees a WHERE a.outing_id = v_o.id AND a.status = 'going';
    IF v_going >= 2 AND v_next >= 1 THEN
      UPDATE public.perrons SET captain_id = NULL, captain_since = NULL, captain_open_at = coalesce(captain_open_at, now()), updated_at = now() WHERE id = p_perron;
      PERFORM public.perron_notify(p_perron, 'perron_relay', v_name || ' a un empêchement, la sortie tient',
        v_o.title || ' : même jour, même lieu. Le brassard est libre.', v_me);
      v_state := 'relay';
    ELSE
      UPDATE public.perron_members SET status = 'left', updated_at = now() WHERE perron_id = p_perron AND user_id = v_me;
      PERFORM set_config('guardiens.perron_name', v_name, true);
      PERFORM public.outing_cancel(v_o.id, v_name || ' a un empêchement.');
      PERFORM set_config('guardiens.perron_name', '', true);
      RETURN jsonb_build_object('ok', true, 'state', 'reopened');
    END IF;
  END IF;
  IF NOT coalesce(p_stay, true) THEN
    UPDATE public.perron_members SET status = 'left', updated_at = now() WHERE perron_id = p_perron AND user_id = v_me;
  END IF;
  RETURN jsonb_build_object('ok', true, 'state', v_state);
END $fn$;

CREATE OR REPLACE FUNCTION public.perron_log_state() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per3_groupe
-- per4_groupe : « Capitaine Nadia a fixé la sortie » suffit quand les deux arrivent ensemble.
BEGIN
  IF NEW.captain_id IS NOT NULL AND NEW.captain_id IS DISTINCT FROM OLD.captain_id AND NOT (NEW.status = 'dated' AND OLD.status <> 'dated') THEN
    INSERT INTO public.perron_messages (perron_id, user_id, kind) VALUES (NEW.id, NEW.captain_id, 'captain');
  END IF;
  IF NEW.status = 'dated' AND OLD.status <> 'dated' AND NEW.captain_id IS NOT NULL THEN
    INSERT INTO public.perron_messages (perron_id, user_id, kind) VALUES (NEW.id, NEW.captain_id, 'dated');
  END IF;
  RETURN NEW;
END $fn$;

-- ------------------------------------------------------------------ lectures
CREATE OR REPLACE FUNCTION public.perron_room(p_slug text) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
-- per4_groupe : une fois la sortie définie, on compte les inscrits, partout le même chiffre.
-- per3_groupe : perron_detail, complété de ce que l'écran affiche.
DECLARE v_me uuid := auth.uid(); v_d jsonb := public.perron_detail(p_slug); v_p public.perrons%ROWTYPE; v_o public.outings%ROWTYPE;
BEGIN
  IF NOT coalesce((v_d ->> 'ok')::boolean, false) OR NOT coalesce((v_d ->> 'inside')::boolean, false) THEN RETURN v_d; END IF;
  SELECT * INTO v_p FROM public.perrons WHERE slug = p_slug;
  SELECT * INTO v_o FROM public.outings WHERE id = v_p.outing_id;
  RETURN v_d || jsonb_build_object(
    'today', (now() AT TIME ZONE 'Europe/Paris')::date,
    'best_days', (SELECT coalesce(jsonb_agg(b.day ORDER BY b.day), '[]'::jsonb) FROM public.perron_best_days(v_p.id) b),
    'vote_ends_at', CASE WHEN v_p.status = 'open' THEN coalesce(v_p.asked_at, v_p.opened_at) + interval '48 hours' END,
    'answered', (SELECT coalesce(jsonb_agg(DISTINCT x.id), '[]'::jsonb) FROM (SELECT d.user_id AS id FROM public.perron_day_votes d WHERE d.perron_id = v_p.id AND public.perron_in(v_p.id, d.user_id)) x),
    'taken', CASE WHEN v_o.id IS NULL THEN public.perron_seats(v_p.id) ELSE v_o.reserved + (SELECT count(*) FROM public.outing_attendees a WHERE a.outing_id = v_o.id AND a.status = 'going') END,
    'going', CASE WHEN v_o.id IS NULL THEN NULL ELSE (SELECT jsonb_agg(x.id) FROM (SELECT v_o.organizer_id AS id UNION SELECT a.user_id FROM public.outing_attendees a WHERE a.outing_id = v_o.id AND a.status = 'going') x WHERE v_p.captain_id IS NOT NULL OR x.id <> v_o.organizer_id) END,
    'outing', CASE WHEN v_o.id IS NOT NULL THEN jsonb_build_object('id', v_o.id, 'slug', v_o.slug, 'title', v_o.title, 'starts_at', v_o.starts_at, 'place', v_o.place_label, 'status', v_o.status,
        'past', v_o.starts_at <= now(), 'lat', v_o.latitude, 'lng', v_o.longitude, 'exact', v_o.place_exact,
        'going', v_o.organizer_id = v_me OR EXISTS (SELECT 1 FROM public.outing_attendees a WHERE a.outing_id = v_o.id AND a.user_id = v_me AND a.status = 'going'),
        'left', greatest(0, v_o.capacity - v_o.reserved - (SELECT count(*) FROM public.outing_attendees a WHERE a.outing_id = v_o.id AND a.status = 'going'))) END,
    'blocked', (SELECT coalesce(jsonb_agg(m.user_id), '[]'::jsonb) FROM public.perron_members m JOIN public.blocked_users b ON b.blocker_id = v_me AND b.blocked_id = m.user_id WHERE m.perron_id = v_p.id AND m.status = 'in'));
END $fn$;
CREATE OR REPLACE FUNCTION public.perron_idea() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
-- per4_groupe : une sortie déjà définie se propose aussi, avec sa date et ses places.
-- per3_groupe : une seule chose à la fois. D'abord un groupe où l'on m'attend, puis un groupe en cours, puis une question.
DECLARE v_me uuid := auth.uid(); v_today date := (now() AT TIME ZONE 'Europe/Paris')::date; v_month date := date_trunc('month', v_today)::date;
  v_lat numeric; v_lng numeric; v_city text; v_room jsonb; v_idea jsonb;
BEGIN
  IF NOT public.perrons_open_to(v_me) THEN RETURN jsonb_build_object('state', 'none'); END IF;
  IF public.perron_closes_on(v_month) < v_today + 14 THEN v_month := (v_month + interval '1 month')::date; END IF;

  SELECT jsonb_build_object('state', CASE WHEN p.status = 'waiting' THEN 'waiting' ELSE 'room' END, 'perron', p.id, 'slug', p.slug, 'title', public.perron_title(p), 'activity', p.activity, 'activity_note', p.activity_note,
      'month', p.month, 'status', p.status, 'needs_me', r.needs_me, 'place_label', p.place_label, 'starts_at', o.starts_at, 'meeting', o.place_label,
      'people', (SELECT coalesce(jsonb_agg(jsonb_build_object('id', pr.id, 'first_name', pr.first_name, 'avatar_url', pr.avatar_url) ORDER BY m.joined_at), '[]'::jsonb)
                 FROM public.perron_members m JOIN public.profiles pr ON pr.id = m.user_id WHERE m.perron_id = p.id AND m.status = 'in' AND m.user_id <> v_me
                   AND (o.id IS NULL OR m.user_id = o.organizer_id OR EXISTS (SELECT 1 FROM public.outing_attendees a WHERE a.outing_id = o.id AND a.user_id = m.user_id AND a.status = 'going')))) INTO v_room
  FROM public.my_perrons() r JOIN public.perrons p ON p.id = r.id LEFT JOIN public.outings o ON o.id = p.outing_id
  WHERE p.status IN ('waiting', 'open') OR (p.status = 'dated' AND o.status = 'open' AND o.starts_at > now())
  ORDER BY r.needs_me DESC, (p.status = 'dated') DESC, (p.status = 'open') DESC, p.month, p.created_at LIMIT 1;
  IF v_room IS NOT NULL AND v_room ->> 'state' = 'room' THEN RETURN v_room; END IF;

  SELECT round(p.latitude::numeric, 2), round(p.longitude::numeric, 2), nullif(btrim(p.city), '') INTO v_lat, v_lng, v_city FROM public.profiles p WHERE p.id = v_me;
  IF v_lat IS NOT NULL AND v_lng IS NOT NULL AND v_city IS NOT NULL THEN
    WITH mine AS (
      SELECT DISTINCT t.activity, t.category FROM public.perron_tastes() t
      WHERE t.taste IN (SELECT unnest(s.interests) FROM public.sitter_profiles s WHERE s.user_id = v_me UNION SELECT unnest(o.interests) FROM public.owner_profiles o WHERE o.user_id = v_me)
        AND NOT EXISTS (SELECT 1 FROM public.perron_declines d WHERE d.user_id = v_me AND d.activity = t.activity AND d.month = v_month)
        AND NOT EXISTS (SELECT 1 FROM public.perrons p JOIN public.perron_members m ON m.perron_id = p.id AND m.user_id = v_me WHERE p.activity = t.activity AND p.month >= v_month AND (m.status = 'left' OR p.status <> 'closed'))
        AND NOT EXISTS (SELECT 1 FROM public.perrons p JOIN public.perron_requests q ON q.perron_id = p.id AND q.user_id = v_me AND q.status IN ('pending', 'later') WHERE p.activity = t.activity AND p.month = v_month)),
    near AS (
      SELECT p.id FROM public.profiles p
      WHERE p.id <> v_me AND coalesce(p.account_status, 'active') = 'active' AND p.last_seen_at > now() - interval '90 days'
        AND p.latitude BETWEEN v_lat - 0.28 AND v_lat + 0.28 AND p.longitude BETWEEN v_lng - 0.45 AND v_lng + 0.45
        AND public.outing_distance_km(p.latitude::numeric, p.longitude::numeric, v_lat, v_lng) <= 30 AND NOT public.members_blocked(v_me, p.id)),
    scored AS (
      SELECT m.activity, m.category,
        (SELECT count(*) FROM near n WHERE EXISTS (SELECT 1 FROM public.perron_tastes() t WHERE t.activity = m.activity
           AND (EXISTS (SELECT 1 FROM public.sitter_profiles s WHERE s.user_id = n.id AND t.taste = ANY (s.interests)) OR EXISTS (SELECT 1 FROM public.owner_profiles o WHERE o.user_id = n.id AND t.taste = ANY (o.interests))))) AS others,
        g.id AS perron, g.slug, public.perron_seats(g.id) AS people, d.outing
      FROM mine m LEFT JOIN LATERAL (
        SELECT p.id, p.slug FROM public.perrons p WHERE p.activity = m.activity AND p.month = v_month AND p.scope = 'near' AND p.status = 'open' AND p.hidden_at IS NULL
          AND public.outing_distance_km(p.latitude, p.longitude, v_lat, v_lng) <= 30 AND public.perron_seats(p.id) < p.capacity AND NOT public.perron_blocked(p.id, v_me)
        ORDER BY public.outing_distance_km(p.latitude, p.longitude, v_lat, v_lng) LIMIT 1) g ON true
      LEFT JOIN LATERAL (
        SELECT jsonb_build_object('id', o.id, 'slug', o.slug, 'title', o.title, 'starts_at', o.starts_at, 'meeting', o.place_label, 'people', o.reserved + n.n, 'left', o.capacity - o.reserved - n.n) AS outing
        FROM public.perrons p JOIN public.outings o ON o.id = p.outing_id
        CROSS JOIN LATERAL (SELECT count(*)::integer AS n FROM public.outing_attendees a WHERE a.outing_id = o.id AND a.status = 'going') n
        WHERE p.activity = m.activity AND p.status = 'dated' AND p.scope = 'near' AND p.hidden_at IS NULL AND p.month <= v_month AND o.status = 'open' AND o.hidden_at IS NULL AND o.starts_at > now()
          AND o.capacity - o.reserved - n.n > 0 AND public.outing_distance_km(p.latitude, p.longitude, v_lat, v_lng) <= 30
          AND NOT public.perron_in(p.id, v_me) AND NOT public.perron_blocked(p.id, v_me) AND NOT public.members_blocked(o.organizer_id, v_me)
          AND NOT EXISTS (SELECT 1 FROM public.outing_attendees a WHERE a.outing_id = o.id AND a.user_id = v_me)
        ORDER BY o.starts_at LIMIT 1) d ON g.id IS NULL)
    SELECT jsonb_build_object('state', CASE WHEN s.outing IS NULL THEN 'ask' ELSE 'outing' END, 'outing', s.outing, 'activity', s.activity, 'category', s.category, 'month', v_month, 'city', v_city, 'others', s.others, 'perron', s.perron, 'people', coalesce(s.people, 0)) INTO v_idea
    FROM scored s WHERE s.others > 0 OR s.perron IS NOT NULL OR s.outing IS NOT NULL ORDER BY (s.perron IS NOT NULL) DESC, (s.outing IS NOT NULL) DESC, s.others DESC, s.activity LIMIT 1;
  END IF;
  RETURN coalesce(v_idea, v_room, jsonb_build_object('state', 'none'));
END $fn$;

-- ------------------------------------------------------------------ message masqué : son auteur est prévenu, avec le motif et le recours
CREATE OR REPLACE FUNCTION public.perron_hide_on_reports() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per3_groupe
-- per4_groupe
DECLARE v_m public.perron_messages%ROWTYPE; v_why text;
BEGIN
  IF NEW.target_type <> 'perron_message' THEN RETURN NEW; END IF;
  -- Un message se signale depuis son groupe.
  IF NOT EXISTS (SELECT 1 FROM public.perron_messages m JOIN public.perron_members g ON g.perron_id = m.perron_id AND g.user_id = NEW.reporter_id WHERE m.id = NEW.target_id AND m.kind = 'text' AND m.user_id <> NEW.reporter_id) THEN
    RAISE EXCEPTION 'REPORT_TARGET_UNKNOWN' USING ERRCODE = '42501';
  END IF;
  IF (SELECT count(DISTINCT r.reporter_id) FROM public.reports r WHERE r.target_type = 'perron_message' AND r.target_id = NEW.target_id AND r.status = 'new') >= 2 THEN
    UPDATE public.perron_messages SET hidden_at = now() WHERE id = NEW.target_id AND hidden_at IS NULL RETURNING * INTO v_m;
    IF v_m.id IS NOT NULL THEN
      v_why := CASE NEW.reason WHEN 'harassment' THEN 'des propos blessants ou insistants' WHEN 'scam' THEN 'une demande d''argent' WHEN 'fake' THEN 'un doute sur le profil' WHEN 'inappropriate' THEN 'un contenu déplacé' ELSE 'un contenu qui pose question' END;
      PERFORM public.perron_notify(v_m.perron_id, 'perron_hidden', 'Un de vos messages est masqué', 'Deux membres l''ont signalé : ' || v_why || '. L''équipe le relit. Vous pouvez demander un réexamen à contact@guardiens.fr.', NULL, v_m.user_id);
      PERFORM public.perron_mail(v_m.perron_id, 'hidden', v_m.user_id, jsonb_build_object('why', v_why, 'excerpt', left(v_m.body, 200)));
    END IF;
  END IF;
  RETURN NEW;
END $fn$;

-- ------------------------------------------------------------------ vie automatique
CREATE OR REPLACE FUNCTION public.perrons_tick(p_now timestamptz DEFAULT now())
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per1_perron
-- per4_groupe : un délai ne sert qu'aux personnes silencieuses. Rappel à 24 h, on avance à 48 h avec les réponses reçues.
DECLARE
  v_today date := (p_now AT TIME ZONE 'Europe/Paris')::date;
  v_p public.perrons%ROWTYPE; v_r record; v_day date; v_closes date; v_yes integer; v_no integer;
  n_accept integer := 0; n_later integer := 0; n_remind integer := 0; n_notice integer := 0; n_last integer := 0; n_close integer := 0; n_quiet integer := 0; n_captain integer := 0; n_nudge integer := 0; n_digest integer := 0; v_asked timestamptz; v_ask record; v_msg jsonb;
BEGIN
  IF NOT coalesce((SELECT enabled FROM public.feature_flags WHERE key = 'perrons'), false) THEN RETURN jsonb_build_object('ok', true, 'off', true); END IF;

  -- Une semaine après la sortie, le perron se ferme.
  UPDATE public.perrons p SET status = 'closed', closed_at = p_now, updated_at = p_now
    FROM public.outings o WHERE p.status = 'dated' AND o.id = p.outing_id AND o.starts_at <= p_now - interval '7 days';
  GET DIAGNOSTICS n_close = ROW_COUNT;

  FOR v_p IN SELECT * FROM public.perrons WHERE status IN ('waiting', 'open') ORDER BY created_at FOR UPDATE LOOP
    v_closes := public.perron_closes_on(v_p.month);

    -- Un compte supprimé ne laisse ni perron vide ni perron ouvert à une seule personne.
    SELECT count(*) INTO v_yes FROM public.perron_members WHERE perron_id = v_p.id AND status = 'in';
    IF v_yes = 0 THEN
      UPDATE public.perrons SET status = 'closed', closed_at = p_now, updated_at = p_now WHERE id = v_p.id;
      n_close := n_close + 1;
      CONTINUE;
    ELSIF v_yes = 1 AND v_p.status = 'open' THEN
      UPDATE public.perrons SET status = 'waiting', alone_since = p_now, captain_id = NULL, captain_since = NULL, offered_id = NULL, offered_at = NULL, captain_open_at = NULL, updated_at = p_now WHERE id = v_p.id RETURNING * INTO v_p;
    END IF;

    FOR v_r IN SELECT r.id, r.user_id, r.created_at FROM public.perron_requests r WHERE r.perron_id = v_p.id AND r.status = 'pending' ORDER BY r.created_at LOOP
      SELECT count(*) FILTER (WHERE v.welcome), count(*) FILTER (WHERE NOT v.welcome) INTO v_yes, v_no
        FROM public.perron_request_votes v WHERE v.request_id = v_r.id AND public.perron_in(v_p.id, v.user_id);
      IF v_yes > v_no AND v_r.created_at <= p_now - interval '24 hours' AND public.perron_accept(v_r.id, p_now) THEN
        n_accept := n_accept + 1;
      ELSIF v_r.created_at <= p_now - interval '5 days' OR v_closes < v_today THEN
        UPDATE public.perron_requests SET status = 'later', decided_at = p_now WHERE id = v_r.id;
        PERFORM public.perron_notify(v_p.id, 'perron_later', 'D''autres idées vous attendent', public.perron_title(v_p) || ' : voyez les autres perrons ouverts.', NULL, v_r.user_id);
        n_later := n_later + 1;
      END IF;
    END LOOP;

    IF v_closes < v_today THEN
      UPDATE public.perrons SET status = 'closed', closed_at = p_now, updated_at = p_now WHERE id = v_p.id;
      n_close := n_close + 1;
      CONTINUE;
    END IF;

    -- Rien ne bloque le perron : le brassard proposé attend 24 h ; 24 h sans réponse, ou deux jours sans date, et il est à qui le prend.
    IF v_p.status = 'open' THEN
      IF v_p.offered_at <= p_now - interval '24 hours' OR (v_p.captain_since <= p_now - interval '2 days' AND EXISTS (SELECT 1 FROM public.perron_best_days(v_p.id))) THEN
        UPDATE public.perrons SET captain_id = NULL, captain_since = NULL, offered_id = NULL, offered_at = NULL, captain_open_at = p_now, updated_at = p_now WHERE id = v_p.id;
        PERFORM public.perron_notify(v_p.id, 'perron_no_captain', 'Le brassard est libre', public.perron_title(v_p) || ' : qui choisit le jour et le lieu ?');
        n_captain := n_captain + 1;
      ELSIF v_p.captain_id IS NULL AND v_p.offered_id IS NULL AND v_p.captain_open_at IS NULL THEN
        v_asked := coalesce(v_p.asked_at, v_p.opened_at);
        FOR v_ask IN SELECT m.user_id FROM public.perron_members m WHERE m.perron_id = v_p.id AND m.status = 'in' AND m.nudged_at IS NULL AND greatest(m.joined_at, v_asked) <= p_now - interval '24 hours'
                       AND NOT EXISTS (SELECT 1 FROM public.perron_day_votes d WHERE d.perron_id = v_p.id AND d.user_id = m.user_id) LOOP
          UPDATE public.perron_members SET nudged_at = p_now WHERE perron_id = v_p.id AND user_id = v_ask.user_id;
          PERFORM public.perron_notify(v_p.id, 'perron_nudge', 'Il manque vos jours', public.perron_title(v_p) || '.', NULL, v_ask.user_id);
          n_nudge := n_nudge + 1;
        END LOOP;
        IF v_asked <= p_now - interval '48 hours' AND public.perron_settle(v_p.id, p_now) = 'captain' THEN n_captain := n_captain + 1; END IF;
      END IF;
    END IF;

    IF v_closes = v_today + 1 AND v_p.closing_last_at IS NULL THEN
      UPDATE public.perrons SET closing_last_at = p_now, closing_notice_at = coalesce(closing_notice_at, p_now) WHERE id = v_p.id;
      PERFORM public.perron_notify(v_p.id, 'perron_closing', 'Le perron se ferme demain soir', public.perron_title(v_p) || ' : choisissez un jour ou gardez l''idée pour le mois suivant.');
      n_last := n_last + 1;
      CONTINUE;
    ELSIF v_closes <= v_today + 7 AND v_p.closing_notice_at IS NULL THEN
      UPDATE public.perrons SET closing_notice_at = p_now WHERE id = v_p.id;
      PERFORM public.perron_notify(v_p.id, 'perron_closing', 'Le perron se ferme le ' || to_char(v_closes, 'DD/MM'), public.perron_title(v_p) || ' : choisissez un jour ou gardez l''idée pour le mois suivant.');
      n_notice := n_notice + 1;
      CONTINUE;
    END IF;

    IF v_p.status = 'open' AND v_p.reminded_at IS NULL AND v_p.opened_at <= p_now - interval '5 days'
       AND (SELECT count(DISTINCT v.user_id) FROM public.perron_day_votes v WHERE v.perron_id = v_p.id) < 2 THEN
      SELECT v.day INTO v_day FROM public.perron_day_votes v WHERE v.perron_id = v_p.id AND v.day > v_today GROUP BY v.day ORDER BY count(*) DESC, v.day LIMIT 1;
      UPDATE public.perrons SET reminded_at = p_now WHERE id = v_p.id;
      PERFORM public.perron_notify(v_p.id, 'perron_remind', CASE WHEN v_day IS NULL THEN 'Quel jour vous va ?' ELSE 'Le ' || to_char(v_day, 'DD/MM') || ', on y va ?' END, public.perron_title(v_p) || '.');
      n_remind := n_remind + 1;
    END IF;

    -- Resté seul sept jours après une ouverture : l'annonce se retire, l'envie reste.
    IF v_p.status = 'waiting' AND v_p.origin = 'wish' AND v_p.opened_at IS NOT NULL AND v_p.alone_since <= p_now - interval '7 days' THEN
      UPDATE public.perrons SET opened_at = NULL, updated_at = p_now WHERE id = v_p.id;
      n_quiet := n_quiet + 1;
    END IF;
  END LOOP;
  -- Les messages en attente : un résumé par jour au plus, entre 8 h et 20 h.
  IF extract(hour FROM p_now AT TIME ZONE 'Europe/Paris') BETWEEN 8 AND 19 THEN
    FOR v_r IN SELECT m.perron_id, m.user_id, greatest(n.created_at, coalesce(m.mailed_at, n.created_at)) AS since
                 FROM public.perron_members m JOIN public.perrons p ON p.id = m.perron_id AND p.status <> 'closed'
                 JOIN public.notifications n ON n.user_id = m.user_id AND n.type = 'perron_message' AND n.link = '/perron/' || p.slug AND n.read_at IS NULL
                WHERE m.status = 'in' AND n.created_at <= p_now - interval '2 hours' AND coalesce(m.mailed_at, '-infinity') <= p_now - interval '24 hours' LOOP
      SELECT jsonb_build_object('count', count(*), 'authors', jsonb_agg(DISTINCT coalesce(nullif(btrim(pr.first_name), ''), 'Un membre'))) INTO v_msg
        FROM public.perron_messages x JOIN public.profiles pr ON pr.id = x.user_id
       WHERE x.perron_id = v_r.perron_id AND x.kind = 'text' AND x.hidden_at IS NULL AND x.user_id <> v_r.user_id AND x.created_at >= v_r.since AND NOT public.members_blocked(v_r.user_id, x.user_id);
      IF (v_msg ->> 'count')::integer > 0 THEN
        UPDATE public.perron_members SET mailed_at = p_now WHERE perron_id = v_r.perron_id AND user_id = v_r.user_id;
        n_digest := n_digest + public.perron_mail(v_r.perron_id, 'messages', v_r.user_id, v_msg);
      END IF;
    END LOOP;
  END IF;
  RETURN jsonb_build_object('ok', true, 'accepted', n_accept, 'later', n_later, 'reminded', n_remind, 'noticed', n_notice, 'last', n_last, 'closed', n_close, 'quiet', n_quiet, 'captain', n_captain, 'nudged', n_nudge, 'digest', n_digest);
END $fn$;

-- La conversation, les jours et les votes s'effacent ensemble, trente jours après la fermeture.
CREATE OR REPLACE FUNCTION public.perrons_purge(p_now timestamptz DEFAULT now()) RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per3_groupe
-- per4_groupe
DECLARE v_n integer;
BEGIN
  DELETE FROM public.perron_messages m USING public.perrons p
   WHERE p.id = m.perron_id AND p.status = 'closed' AND p.closed_at <= p_now - interval '30 days'
     AND NOT EXISTS (SELECT 1 FROM public.reports r WHERE r.target_type = 'perron_message' AND r.target_id = m.id AND r.status IN ('new', 'in_progress'));
  GET DIAGNOSTICS v_n = ROW_COUNT;
  DELETE FROM public.perron_days d USING public.perrons p WHERE p.id = d.perron_id AND p.status = 'closed' AND p.closed_at <= p_now - interval '30 days';
  DELETE FROM public.perron_captain_votes v USING public.perrons p WHERE p.id = v.perron_id AND p.status = 'closed' AND p.closed_at <= p_now - interval '30 days';
  DELETE FROM public.perron_declines WHERE month < (date_trunc('month', p_now) - interval '3 months')::date;
  RETURN v_n;
END $fn$;

-- Depuis la fiche d'une sortie : le groupe d'où elle vient, pour qui en fait partie.
CREATE OR REPLACE FUNCTION public.perron_of_outing(p_outing uuid) RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  -- per4_groupe
  SELECT p.slug FROM public.perrons p WHERE p.outing_id = p_outing AND public.perrons_open_to(auth.uid()) AND public.perron_in(p.id, auth.uid()) LIMIT 1;
$fn$;

-- ------------------------------------------------------------------ l'email du mardi, celui qui existe déjà
-- Mêmes destinataires que le résumé de l'entraide (mutual_aid_weekly_digest_plan) ; trois groupes au plus, à 30 km.
CREATE OR REPLACE FUNCTION public.perron_weekly_plan(p_max integer DEFAULT 3) RETURNS TABLE (user_id uuid, email text, first_name text, city text, fresh integer, groups jsonb)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  -- per4_groupe
  WITH dest AS (
    SELECT p.id, p.email, p.first_name, p.city, p.latitude::numeric AS lat, p.longitude::numeric AS lng
    FROM public.profiles p LEFT JOIN public.owner_profiles op ON op.user_id = p.id LEFT JOIN public.email_preferences ep ON ep.user_id = p.id
    WHERE coalesce((SELECT enabled FROM public.feature_flags WHERE key = 'perrons'), false)
      AND (coalesce(p.available_for_help, false) OR coalesce(op.competences_disponible, false)) AND coalesce(ep.new_mission_digest, true) AND coalesce(ep.product_emails, true)
      AND NOT EXISTS (SELECT 1 FROM public.suppressed_emails s WHERE lower(s.email) = lower(p.email))
      AND coalesce(p.email, '') <> '' AND p.account_status = 'active' AND p.latitude IS NOT NULL AND p.longitude IS NOT NULL),
  g AS (
    SELECT x.*, p.latitude AS lat, p.longitude AS lng, coalesce(o.created_at, p.opened_at, p.created_at) > now() - interval '7 days' AS is_new
    FROM public.perrons_public() x JOIN public.perrons p ON p.id = x.id LEFT JOIN public.outings o ON o.id = p.outing_id WHERE x.places_left > 0 AND x.scope = 'near'),
  r AS (
    SELECT d.id AS uid, g.*, row_number() OVER (PARTITION BY d.id ORDER BY g.is_new DESC, g.starts_at NULLS LAST, public.outing_distance_km(g.lat, g.lng, d.lat, d.lng)) AS rang
    FROM dest d JOIN g ON public.outing_distance_km(g.lat, g.lng, d.lat, d.lng) <= 30
    WHERE NOT EXISTS (SELECT 1 FROM public.perron_members m WHERE m.perron_id = g.id AND m.user_id = d.id) AND NOT public.perron_blocked(g.id, d.id))
  SELECT d.id, d.email, d.first_name, d.city, count(*) FILTER (WHERE r.is_new)::integer,
    jsonb_agg(jsonb_strip_nulls(jsonb_build_object('activity', r.activity, 'title', r.title, 'month', to_char(r.month, 'YYYY-MM'), 'place', r.place_label, 'people', r.people, 'left', r.places_left,
      'when', CASE WHEN r.starts_at IS NOT NULL THEN public.outing_when_label(r.starts_at) END, 'slug', r.outing_slug)) ORDER BY r.rang)
  FROM dest d JOIN r ON r.uid = d.id AND r.rang <= greatest(1, least(p_max, 5)) GROUP BY d.id, d.email, d.first_name, d.city;
$fn$;

-- ------------------------------------------------------------------ droits
DO $do$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['perron_new_round()', 'perron_hour_label(timestamptz)', 'perron_mail(uuid,text,uuid,jsonb)', 'perron_other_days(uuid,uuid)', 'perron_notify(uuid,text,text,text,uuid,uuid)', 'perron_open(uuid,timestamptz)',
    'perron_settle(uuid,timestamptz)', 'perron_try_elect(uuid)', 'perron_elect(uuid,timestamptz)', 'perron_on_outing_cancelled()', 'perron_follow_outing()', 'perron_log_state()', 'perron_hide_on_reports()', 'perrons_tick(timestamptz)',
    'perrons_purge(timestamptz)', 'perron_weekly_plan(integer)', 'outing_alert_on_publish()', 'outings_place_point()', 'outing_email_enqueue(text,uuid,uuid,text,text)', 'outing_alert_recipients(uuid,timestamptz)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon, authenticated', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO service_role', f);
  END LOOP;
  FOREACH f IN ARRAY ARRAY['perron_join(uuid)', 'perron_reply(uuid,date[],boolean,uuid,boolean)', 'perron_other_day(text,text,date,text,text)', 'group_news_set(boolean)', 'perron_of_outing(uuid)', 'perron_say_yes(text,text,date,text,text,integer,boolean)',
    'perron_fix(uuid,date,time,text,numeric,numeric)', 'perron_postpone(uuid)', 'perron_sorry(uuid,boolean)', 'perron_room(text)', 'perron_idea()'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated, service_role', f);
  END LOOP;
  -- La demande d'entrée et son accord n'ont plus d'usage : on entre d'un oui.
  FOREACH f IN ARRAY ARRAY['perron_request(uuid,text)', 'perron_answer(uuid,boolean)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon, authenticated', f);
  END LOOP;
END $do$;
REVOKE EXECUTE ON FUNCTION public.perron_weekly_plan(integer) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.group_news_set_by_token(text, boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.group_news_set_by_token(text, boolean) TO anon, authenticated, service_role;
