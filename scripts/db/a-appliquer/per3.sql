-- Lot PER3 (30/12/2026) : l'écran du groupe. Conversation, jour au plus grand nombre, idée du mois, signalement.
-- Maquettes validées par Jérémie le 30/12 : https://claude.ai/artifact/RTWq8PfcRAumzvxupD4jHp, versions 16 et 17.
-- Tout reste derrière le drapeau « perrons », éteint. Aucune tâche planifiée n'est créée.

-- ------------------------------------------------------------------ tables
CREATE TABLE IF NOT EXISTS public.perron_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  perron_id uuid NOT NULL REFERENCES public.perrons(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  kind text NOT NULL DEFAULT 'text',
  body text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  hidden_at timestamptz,
  CONSTRAINT perron_messages_kind CHECK (kind IN ('text', 'joined', 'left', 'captain', 'dated')),
  CONSTRAINT perron_messages_body CHECK (char_length(body) <= 1000 AND (kind <> 'text' OR char_length(btrim(body)) >= 1))
);
CREATE INDEX IF NOT EXISTS perron_messages_thread_idx ON public.perron_messages (perron_id, created_at DESC);

-- « Pas ce mois-ci » : l'idée attend le mois suivant.
CREATE TABLE IF NOT EXISTS public.perron_declines (
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  activity text NOT NULL,
  month date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, activity, month)
);

DO $do$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['perron_messages', 'perron_declines'] LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('REVOKE ALL ON public.%I FROM PUBLIC, anon, authenticated', t);
    EXECUTE format('GRANT SELECT ON public.%I TO authenticated', t);
    EXECUTE format('GRANT ALL ON public.%I TO service_role', t);
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', t || '_admin_select', t);
    EXECUTE format('CREATE POLICY %I ON public.%I FOR SELECT TO authenticated USING (public.has_role(auth.uid(), ''admin''::public.app_role))', t || '_admin_select', t);
  END LOOP;
END $do$;

-- ------------------------------------------------------------------ le jour va au plus grand nombre
CREATE OR REPLACE FUNCTION public.perron_best_days(p_perron uuid) RETURNS TABLE (day date, people integer)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  -- per3_groupe : le ou les jours qui réunissent le plus de personnes présentes, deux au moins.
  WITH v AS (
    SELECT d.day, count(*)::integer AS n FROM public.perron_day_votes d
    WHERE d.perron_id = p_perron AND d.day > (now() AT TIME ZONE 'Europe/Paris')::date AND public.perron_in(p_perron, d.user_id)
    GROUP BY d.day)
  SELECT v.day, v.n FROM v WHERE v.n >= 2 AND v.n = (SELECT max(n) FROM v) ORDER BY v.day;
$fn$;

CREATE OR REPLACE FUNCTION public.perron_choose_days(p_perron uuid, p_days date[])
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per1_perron
-- per3_groupe : le mois entier se touche, la limite de huit jours disparaît.
DECLARE v_me uuid := auth.uid(); v_p public.perrons%ROWTYPE; v_today date := (now() AT TIME ZONE 'Europe/Paris')::date; v_days date[];
BEGIN
  IF NOT public.perrons_open_to(v_me) THEN RETURN jsonb_build_object('ok', false, 'reason', 'off'); END IF;
  SELECT * INTO v_p FROM public.perrons WHERE id = p_perron FOR UPDATE;
  IF NOT FOUND OR v_p.status <> 'open' OR NOT public.perron_in(p_perron, v_me) THEN RETURN jsonb_build_object('ok', false, 'reason', 'not_found'); END IF;
  SELECT coalesce(array_agg(DISTINCT d), '{}') INTO v_days FROM unnest(coalesce(p_days, '{}')) d WHERE d IS NOT NULL;
  IF EXISTS (SELECT 1 FROM unnest(v_days) d WHERE d <= v_today OR d < v_p.month OR d > public.perron_closes_on(v_p.month)) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'day');
  END IF;
  INSERT INTO public.perron_days (perron_id, day, proposed_by) SELECT p_perron, d, v_me FROM unnest(v_days) d ON CONFLICT DO NOTHING;
  DELETE FROM public.perron_day_votes WHERE perron_id = p_perron AND user_id = v_me;
  INSERT INTO public.perron_day_votes (perron_id, day, user_id) SELECT p_perron, d, v_me FROM unnest(v_days) d;
  PERFORM public.perron_try_elect(p_perron);
  RETURN jsonb_build_object('ok', true);
END $fn$;

CREATE OR REPLACE FUNCTION public.perron_elect(p_perron uuid, p_now timestamptz) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per3_groupe : le brassard va à une personne libre le jour qui réunit le plus de monde.
-- per1_perron : interne, le perron est déjà verrouillé par l'appelant.
DECLARE v_p public.perrons%ROWTYPE; v_who uuid; v_votes integer;
BEGIN
  SELECT * INTO v_p FROM public.perrons WHERE id = p_perron;
  IF v_p.status <> 'open' OR v_p.captain_id IS NOT NULL OR v_p.offered_id IS NOT NULL OR v_p.captain_open_at IS NOT NULL THEN RETURN NULL; END IF;
  SELECT m.user_id, (SELECT count(*) FROM public.perron_captain_votes v WHERE v.perron_id = p_perron AND v.choice_id = m.user_id AND public.perron_in(p_perron, v.voter_id))
    INTO v_who, v_votes
    FROM public.perron_members m WHERE m.perron_id = p_perron AND m.status = 'in' AND m.captain_ok
     AND (NOT EXISTS (SELECT 1 FROM public.perron_best_days(p_perron))
          OR EXISTS (SELECT 1 FROM public.perron_best_days(p_perron) b JOIN public.perron_day_votes v ON v.perron_id = p_perron AND v.day = b.day AND v.user_id = m.user_id))
   ORDER BY 2 DESC, (SELECT count(*) FROM public.perrons q WHERE q.captain_id = m.user_id AND q.outing_id IS NOT NULL), random() LIMIT 1;
  IF v_who IS NULL THEN
    -- Tout le monde a passé son tour : le brassard est à qui le prend.
    UPDATE public.perrons SET captain_open_at = p_now, updated_at = p_now WHERE id = p_perron;
    PERFORM public.perron_notify(p_perron, 'perron_no_captain', 'Le brassard est libre', public.perron_title(v_p) || ' : qui choisit le jour et le lieu ?');
    RETURN NULL;
  END IF;
  UPDATE public.perrons SET offered_id = v_who, offered_at = p_now, updated_at = p_now WHERE id = p_perron;
  PERFORM public.perron_notify(p_perron, 'perron_captain_offer', CASE WHEN v_votes > 0 THEN 'Capitaine, c''est vous ?' ELSE 'Le sort est tombé sur vous' END,
    public.perron_title(v_p) || CASE WHEN v_votes > 0 THEN ' : le brassard vous est proposé.' ELSE ' : le brassard est pour vous, si vous voulez.' END, NULL, v_who);
  RETURN v_who;
END $fn$;

CREATE OR REPLACE FUNCTION public.perron_fix(p_perron uuid, p_day date, p_time time, p_place_label text, p_latitude numeric DEFAULT NULL, p_longitude numeric DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per1_perron
-- per3_groupe : le jour va au plus grand nombre, le capitaine tranche entre les jours à égalité.
DECLARE
  v_me uuid := auth.uid(); v_p public.perrons%ROWTYPE; v_seats integer; v_outing uuid; v_slug text; v_title text;
  v_starts timestamptz; v_place text := btrim(coalesce(p_place_label, '')); v_member record;
BEGIN
  IF NOT public.perrons_open_to(v_me) THEN RETURN jsonb_build_object('ok', false, 'reason', 'off'); END IF;
  SELECT * INTO v_p FROM public.perrons WHERE id = p_perron FOR UPDATE;
  IF NOT FOUND OR v_p.status <> 'open' OR NOT public.perron_in(p_perron, v_me) THEN RETURN jsonb_build_object('ok', false, 'reason', 'not_found'); END IF;
  IF v_p.captain_id IS DISTINCT FROM v_me THEN RETURN jsonb_build_object('ok', false, 'reason', 'not_captain'); END IF;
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
  -- Places déjà prises par le capitaine et par ceux qui viennent à deux : les inscrits comptent chacun pour un.
  SELECT greatest(1, coalesce(sum(seats), 0) - count(*) + 1) INTO v_seats FROM public.perron_members m WHERE m.perron_id = p_perron AND m.status = 'in'
    AND EXISTS (SELECT 1 FROM public.perron_day_votes v WHERE v.perron_id = p_perron AND v.day = p_day AND v.user_id = m.user_id);
  v_title := left(public.perron_activity_label(v_p.activity, v_p.activity_note) || ' ' || public.perron_place(v_p.scope, v_p.place_label), 80);
  INSERT INTO public.outings (organizer_id, slug, title, category, activity, activity_note, starts_at, place_kind, place_label, city, latitude, longitude, capacity, reserved, place_exact)
  VALUES (v_me, '', v_title, v_p.category, v_p.activity, v_p.activity_note, v_starts, 'public', v_place, v_p.place_label,
          coalesce(p_latitude, v_p.latitude), coalesce(p_longitude, v_p.longitude), least(20, greatest(v_p.capacity, v_seats + 1)), v_seats, p_latitude IS NOT NULL AND p_longitude IS NOT NULL)
  RETURNING id, slug INTO v_outing, v_slug;
  FOR v_member IN SELECT v.user_id FROM public.perron_day_votes v WHERE v.perron_id = p_perron AND v.day = p_day AND v.user_id <> v_me AND public.perron_in(p_perron, v.user_id) LOOP
    INSERT INTO public.outing_attendees (outing_id, user_id, status, source) VALUES (v_outing, v_member.user_id, 'going', 'perron');
  END LOOP;
  UPDATE public.perrons SET status = 'dated', outing_id = v_outing, updated_at = now() WHERE id = p_perron;
  PERFORM public.perron_notify(p_perron, 'perron_dated', 'La date est fixée : le ' || to_char(p_day, 'DD/MM'), v_title || ', ' || to_char(p_time, 'HH24 "h" MI') || ', ' || v_place || '.', v_me);
  RETURN jsonb_build_object('ok', true, 'outing', v_outing, 'slug', v_slug);
END $fn$;

-- ------------------------------------------------------------------ la conversation
-- Les moments du groupe s'écrivent d'eux-mêmes : arrivée, départ, capitaine, date.
CREATE OR REPLACE FUNCTION public.perron_log_member() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per3_groupe
BEGIN
  IF TG_OP = 'INSERT' OR OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO public.perron_messages (perron_id, user_id, kind) VALUES (NEW.perron_id, NEW.user_id, CASE WHEN NEW.status = 'in' THEN 'joined' ELSE 'left' END);
  END IF;
  RETURN NEW;
END $fn$;
DROP TRIGGER IF EXISTS trg_perron_log_member ON public.perron_members;
CREATE TRIGGER trg_perron_log_member AFTER INSERT OR UPDATE OF status ON public.perron_members FOR EACH ROW EXECUTE FUNCTION public.perron_log_member();

CREATE OR REPLACE FUNCTION public.perron_log_state() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per3_groupe
BEGIN
  IF NEW.captain_id IS NOT NULL AND NEW.captain_id IS DISTINCT FROM OLD.captain_id THEN
    INSERT INTO public.perron_messages (perron_id, user_id, kind) VALUES (NEW.id, NEW.captain_id, 'captain');
  END IF;
  IF NEW.status = 'dated' AND OLD.status <> 'dated' AND NEW.captain_id IS NOT NULL THEN
    INSERT INTO public.perron_messages (perron_id, user_id, kind) VALUES (NEW.id, NEW.captain_id, 'dated');
  END IF;
  RETURN NEW;
END $fn$;
DROP TRIGGER IF EXISTS trg_perron_log_state ON public.perrons;
CREATE TRIGGER trg_perron_log_state AFTER UPDATE OF captain_id, status ON public.perrons FOR EACH ROW EXECUTE FUNCTION public.perron_log_state();

-- Une alerte par personne tant qu'elle n'a pas ouvert la précédente. Entre deux personnes bloquées, rien ne passe.
CREATE OR REPLACE FUNCTION public.perron_say(p_perron uuid, p_body text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per3_groupe
DECLARE v_me uuid := auth.uid(); v_p public.perrons%ROWTYPE; v_body text := btrim(coalesce(p_body, '')); v_id uuid; v_name text;
BEGIN
  IF NOT public.perrons_open_to(v_me) THEN RETURN jsonb_build_object('ok', false, 'reason', 'off'); END IF;
  SELECT * INTO v_p FROM public.perrons WHERE id = p_perron;
  IF NOT FOUND OR NOT public.perron_in(p_perron, v_me) THEN RETURN jsonb_build_object('ok', false, 'reason', 'not_found'); END IF;
  IF v_p.status = 'closed' THEN RETURN jsonb_build_object('ok', false, 'reason', 'closed'); END IF;
  IF char_length(v_body) NOT BETWEEN 1 AND 1000 THEN RETURN jsonb_build_object('ok', false, 'reason', 'length'); END IF;
  IF (SELECT count(*) FROM public.perron_messages m WHERE m.user_id = v_me AND m.kind = 'text' AND m.created_at > now() - interval '1 hour') >= 60 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'too_many');
  END IF;
  INSERT INTO public.perron_messages (perron_id, user_id, body) VALUES (p_perron, v_me, v_body) RETURNING id INTO v_id;
  BEGIN
    SELECT coalesce(nullif(btrim(first_name), ''), 'Un membre') INTO v_name FROM public.profiles WHERE id = v_me;
    INSERT INTO public.notifications (user_id, type, title, body, link)
    SELECT m.user_id, 'perron_message', 'Du nouveau dans votre groupe', v_name || ' a écrit. ' || public.perron_title(v_p) || '.', '/perron/' || v_p.slug
    FROM public.perron_members m WHERE m.perron_id = p_perron AND m.status = 'in' AND m.user_id <> v_me AND NOT public.members_blocked(v_me, m.user_id)
      AND NOT EXISTS (SELECT 1 FROM public.notifications n WHERE n.user_id = m.user_id AND n.type = 'perron_message' AND n.link = '/perron/' || v_p.slug AND n.read_at IS NULL);
  EXCEPTION WHEN OTHERS THEN NULL; -- la cloche ne bloque jamais un message
  END;
  RETURN jsonb_build_object('ok', true, 'id', v_id);
END $fn$;

CREATE OR REPLACE FUNCTION public.perron_notify(p_perron uuid, p_type text, p_title text, p_body text, p_except uuid DEFAULT NULL, p_only uuid DEFAULT NULL)
RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per1_perron
-- per3_groupe : à l'écran on dit « groupe » ; les titres écrits par perrons_tick suivent ici.
DECLARE v_slug text; v_count integer := 0;
BEGIN
  SELECT slug INTO v_slug FROM public.perrons WHERE id = p_perron;
  INSERT INTO public.notifications (user_id, type, title, body, link)
  SELECT x.id, p_type, replace(p_title, 'Le perron ', 'Le groupe '), replace(p_body, 'autres perrons ouverts', 'autres groupes ouverts'), '/perron/' || v_slug
  FROM (SELECT m.user_id AS id FROM public.perron_members m
         WHERE p_only IS NULL AND m.perron_id = p_perron AND m.status = 'in' AND m.user_id IS DISTINCT FROM p_except
        UNION SELECT p_only WHERE p_only IS NOT NULL) x;
  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
EXCEPTION WHEN OTHERS THEN
  RETURN 0; -- la cloche ne bloque jamais un geste
END $fn$;

-- Chacun lit depuis son arrivée. Les textes d'une personne bloquée disparaissent, ses arrivées et départs restent.
CREATE OR REPLACE FUNCTION public.perron_thread(p_perron uuid, p_before timestamptz DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
-- per3_groupe
DECLARE v_me uuid := auth.uid(); v_since timestamptz;
BEGIN
  SELECT m.joined_at INTO v_since FROM public.perron_members m WHERE m.perron_id = p_perron AND m.user_id = v_me AND m.status = 'in';
  IF v_since IS NULL OR NOT public.perrons_open_to(v_me) THEN RETURN jsonb_build_object('ok', false, 'reason', 'not_found'); END IF;
  RETURN (SELECT jsonb_build_object('ok', true, 'more', count(*) > 50, 'messages', coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'user_id', x.user_id, 'first_name', x.first_name, 'avatar_url', x.avatar_url,
      'kind', x.kind, 'body', x.body, 'hidden', x.hidden, 'at', x.created_at) ORDER BY x.created_at, x.id) FILTER (WHERE x.rang <= 50), '[]'::jsonb))
    FROM (SELECT m.id, m.user_id, p.first_name, p.avatar_url, m.kind, CASE WHEN m.hidden_at IS NULL THEN m.body ELSE '' END AS body, m.hidden_at IS NOT NULL AS hidden, m.created_at,
                 row_number() OVER (ORDER BY m.created_at DESC, m.id DESC) AS rang
          FROM public.perron_messages m JOIN public.profiles p ON p.id = m.user_id
          WHERE m.perron_id = p_perron AND m.created_at >= v_since AND (p_before IS NULL OR m.created_at < p_before)
            AND (m.kind <> 'text' OR NOT public.members_blocked(v_me, m.user_id))
          ORDER BY m.created_at DESC, m.id DESC LIMIT 51) x);
END $fn$;

-- Ouvrir le groupe éteint ses alertes.
CREATE OR REPLACE FUNCTION public.perron_seen(p_slug text) RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path = public AS $fn$
  -- per3_groupe
  UPDATE public.notifications SET read_at = now() WHERE user_id = auth.uid() AND link = '/perron/' || p_slug AND read_at IS NULL;
$fn$;

-- ------------------------------------------------------------------ la page du groupe
CREATE OR REPLACE FUNCTION public.perron_room(p_slug text) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
-- per3_groupe : perron_detail, complété de ce que l'écran affiche.
DECLARE v_me uuid := auth.uid(); v_d jsonb := public.perron_detail(p_slug); v_p public.perrons%ROWTYPE; v_o public.outings%ROWTYPE;
BEGIN
  IF NOT coalesce((v_d ->> 'ok')::boolean, false) OR NOT coalesce((v_d ->> 'inside')::boolean, false) THEN RETURN v_d; END IF;
  SELECT * INTO v_p FROM public.perrons WHERE slug = p_slug;
  SELECT * INTO v_o FROM public.outings WHERE id = v_p.outing_id;
  RETURN v_d || jsonb_build_object(
    'today', (now() AT TIME ZONE 'Europe/Paris')::date,
    'best_days', (SELECT coalesce(jsonb_agg(b.day ORDER BY b.day), '[]'::jsonb) FROM public.perron_best_days(v_p.id) b),
    'vote_ends_at', CASE WHEN v_p.status = 'open' THEN v_p.opened_at + interval '24 hours' END,
    'answered', (SELECT coalesce(jsonb_agg(DISTINCT x.id), '[]'::jsonb) FROM (SELECT d.user_id AS id FROM public.perron_day_votes d WHERE d.perron_id = v_p.id AND public.perron_in(v_p.id, d.user_id)) x),
    'outing', CASE WHEN v_o.id IS NOT NULL THEN jsonb_build_object('id', v_o.id, 'slug', v_o.slug, 'title', v_o.title, 'starts_at', v_o.starts_at, 'place', v_o.place_label, 'status', v_o.status,
        'past', v_o.starts_at <= now(), 'lat', v_o.latitude, 'lng', v_o.longitude, 'exact', v_o.place_exact,
        'going', v_o.organizer_id = v_me OR EXISTS (SELECT 1 FROM public.outing_attendees a WHERE a.outing_id = v_o.id AND a.user_id = v_me AND a.status = 'going'),
        'left', greatest(0, v_o.capacity - v_o.reserved - (SELECT count(*) FROM public.outing_attendees a WHERE a.outing_id = v_o.id AND a.status = 'going'))) END,
    'blocked', (SELECT coalesce(jsonb_agg(m.user_id), '[]'::jsonb) FROM public.perron_members m JOIN public.blocked_users b ON b.blocker_id = v_me AND b.blocked_id = m.user_id WHERE m.perron_id = v_p.id AND m.status = 'in'));
END $fn$;

-- ------------------------------------------------------------------ l'idée du mois, sur l'accueil
CREATE OR REPLACE FUNCTION public.perron_tastes() RETURNS TABLE (taste text, activity text, category text)
LANGUAGE sql IMMUTABLE AS $fn$
  -- per3_groupe : un centre d'intérêt du profil, une activité.
  VALUES ('Randonnée', 'randonnee', 'balades'), ('Cuisine', 'cuisine', 'repas'), ('Lecture', 'lecture', 'culture'), ('Jardinage', 'jardinage', 'jardin'), ('Potager', 'jardinage', 'jardin'),
         ('Cinéma', 'cinema', 'culture'), ('Vélo', 'velo', 'velo'), ('Yoga', 'yoga', 'velo'), ('Bricolage', 'bricolage', 'ateliers'), ('Course à pied', 'course', 'velo'),
         ('Jeux de société', 'jeux_societe', 'jeux'), ('Couture et tricot', 'couture', 'ateliers');
$fn$;

CREATE OR REPLACE FUNCTION public.perron_idea() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
-- per3_groupe : une seule chose à la fois. D'abord un groupe où l'on m'attend, puis un groupe en cours, puis une question.
DECLARE v_me uuid := auth.uid(); v_today date := (now() AT TIME ZONE 'Europe/Paris')::date; v_month date := date_trunc('month', v_today)::date;
  v_lat numeric; v_lng numeric; v_city text; v_room jsonb; v_idea jsonb;
BEGIN
  IF NOT public.perrons_open_to(v_me) THEN RETURN jsonb_build_object('state', 'none'); END IF;
  IF public.perron_closes_on(v_month) < v_today + 14 THEN v_month := (v_month + interval '1 month')::date; END IF;

  SELECT jsonb_build_object('state', CASE WHEN p.status = 'waiting' THEN 'waiting' ELSE 'room' END, 'perron', p.id, 'slug', p.slug, 'title', public.perron_title(p), 'activity', p.activity, 'activity_note', p.activity_note,
      'month', p.month, 'status', p.status, 'needs_me', r.needs_me, 'place_label', p.place_label, 'starts_at', o.starts_at, 'meeting', o.place_label,
      'people', (SELECT coalesce(jsonb_agg(jsonb_build_object('id', pr.id, 'first_name', pr.first_name, 'avatar_url', pr.avatar_url) ORDER BY m.joined_at), '[]'::jsonb)
                 FROM public.perron_members m JOIN public.profiles pr ON pr.id = m.user_id WHERE m.perron_id = p.id AND m.status = 'in' AND m.user_id <> v_me)) INTO v_room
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
        g.id AS perron, g.slug, public.perron_seats(g.id) AS people
      FROM mine m LEFT JOIN LATERAL (
        SELECT p.id, p.slug FROM public.perrons p WHERE p.activity = m.activity AND p.month = v_month AND p.scope = 'near' AND p.status = 'open' AND p.hidden_at IS NULL
          AND public.outing_distance_km(p.latitude, p.longitude, v_lat, v_lng) <= 30 AND public.perron_seats(p.id) < p.capacity AND NOT public.perron_blocked(p.id, v_me)
        ORDER BY public.outing_distance_km(p.latitude, p.longitude, v_lat, v_lng) LIMIT 1) g ON true)
    SELECT jsonb_build_object('state', 'ask', 'activity', s.activity, 'category', s.category, 'month', v_month, 'city', v_city, 'others', s.others, 'perron', s.perron, 'people', coalesce(s.people, 0)) INTO v_idea
    FROM scored s WHERE s.others > 0 OR s.perron IS NOT NULL ORDER BY (s.perron IS NOT NULL) DESC, s.others DESC, s.activity LIMIT 1;
  END IF;
  RETURN coalesce(v_idea, v_room, jsonb_build_object('state', 'none'));
END $fn$;

CREATE OR REPLACE FUNCTION public.perron_decline(p_activity text, p_month date) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per3_groupe
BEGIN
  IF NOT public.perrons_open_to(auth.uid()) OR p_month IS NULL OR NOT EXISTS (SELECT 1 FROM public.perron_tastes() t WHERE t.activity = p_activity) THEN RETURN jsonb_build_object('ok', false); END IF;
  INSERT INTO public.perron_declines (user_id, activity, month) VALUES (auth.uid(), p_activity, date_trunc('month', p_month)::date) ON CONFLICT DO NOTHING;
  RETURN jsonb_build_object('ok', true);
END $fn$;

-- ------------------------------------------------------------------ signaler
-- Deux membres différents signalent le même message : il se masque en attendant la relecture.
CREATE OR REPLACE FUNCTION public.perron_hide_on_reports() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per3_groupe
BEGIN
  IF NEW.target_type <> 'perron_message' THEN RETURN NEW; END IF;
  -- Un message se signale depuis son groupe.
  IF NOT EXISTS (SELECT 1 FROM public.perron_messages m JOIN public.perron_members g ON g.perron_id = m.perron_id AND g.user_id = NEW.reporter_id WHERE m.id = NEW.target_id AND m.kind = 'text' AND m.user_id <> NEW.reporter_id) THEN
    RAISE EXCEPTION 'REPORT_TARGET_UNKNOWN' USING ERRCODE = '42501';
  END IF;
  IF (SELECT count(DISTINCT r.reporter_id) FROM public.reports r WHERE r.target_type = 'perron_message' AND r.target_id = NEW.target_id AND r.status = 'new') >= 2 THEN
    UPDATE public.perron_messages SET hidden_at = now() WHERE id = NEW.target_id AND hidden_at IS NULL;
  END IF;
  RETURN NEW;
END $fn$;
DROP TRIGGER IF EXISTS trg_perron_hide_on_reports ON public.reports;
CREATE TRIGGER trg_perron_hide_on_reports AFTER INSERT ON public.reports FOR EACH ROW EXECUTE FUNCTION public.perron_hide_on_reports();

-- Corps de production repris (0174), une source de plus : les messages d'un groupe.
CREATE OR REPLACE FUNCTION public.admin_open_reports()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $fn$
-- out2_signalements
-- per3_groupe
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
      SELECT pm.user_id, public.perron_title(pp), pm.body, pp.place_label, pm.created_at, NULL, pm.hidden_at IS NOT NULL, NULL
        FROM public.perron_messages pm JOIN public.perrons pp ON pp.id = pm.perron_id WHERE r.kind = 'perron_message' AND pm.id = r.target_id
      UNION ALL
      SELECT p.id, p.first_name, p.bio, p.city, NULL, NULL, p.account_status <> 'active', NULL
        FROM public.profiles p WHERE r.kind = 'profile' AND p.id = r.target_id
    ) t ON true
    LEFT JOIN public.profiles rp ON rp.id = r.reporter_id
    LEFT JOIN public.profiles op ON op.id = t.owner_id);
END $fn$;

-- ------------------------------------------------------------------ conservation
-- Trente jours après la fermeture, la conversation s'efface, sauf un message dont le signalement est en cours. À planifier à l'ouverture.
CREATE OR REPLACE FUNCTION public.perrons_purge(p_now timestamptz DEFAULT now()) RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per3_groupe
DECLARE v_n integer;
BEGIN
  DELETE FROM public.perron_messages m USING public.perrons p
   WHERE p.id = m.perron_id AND p.status = 'closed' AND p.closed_at <= p_now - interval '30 days'
     AND NOT EXISTS (SELECT 1 FROM public.reports r WHERE r.target_type = 'perron_message' AND r.target_id = m.id AND r.status IN ('new', 'in_progress'));
  GET DIAGNOSTICS v_n = ROW_COUNT;
  DELETE FROM public.perron_declines WHERE month < (date_trunc('month', p_now) - interval '3 months')::date;
  RETURN v_n;
END $fn$;

-- ------------------------------------------------------------------ droits
DO $do$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['perron_best_days(uuid)', 'perron_elect(uuid,timestamptz)', 'perron_log_member()', 'perron_log_state()', 'perron_hide_on_reports()', 'perrons_purge(timestamptz)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon, authenticated', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO service_role', f);
  END LOOP;
  FOREACH f IN ARRAY ARRAY['perron_say(uuid,text)', 'perron_thread(uuid,timestamptz)', 'perron_seen(text)', 'perron_room(text)', 'perron_idea()', 'perron_decline(text,date)', 'perron_choose_days(uuid,date[])',
    'perron_fix(uuid,date,time,text,numeric,numeric)', 'admin_open_reports()'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated, service_role', f);
  END LOOP;
END $do$;
