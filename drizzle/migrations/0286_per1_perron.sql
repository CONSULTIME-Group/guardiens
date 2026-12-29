-- Lot PER1 (29/12/2026, principe et règles validés par Jérémie, 20 h 57 et 21 h 38) : le perron.
-- Un membre dit « Ça me dit » (une activité, un mois). À deux, le perron s'ouvre : on choisit la date
-- ensemble, d'autres demandent à rejoindre, chacun vote pour un capitaine, qui fixe le jour, l'heure et le lieu.
-- Cadrage : document de projet claude/lots/tables-ca-me-dit-29-decembre-2026.md.
--   public.perrons               : une activité, un coin ou une destination, un mois
--   public.perron_members        : les personnes présentes ; perron_captain_votes : leur vote, secret
--   public.perron_requests       : les demandes à rejoindre ; perron_request_votes : les réponses
--   public.perron_days, perron_day_votes : les jours proposés et ceux qui vont à chacun
--   public.public_perrons        : lecture ouverte aux visiteurs, sans prénom ni position
-- Toutes les écritures passent par les fonctions. Une date fixée crée une sortie ordinaire (outings).
-- Drapeau feature_flags.perrons éteint à la création : seuls les admins peuvent essayer.
-- Aucune donnée existante modifiée. Rejouable. Repère : per1_perron.

INSERT INTO public.feature_flags (key, enabled, description)
VALUES ('perrons', false, 'Le perron : « Ça me dit », date choisie ensemble, puis sortie (lot PER1)')
ON CONFLICT (key) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.perrons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  category text NOT NULL,
  activity text NOT NULL,
  activity_note text,
  month date NOT NULL,
  scope text NOT NULL DEFAULT 'near',
  place_label text NOT NULL,
  latitude numeric,
  longitude numeric,
  capacity integer NOT NULL DEFAULT 6,
  origin text NOT NULL DEFAULT 'wish',
  status text NOT NULL DEFAULT 'waiting',
  captain_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  captain_since timestamptz,
  offered_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  offered_at timestamptz,
  captain_open_at timestamptz,
  outing_id uuid REFERENCES public.outings(id) ON DELETE SET NULL,
  opened_at timestamptz,
  alone_since timestamptz,
  postponed integer NOT NULL DEFAULT 0,
  reminded_at timestamptz,
  closing_notice_at timestamptz,
  closing_last_at timestamptz,
  closed_at timestamptz,
  hidden_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT perrons_category CHECK (category IN ('jeux', 'balades', 'chiens', 'velo', 'jardin', 'repas', 'culture', 'ateliers', 'autre')),
  CONSTRAINT perrons_activity CHECK (activity ~ '^[a-z_]{2,30}$'),
  CONSTRAINT perrons_activity_note CHECK ((activity = 'autre') = (activity_note IS NOT NULL) AND (activity_note IS NULL OR char_length(btrim(activity_note)) BETWEEN 2 AND 40)),
  CONSTRAINT perrons_month CHECK (extract(day FROM month) = 1),
  CONSTRAINT perrons_scope CHECK (scope IN ('near', 'destination')),
  CONSTRAINT perrons_place_label CHECK (char_length(btrim(place_label)) BETWEEN 2 AND 80),
  CONSTRAINT perrons_capacity CHECK (capacity BETWEEN 2 AND 20),
  CONSTRAINT perrons_origin CHECK (origin IN ('wish', 'member')),
  CONSTRAINT perrons_status CHECK (status IN ('waiting', 'open', 'dated', 'closed')),
  CONSTRAINT perrons_postponed CHECK (postponed BETWEEN 0 AND 2)
);
CREATE INDEX IF NOT EXISTS perrons_match_idx ON public.perrons (activity, month) WHERE status IN ('waiting', 'open') AND hidden_at IS NULL;

CREATE TABLE IF NOT EXISTS public.perron_members (
  perron_id uuid NOT NULL REFERENCES public.perrons(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'in',
  seats integer NOT NULL DEFAULT 1,
  with_dog boolean NOT NULL DEFAULT false,
  pace text,
  wants text,
  captain_ok boolean NOT NULL DEFAULT true,
  joined_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (perron_id, user_id),
  CONSTRAINT perron_members_status CHECK (status IN ('in', 'left')),
  CONSTRAINT perron_members_seats CHECK (seats IN (1, 2)),
  CONSTRAINT perron_members_pace CHECK (pace IS NULL OR pace IN ('tranquille', 'bon_pas', 'peu_importe')),
  CONSTRAINT perron_members_wants CHECK (wants IS NULL OR wants IN ('activite', 'rencontre', 'les_deux'))
);
CREATE INDEX IF NOT EXISTS perron_members_user_idx ON public.perron_members (user_id) WHERE status = 'in';

CREATE TABLE IF NOT EXISTS public.perron_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  perron_id uuid NOT NULL REFERENCES public.perrons(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  message text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  decided_at timestamptz,
  CONSTRAINT perron_requests_message CHECK (char_length(message) <= 300),
  CONSTRAINT perron_requests_status CHECK (status IN ('pending', 'accepted', 'later', 'withdrawn'))
);
CREATE UNIQUE INDEX IF NOT EXISTS perron_requests_one_pending ON public.perron_requests (perron_id, user_id) WHERE status = 'pending';

CREATE TABLE IF NOT EXISTS public.perron_request_votes (
  request_id uuid NOT NULL REFERENCES public.perron_requests(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  welcome boolean NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (request_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.perron_days (
  perron_id uuid NOT NULL REFERENCES public.perrons(id) ON DELETE CASCADE,
  day date NOT NULL,
  proposed_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  PRIMARY KEY (perron_id, day)
);

CREATE TABLE IF NOT EXISTS public.perron_day_votes (
  perron_id uuid NOT NULL,
  day date NOT NULL,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  PRIMARY KEY (perron_id, day, user_id),
  FOREIGN KEY (perron_id, day) REFERENCES public.perron_days(perron_id, day) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS public.perron_captain_votes (
  perron_id uuid NOT NULL REFERENCES public.perrons(id) ON DELETE CASCADE,
  voter_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  choice_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  PRIMARY KEY (perron_id, voter_id),
  CONSTRAINT perron_captain_votes_other CHECK (choice_id IS DISTINCT FROM voter_id)
);

-- Aucune lecture ni écriture directe par un membre : tout passe par les fonctions.
DO $do$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['perrons', 'perron_members', 'perron_requests', 'perron_request_votes', 'perron_days', 'perron_day_votes', 'perron_captain_votes'] LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('REVOKE ALL ON public.%I FROM PUBLIC, anon, authenticated', t);
    EXECUTE format('GRANT SELECT ON public.%I TO authenticated', t);
    EXECUTE format('GRANT ALL ON public.%I TO service_role', t);
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', t || '_admin_select', t);
    EXECUTE format('CREATE POLICY %I ON public.%I FOR SELECT TO authenticated USING (public.has_role(auth.uid(), ''admin''::public.app_role))', t || '_admin_select', t);
  END LOOP;
END $do$;

-- Une inscription venue du perron se reconnaît parmi les inscrits d'une sortie.
ALTER TABLE public.outing_attendees DROP CONSTRAINT IF EXISTS outing_attendees_source;
ALTER TABLE public.outing_attendees ADD CONSTRAINT outing_attendees_source CHECK (source IN ('site', 'lien', 'alerte', 'garde', 'perron'));

-- ------------------------------------------------------------------ aides internes

CREATE OR REPLACE FUNCTION public.perrons_open_to(p_user uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  -- per1_perron
  SELECT p_user IS NOT NULL
    AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = p_user AND coalesce(p.account_status, 'active') = 'active')
    AND (coalesce((SELECT enabled FROM public.feature_flags WHERE key = 'perrons'), false)
         OR public.has_role(p_user, 'admin'::public.app_role));
$fn$;

CREATE OR REPLACE FUNCTION public.perron_in(p_perron uuid, p_user uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  -- per1_perron
  SELECT EXISTS (SELECT 1 FROM public.perron_members m WHERE m.perron_id = p_perron AND m.user_id = p_user AND m.status = 'in');
$fn$;

CREATE OR REPLACE FUNCTION public.perron_seats(p_perron uuid) RETURNS integer
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  -- per1_perron
  SELECT coalesce(sum(m.seats), 0)::integer FROM public.perron_members m WHERE m.perron_id = p_perron AND m.status = 'in';
$fn$;

-- Deux personnes dont l'une a bloqué l'autre ne se retrouvent jamais sur le même perron.
CREATE OR REPLACE FUNCTION public.perron_blocked(p_perron uuid, p_user uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  -- per1_perron
  SELECT EXISTS (
    SELECT 1 FROM public.perron_members m
    JOIN public.blocked_users b
      ON (b.blocker_id = m.user_id AND b.blocked_id = p_user) OR (b.blocker_id = p_user AND b.blocked_id = m.user_id)
    WHERE m.perron_id = p_perron AND m.status = 'in');
$fn$;

CREATE OR REPLACE FUNCTION public.perron_activity_label(p_activity text, p_note text) RETURNS text
LANGUAGE sql IMMUTABLE AS $fn$
  -- per1_perron : libellés de src/lib/outings.ts, tournés pour une annonce.
  SELECT CASE p_activity
    WHEN 'belote' THEN 'Une belote' WHEN 'tarot' THEN 'Un tarot' WHEN 'echecs' THEN 'Une partie d''échecs'
    WHEN 'jeux_societe' THEN 'Une partie de jeux de société' WHEN 'petanque' THEN 'Une pétanque'
    WHEN 'randonnee' THEN 'Une randonnée' WHEN 'marche' THEN 'Une marche' WHEN 'course' THEN 'Une course à pied'
    WHEN 'velo' THEN 'Une sortie à vélo' WHEN 'football' THEN 'Un football' WHEN 'rugby' THEN 'Un rugby'
    WHEN 'basket' THEN 'Un basket' WHEN 'tennis' THEN 'Un tennis' WHEN 'badminton' THEN 'Un badminton'
    WHEN 'tennis_table' THEN 'Un tennis de table' WHEN 'natation' THEN 'Une séance de natation' WHEN 'yoga' THEN 'Une séance de yoga'
    WHEN 'balade_chiens' THEN 'Une balade avec les chiens' WHEN 'jardinage' THEN 'Un moment au jardin'
    WHEN 'repas_partage' THEN 'Un repas partagé' WHEN 'cuisine' THEN 'Un atelier cuisine' WHEN 'bricolage' THEN 'Un atelier bricolage'
    WHEN 'couture' THEN 'Un atelier couture' WHEN 'visite' THEN 'Une visite' WHEN 'cinema' THEN 'Un cinéma' WHEN 'lecture' THEN 'Un échange de lectures'
    WHEN 'autre' THEN upper(left(btrim(p_note), 1)) || substr(btrim(p_note), 2)
    ELSE NULL END;
$fn$;

CREATE OR REPLACE FUNCTION public.perron_month_label(p_month date) RETURNS text
LANGUAGE sql IMMUTABLE AS $fn$
  -- per1_perron
  SELECT (ARRAY['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'])[extract(month FROM p_month)::int]
         || ' ' || extract(year FROM p_month)::int;
$fn$;

-- « près d'Annecy », « près du Mans », « à Val Thorens », « au Havre ».
CREATE OR REPLACE FUNCTION public.perron_place(p_scope text, p_label text) RETURNS text
LANGUAGE sql IMMUTABLE AS $fn$
  -- per1_perron
  SELECT CASE
    WHEN p_label ~ '^Le ' THEN CASE WHEN p_scope = 'near' THEN 'près du ' ELSE 'au ' END || substr(p_label, 4)
    WHEN p_label ~ '^Les ' THEN CASE WHEN p_scope = 'near' THEN 'près des ' ELSE 'aux ' END || substr(p_label, 5)
    WHEN p_scope <> 'near' THEN 'à ' || p_label
    WHEN p_label ~* '^[aeiouyàâäéèêëîïôöùûüœæh]' THEN 'près d''' || p_label
    ELSE 'près de ' || p_label END;
$fn$;

CREATE OR REPLACE FUNCTION public.perron_title(p public.perrons) RETURNS text
LANGUAGE sql IMMUTABLE AS $fn$
  -- per1_perron
  SELECT public.perron_activity_label(p.activity, p.activity_note)
    || ' ' || public.perron_place(p.scope, p.place_label)
    || ' en ' || public.perron_month_label(p.month);
$fn$;

-- Dernier jour du mois, compté à Paris : un perron sans date ferme ce soir-là.
CREATE OR REPLACE FUNCTION public.perron_closes_on(p_month date) RETURNS date
LANGUAGE sql IMMUTABLE AS $fn$
  -- per1_perron
  SELECT (p_month + interval '1 month' - interval '1 day')::date;
$fn$;

CREATE OR REPLACE FUNCTION public.perron_notify(p_perron uuid, p_type text, p_title text, p_body text, p_except uuid DEFAULT NULL, p_only uuid DEFAULT NULL)
RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per1_perron
DECLARE v_slug text; v_count integer := 0;
BEGIN
  SELECT slug INTO v_slug FROM public.perrons WHERE id = p_perron;
  INSERT INTO public.notifications (user_id, type, title, body, link)
  SELECT x.id, p_type, p_title, p_body, '/perron/' || v_slug
  FROM (SELECT m.user_id AS id FROM public.perron_members m
         WHERE p_only IS NULL AND m.perron_id = p_perron AND m.status = 'in' AND m.user_id IS DISTINCT FROM p_except
        UNION SELECT p_only WHERE p_only IS NOT NULL) x;
  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
EXCEPTION WHEN OTHERS THEN
  RETURN 0; -- la cloche ne bloque jamais un geste
END $fn$;

-- Trois jours de week-end du mois, à huit jours d'ici au moins quand le mois le permet, sinon à trois jours.
CREATE OR REPLACE FUNCTION public.perron_fill_days(p_perron uuid, p_today date) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per1_perron
DECLARE v_month date;
BEGIN
  SELECT month INTO v_month FROM public.perrons WHERE id = p_perron;
  INSERT INTO public.perron_days (perron_id, day)
  SELECT p_perron, d.day FROM (
    SELECT g::date AS day
    FROM generate_series(v_month::timestamp, public.perron_closes_on(v_month)::timestamp, interval '1 day') g
    WHERE extract(isodow FROM g) IN (6, 7) AND g::date >= p_today + 3
    ORDER BY (g::date < p_today + 8), g LIMIT 3) d
  ON CONFLICT DO NOTHING;
END $fn$;

-- Le perron s'ouvre dès qu'une deuxième personne est là.
CREATE OR REPLACE FUNCTION public.perron_open(p_perron uuid, p_now timestamptz) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per1_perron
DECLARE v_p public.perrons%ROWTYPE;
BEGIN
  UPDATE public.perrons SET status = 'open', opened_at = coalesce(opened_at, p_now), alone_since = NULL, reminded_at = NULL, updated_at = p_now
   WHERE id = p_perron AND status = 'waiting' RETURNING * INTO v_p;
  IF NOT FOUND THEN RETURN; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.perron_days d WHERE d.perron_id = p_perron) THEN
    PERFORM public.perron_fill_days(p_perron, (p_now AT TIME ZONE 'Europe/Paris')::date);
  END IF;
  PERFORM public.perron_notify(p_perron, 'perron_open', 'On vous attend sur le perron',
    public.perron_title(v_p) || ' : vous êtes deux. Choisissez votre jour.');
END $fn$;

CREATE OR REPLACE FUNCTION public.perron_child_care(p_text text) RETURNS boolean
LANGUAGE sql IMMUTABLE AS $fn$
  -- per1_perron : même règle que les sorties, la garde d'enfants reste hors de Guardiens.
  SELECT coalesce(p_text, '') ~* '\ygardes?\s+d[''’]\s*enfants?\y'
      OR coalesce(p_text, '') ~* '\ybaby[\s-]?sitt?(ing|eur|euse|er)?\y'
      OR coalesce(p_text, '') ~* '\ynounou\y';
$fn$;

-- ------------------------------------------------------------------ gestes des membres

-- « Ça me dit » (p_public faux) ou « Lancer mon idée » (p_public vrai, annonce visible tout de suite).
CREATE OR REPLACE FUNCTION public.perron_say_yes(
  p_category text, p_activity text, p_month date, p_note text DEFAULT NULL, p_destination text DEFAULT NULL,
  p_capacity integer DEFAULT 6, p_public boolean DEFAULT false)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per1_perron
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
   ORDER BY (p.status = 'waiting' AND p.origin = 'wish') DESC,
            CASE WHEN v_scope = 'near' THEN public.outing_distance_km(p.latitude, p.longitude, v_lat, v_lng) END, p.created_at
   LIMIT 1 FOR UPDATE OF p;

  IF FOUND AND v_found.status = 'waiting' AND v_found.origin = 'wish' THEN
    -- Deux envies qui se rencontrent : chacune a dit oui, le perron s'ouvre.
    INSERT INTO public.perron_members (perron_id, user_id) VALUES (v_found.id, v_me);
    PERFORM public.perron_open(v_found.id, now());
    RETURN jsonb_build_object('ok', true, 'state', 'opened', 'perron', v_found.id, 'slug', v_found.slug);
  ELSIF v_found.id IS NOT NULL THEN
    -- Un perron existe déjà : on y entre avec un mot, par perron_request.
    RETURN jsonb_build_object('ok', true, 'state', 'exists', 'perron', v_found.id, 'slug', v_found.slug);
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

-- « Vous venez comment ? » : tout est facultatif.
CREATE OR REPLACE FUNCTION public.perron_say_how(p_perron uuid, p_seats integer DEFAULT 1, p_with_dog boolean DEFAULT false, p_pace text DEFAULT NULL, p_wants text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per1_perron
DECLARE v_me uuid := auth.uid(); v_cap integer; v_mine integer;
BEGIN
  IF NOT public.perrons_open_to(v_me) THEN RETURN jsonb_build_object('ok', false, 'reason', 'off'); END IF;
  SELECT capacity INTO v_cap FROM public.perrons WHERE id = p_perron AND status IN ('waiting', 'open') FOR UPDATE;
  SELECT seats INTO v_mine FROM public.perron_members WHERE perron_id = p_perron AND user_id = v_me AND status = 'in';
  IF v_cap IS NULL OR v_mine IS NULL THEN RETURN jsonb_build_object('ok', false, 'reason', 'not_found'); END IF;
  IF p_seats IS NULL OR p_seats NOT IN (1, 2) OR (p_pace IS NOT NULL AND p_pace NOT IN ('tranquille', 'bon_pas', 'peu_importe'))
     OR (p_wants IS NOT NULL AND p_wants NOT IN ('activite', 'rencontre', 'les_deux')) THEN RETURN jsonb_build_object('ok', false, 'reason', 'value'); END IF;
  IF public.perron_seats(p_perron) - v_mine + p_seats > v_cap THEN RETURN jsonb_build_object('ok', false, 'reason', 'full'); END IF;
  UPDATE public.perron_members SET seats = p_seats, with_dog = coalesce(p_with_dog, false), pace = p_pace, wants = p_wants, updated_at = now()
   WHERE perron_id = p_perron AND user_id = v_me;
  RETURN jsonb_build_object('ok', true);
END $fn$;

CREATE OR REPLACE FUNCTION public.perron_request(p_perron uuid, p_message text DEFAULT '')
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per1_perron
DECLARE v_me uuid := auth.uid(); v_p public.perrons%ROWTYPE; v_id uuid; v_name text;
BEGIN
  IF NOT public.perrons_open_to(v_me) THEN RETURN jsonb_build_object('ok', false, 'reason', 'off'); END IF;
  SELECT * INTO v_p FROM public.perrons WHERE id = p_perron FOR UPDATE;
  IF NOT FOUND OR v_p.hidden_at IS NOT NULL OR v_p.status NOT IN ('waiting', 'open') OR (v_p.status = 'waiting' AND v_p.origin = 'wish' AND v_p.opened_at IS NULL)
     OR public.perron_blocked(p_perron, v_me) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_found');
  END IF;
  IF public.perron_in(p_perron, v_me) THEN RETURN jsonb_build_object('ok', true, 'already', true); END IF;
  IF public.perron_seats(p_perron) >= v_p.capacity THEN RETURN jsonb_build_object('ok', false, 'reason', 'full'); END IF;
  IF char_length(coalesce(p_message, '')) > 300 THEN RETURN jsonb_build_object('ok', false, 'reason', 'message'); END IF;
  IF EXISTS (SELECT 1 FROM public.perron_requests r WHERE r.perron_id = p_perron AND r.user_id = v_me AND r.status = 'pending') THEN
    RETURN jsonb_build_object('ok', true, 'already', true);
  END IF;
  IF EXISTS (SELECT 1 FROM public.perron_requests r WHERE r.perron_id = p_perron AND r.user_id = v_me AND r.status = 'later') THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'later');
  END IF;
  IF (SELECT count(*) FROM public.perron_requests r WHERE r.user_id = v_me AND r.created_at > now() - interval '1 day') >= 10 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'too_many');
  END IF;
  INSERT INTO public.perron_requests (perron_id, user_id, message) VALUES (p_perron, v_me, btrim(coalesce(p_message, ''))) RETURNING id INTO v_id;
  SELECT coalesce(nullif(btrim(first_name), ''), 'Un membre') INTO v_name FROM public.profiles WHERE id = v_me;
  PERFORM public.perron_notify(p_perron, 'perron_request', v_name || ' aimerait vous rejoindre', public.perron_title(v_p) || '.');
  RETURN jsonb_build_object('ok', true, 'request', v_id);
END $fn$;

CREATE OR REPLACE FUNCTION public.perron_accept(p_request uuid, p_now timestamptz) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per1_perron : interne, le perron est déjà verrouillé par l'appelant.
DECLARE v_r public.perron_requests%ROWTYPE; v_p public.perrons%ROWTYPE; v_name text;
BEGIN
  SELECT * INTO v_r FROM public.perron_requests WHERE id = p_request AND status = 'pending' FOR UPDATE;
  IF NOT FOUND THEN RETURN false; END IF;
  SELECT * INTO v_p FROM public.perrons WHERE id = v_r.perron_id;
  IF v_p.status NOT IN ('waiting', 'open') OR public.perron_seats(v_p.id) >= v_p.capacity OR public.perron_blocked(v_p.id, v_r.user_id) THEN RETURN false; END IF;
  INSERT INTO public.perron_members (perron_id, user_id, joined_at) VALUES (v_p.id, v_r.user_id, p_now)
  ON CONFLICT (perron_id, user_id) DO UPDATE SET status = 'in', joined_at = EXCLUDED.joined_at, captain_ok = true, seats = 1, updated_at = p_now;
  UPDATE public.perron_requests SET status = 'accepted', decided_at = p_now WHERE id = p_request;
  SELECT coalesce(nullif(btrim(first_name), ''), 'Un membre') INTO v_name FROM public.profiles WHERE id = v_r.user_id;
  IF v_p.status = 'waiting' THEN
    PERFORM public.perron_open(v_p.id, p_now);
  ELSE
    PERFORM public.perron_notify(v_p.id, 'perron_welcome', 'Bienvenue sur le perron', public.perron_title(v_p) || ' : choisissez votre jour.', NULL, v_r.user_id);
    PERFORM public.perron_notify(v_p.id, 'perron_joined', v_name || ' vous rejoint', public.perron_title(v_p) || '.', v_r.user_id);
  END IF;
  RETURN true;
END $fn$;

-- Un oui suffit. Si quelqu'un a déjà répondu « Une prochaine fois », il faut plus de oui que de non, après 24 h.
CREATE OR REPLACE FUNCTION public.perron_answer(p_request uuid, p_welcome boolean)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per1_perron
DECLARE v_me uuid := auth.uid(); v_r public.perron_requests%ROWTYPE; v_yes integer; v_no integer; v_in integer;
BEGIN
  IF NOT public.perrons_open_to(v_me) THEN RETURN jsonb_build_object('ok', false, 'reason', 'off'); END IF;
  SELECT * INTO v_r FROM public.perron_requests WHERE id = p_request;
  IF NOT FOUND OR NOT public.perron_in(v_r.perron_id, v_me) THEN RETURN jsonb_build_object('ok', false, 'reason', 'not_found'); END IF;
  PERFORM 1 FROM public.perrons WHERE id = v_r.perron_id FOR UPDATE;
  SELECT * INTO v_r FROM public.perron_requests WHERE id = p_request;
  IF v_r.status <> 'pending' THEN RETURN jsonb_build_object('ok', true, 'state', v_r.status); END IF;
  INSERT INTO public.perron_request_votes (request_id, user_id, welcome) VALUES (p_request, v_me, coalesce(p_welcome, false))
  ON CONFLICT (request_id, user_id) DO UPDATE SET welcome = EXCLUDED.welcome, created_at = now();
  SELECT count(*) FILTER (WHERE v.welcome), count(*) FILTER (WHERE NOT v.welcome) INTO v_yes, v_no
    FROM public.perron_request_votes v WHERE v.request_id = p_request AND public.perron_in(v_r.perron_id, v.user_id);
  SELECT count(*) INTO v_in FROM public.perron_members WHERE perron_id = v_r.perron_id AND status = 'in';
  IF v_yes > 0 AND (v_no = 0 OR (v_yes > v_no AND v_r.created_at <= now() - interval '24 hours')) THEN
    IF public.perron_accept(p_request, now()) THEN RETURN jsonb_build_object('ok', true, 'state', 'accepted'); END IF;
    RETURN jsonb_build_object('ok', false, 'reason', 'full');
  END IF;
  IF v_no = v_in THEN
    UPDATE public.perron_requests SET status = 'later', decided_at = now() WHERE id = p_request;
    RETURN jsonb_build_object('ok', true, 'state', 'later');
  END IF;
  RETURN jsonb_build_object('ok', true, 'state', 'pending');
END $fn$;

-- Le capitaine. Vote secret, jamais pour soi. À égalité : qui l'a été le moins souvent, puis le sort.
-- La personne choisie est seule prévenue. Elle accepte ou passe son tour ; les autres ne lisent jamais les voix.
CREATE OR REPLACE FUNCTION public.perron_elect(p_perron uuid, p_now timestamptz) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per1_perron : interne, le perron est déjà verrouillé par l'appelant.
DECLARE v_p public.perrons%ROWTYPE; v_who uuid; v_votes integer;
BEGIN
  SELECT * INTO v_p FROM public.perrons WHERE id = p_perron;
  IF v_p.status <> 'open' OR v_p.captain_id IS NOT NULL OR v_p.offered_id IS NOT NULL OR v_p.captain_open_at IS NOT NULL THEN RETURN NULL; END IF;
  SELECT m.user_id, (SELECT count(*) FROM public.perron_captain_votes v WHERE v.perron_id = p_perron AND v.choice_id = m.user_id AND public.perron_in(p_perron, v.voter_id))
    INTO v_who, v_votes
    FROM public.perron_members m WHERE m.perron_id = p_perron AND m.status = 'in' AND m.captain_ok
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

-- Le vote se clôt quand chacun a voté. À deux, il n'y a rien à départager : les jours choisis suffisent.
CREATE OR REPLACE FUNCTION public.perron_try_elect(p_perron uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per1_perron
DECLARE v_in integer; v_voted integer; v_days integer;
BEGIN
  SELECT count(*), count(*) FILTER (WHERE EXISTS (SELECT 1 FROM public.perron_captain_votes v WHERE v.perron_id = p_perron AND v.voter_id = m.user_id)),
         count(*) FILTER (WHERE EXISTS (SELECT 1 FROM public.perron_day_votes d WHERE d.perron_id = p_perron AND d.user_id = m.user_id))
    INTO v_in, v_voted, v_days FROM public.perron_members m WHERE m.perron_id = p_perron AND m.status = 'in';
  IF v_in >= 2 AND (v_voted = v_in OR (v_in = 2 AND v_days = 2)) THEN
    PERFORM public.perron_elect(p_perron, now());
  END IF;
END $fn$;

-- Mon vote : une personne présente, ou personne en particulier. « Plutôt pas moi » se dit au même moment, en privé.
CREATE OR REPLACE FUNCTION public.perron_vote_captain(p_perron uuid, p_choice uuid DEFAULT NULL, p_me_ok boolean DEFAULT true)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per1_perron
DECLARE v_me uuid := auth.uid(); v_p public.perrons%ROWTYPE;
BEGIN
  IF NOT public.perrons_open_to(v_me) THEN RETURN jsonb_build_object('ok', false, 'reason', 'off'); END IF;
  SELECT * INTO v_p FROM public.perrons WHERE id = p_perron FOR UPDATE;
  IF NOT FOUND OR v_p.status <> 'open' OR NOT public.perron_in(p_perron, v_me) THEN RETURN jsonb_build_object('ok', false, 'reason', 'not_found'); END IF;
  IF v_p.captain_id IS NOT NULL OR v_p.offered_id IS NOT NULL OR v_p.captain_open_at IS NOT NULL THEN RETURN jsonb_build_object('ok', false, 'reason', 'done'); END IF;
  IF p_choice = v_me THEN RETURN jsonb_build_object('ok', false, 'reason', 'self'); END IF;
  IF p_choice IS NOT NULL AND NOT public.perron_in(p_perron, p_choice) THEN RETURN jsonb_build_object('ok', false, 'reason', 'choice'); END IF;
  INSERT INTO public.perron_captain_votes (perron_id, voter_id, choice_id) VALUES (p_perron, v_me, p_choice)
  ON CONFLICT (perron_id, voter_id) DO UPDATE SET choice_id = EXCLUDED.choice_id;
  UPDATE public.perron_members SET captain_ok = coalesce(p_me_ok, true), updated_at = now() WHERE perron_id = p_perron AND user_id = v_me;
  PERFORM public.perron_try_elect(p_perron);
  RETURN jsonb_build_object('ok', true);
END $fn$;

-- La réponse de la personne choisie. Le capitaine en place rend le brassard de la même façon.
CREATE OR REPLACE FUNCTION public.perron_captain(p_perron uuid, p_take boolean)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per1_perron
DECLARE v_me uuid := auth.uid(); v_p public.perrons%ROWTYPE; v_name text;
BEGIN
  IF NOT public.perrons_open_to(v_me) THEN RETURN jsonb_build_object('ok', false, 'reason', 'off'); END IF;
  SELECT * INTO v_p FROM public.perrons WHERE id = p_perron FOR UPDATE;
  IF NOT FOUND OR NOT public.perron_in(p_perron, v_me) THEN RETURN jsonb_build_object('ok', false, 'reason', 'not_found'); END IF;
  IF v_p.status = 'dated' AND coalesce(p_take, false) THEN RETURN public.perron_relay(p_perron, v_me); END IF;
  IF v_p.status <> 'open' THEN RETURN jsonb_build_object('ok', false, 'reason', 'not_found'); END IF;
  IF coalesce(p_take, false) THEN
    IF v_p.captain_id = v_me THEN RETURN jsonb_build_object('ok', true, 'already', true); END IF;
    IF v_p.captain_id IS NOT NULL THEN RETURN jsonb_build_object('ok', false, 'reason', 'taken'); END IF;
    IF v_p.offered_id IS DISTINCT FROM v_me AND v_p.captain_open_at IS NULL THEN
      RETURN jsonb_build_object('ok', false, 'reason', 'vote');
    END IF;
    UPDATE public.perrons SET captain_id = v_me, captain_since = now(), offered_id = NULL, offered_at = NULL, captain_open_at = NULL, updated_at = now() WHERE id = p_perron;
    UPDATE public.perron_members SET captain_ok = true WHERE perron_id = p_perron AND user_id = v_me;
    SELECT coalesce(nullif(btrim(first_name), ''), 'Un membre') INTO v_name FROM public.profiles WHERE id = v_me;
    PERFORM public.perron_notify(p_perron, 'perron_captain', v_name || ' est capitaine', public.perron_title(v_p) || ' : le jour, l''heure et le lieu arrivent.', v_me);
  ELSE
    IF v_me IS DISTINCT FROM v_p.captain_id AND v_me IS DISTINCT FROM v_p.offered_id THEN RETURN jsonb_build_object('ok', false, 'reason', 'not_captain'); END IF;
    UPDATE public.perron_members SET captain_ok = false WHERE perron_id = p_perron AND user_id = v_me;
    UPDATE public.perrons SET captain_id = NULL, captain_since = NULL, offered_id = NULL, offered_at = NULL, updated_at = now() WHERE id = p_perron;
    PERFORM public.perron_elect(p_perron, now());
  END IF;
  RETURN jsonb_build_object('ok', true);
END $fn$;

-- Les jours qui me vont : la liste remplace la précédente. Un jour absent de la proposition s'ajoute (8 au plus).
CREATE OR REPLACE FUNCTION public.perron_choose_days(p_perron uuid, p_days date[])
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per1_perron
DECLARE v_me uuid := auth.uid(); v_p public.perrons%ROWTYPE; v_today date := (now() AT TIME ZONE 'Europe/Paris')::date; v_days date[];
BEGIN
  IF NOT public.perrons_open_to(v_me) THEN RETURN jsonb_build_object('ok', false, 'reason', 'off'); END IF;
  SELECT * INTO v_p FROM public.perrons WHERE id = p_perron FOR UPDATE;
  IF NOT FOUND OR v_p.status <> 'open' OR NOT public.perron_in(p_perron, v_me) THEN RETURN jsonb_build_object('ok', false, 'reason', 'not_found'); END IF;
  SELECT coalesce(array_agg(DISTINCT d), '{}') INTO v_days FROM unnest(coalesce(p_days, '{}')) d WHERE d IS NOT NULL;
  IF EXISTS (SELECT 1 FROM unnest(v_days) d WHERE d <= v_today OR d < v_p.month OR d > public.perron_closes_on(v_p.month)) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'day');
  END IF;
  IF (SELECT count(*) FROM (SELECT day FROM public.perron_days WHERE perron_id = p_perron UNION SELECT unnest(v_days)) x) > 8 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'too_many');
  END IF;
  INSERT INTO public.perron_days (perron_id, day, proposed_by) SELECT p_perron, d, v_me FROM unnest(v_days) d ON CONFLICT DO NOTHING;
  DELETE FROM public.perron_day_votes WHERE perron_id = p_perron AND user_id = v_me;
  INSERT INTO public.perron_day_votes (perron_id, day, user_id) SELECT p_perron, d, v_me FROM unnest(v_days) d;
  PERFORM public.perron_try_elect(p_perron);
  RETURN jsonb_build_object('ok', true);
END $fn$;



-- Le capitaine fixe le jour, parmi ceux qui vont à deux personnes au moins, lui compris. Ceux à qui ce jour va
-- sont inscrits à la sortie et peuvent libérer leur place ; les autres sont prévenus et peuvent s'inscrire.
CREATE OR REPLACE FUNCTION public.perron_fix(p_perron uuid, p_day date, p_time time, p_place_label text, p_latitude numeric DEFAULT NULL, p_longitude numeric DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per1_perron
DECLARE
  v_me uuid := auth.uid(); v_p public.perrons%ROWTYPE; v_seats integer; v_outing uuid; v_slug text; v_title text;
  v_starts timestamptz; v_place text := btrim(coalesce(p_place_label, '')); v_member record;
BEGIN
  IF NOT public.perrons_open_to(v_me) THEN RETURN jsonb_build_object('ok', false, 'reason', 'off'); END IF;
  SELECT * INTO v_p FROM public.perrons WHERE id = p_perron FOR UPDATE;
  IF NOT FOUND OR v_p.status <> 'open' OR NOT public.perron_in(p_perron, v_me) THEN RETURN jsonb_build_object('ok', false, 'reason', 'not_found'); END IF;
  IF v_p.captain_id IS DISTINCT FROM v_me THEN RETURN jsonb_build_object('ok', false, 'reason', 'not_captain'); END IF;
  IF p_time IS NULL OR char_length(v_place) NOT BETWEEN 2 AND 120 THEN RETURN jsonb_build_object('ok', false, 'reason', 'place'); END IF;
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

-- Quitter le perron. L'autre personne est prévenue tout de suite, surtout quand elle se retrouve seule.
CREATE OR REPLACE FUNCTION public.perron_leave(p_perron uuid)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per1_perron
DECLARE v_me uuid := auth.uid(); v_p public.perrons%ROWTYPE; v_left integer; v_name text;
BEGIN
  IF v_me IS NULL THEN RETURN jsonb_build_object('ok', false, 'reason', 'auth'); END IF;
  SELECT * INTO v_p FROM public.perrons WHERE id = p_perron FOR UPDATE;
  IF NOT FOUND OR NOT public.perron_in(p_perron, v_me) THEN RETURN jsonb_build_object('ok', false, 'reason', 'not_found'); END IF;
  IF v_p.status = 'dated' THEN RETURN public.perron_sorry(p_perron, false); END IF;
  UPDATE public.perron_members SET status = 'left', updated_at = now() WHERE perron_id = p_perron AND user_id = v_me;
  DELETE FROM public.perron_day_votes WHERE perron_id = p_perron AND user_id = v_me;
  DELETE FROM public.perron_captain_votes WHERE perron_id = p_perron AND (voter_id = v_me OR choice_id = v_me);
  UPDATE public.perrons SET captain_id = NULL, captain_since = NULL, offered_id = NULL, offered_at = NULL WHERE id = p_perron AND v_me IN (captain_id, offered_id);
  SELECT count(*) INTO v_left FROM public.perron_members WHERE perron_id = p_perron AND status = 'in';
  SELECT coalesce(nullif(btrim(first_name), ''), 'Un membre') INTO v_name FROM public.profiles WHERE id = v_me;
  IF v_left = 0 THEN
    UPDATE public.perrons SET status = 'closed', closed_at = now(), updated_at = now() WHERE id = p_perron;
  ELSIF v_left = 1 THEN
    UPDATE public.perrons SET status = 'waiting', alone_since = now(), captain_id = NULL, captain_since = NULL, offered_id = NULL, offered_at = NULL, captain_open_at = NULL, updated_at = now() WHERE id = p_perron AND status = 'open';
    UPDATE public.perron_members SET captain_ok = true WHERE perron_id = p_perron AND status = 'in';
    PERFORM public.perron_notify(p_perron, 'perron_alone', v_name || ' a un empêchement', public.perron_title(v_p) || ' : votre idée reste visible, on vous écrit dès que quelqu''un répond.');
  ELSE
    PERFORM public.perron_notify(p_perron, 'perron_left', v_name || ' a un empêchement', public.perron_title(v_p) || '.');
    IF v_me IN (v_p.captain_id, v_p.offered_id) THEN PERFORM public.perron_elect(p_perron, now()); ELSE PERFORM public.perron_try_elect(p_perron); END IF;
  END IF;
  RETURN jsonb_build_object('ok', true, 'left', v_left);
END $fn$;

-- « Désolé, ça ne me convient pas », une fois la date fixée. La place se libère tout de suite, sans motif demandé.
-- On peut rester dans la conversation (p_stay). Quand c'est le capitaine : la sortie tient, le brassard devient libre ;
-- s'il ne restait qu'une personne, la sortie s'annule et l'idée redevient visible.
CREATE OR REPLACE FUNCTION public.perron_sorry(p_perron uuid, p_stay boolean DEFAULT true)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per1_perron
DECLARE v_me uuid := auth.uid(); v_p public.perrons%ROWTYPE; v_o public.outings%ROWTYPE; v_name text; v_going integer; v_next integer; v_in integer; v_state text := 'freed';
BEGIN
  IF v_me IS NULL THEN RETURN jsonb_build_object('ok', false, 'reason', 'auth'); END IF;
  SELECT * INTO v_p FROM public.perrons WHERE id = p_perron FOR UPDATE;
  IF NOT FOUND OR v_p.status <> 'dated' OR NOT public.perron_in(p_perron, v_me) THEN RETURN jsonb_build_object('ok', false, 'reason', 'not_found'); END IF;
  SELECT * INTO v_o FROM public.outings WHERE id = v_p.outing_id FOR UPDATE;
  IF NOT FOUND OR v_o.starts_at <= now() THEN RETURN jsonb_build_object('ok', false, 'reason', 'past'); END IF;
  IF v_o.organizer_id <> v_me THEN
    IF v_o.status = 'open' THEN PERFORM public.outing_leave(v_o.id); END IF;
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
      PERFORM public.outing_cancel(v_o.id, v_name || ' a un empêchement.');
      UPDATE public.perron_members SET status = 'left', updated_at = now() WHERE perron_id = p_perron AND user_id = v_me;
      SELECT count(*) INTO v_in FROM public.perron_members WHERE perron_id = p_perron AND status = 'in';
      DELETE FROM public.perron_day_votes WHERE perron_id = p_perron;
      DELETE FROM public.perron_captain_votes WHERE perron_id = p_perron;
      UPDATE public.perron_members SET captain_ok = true WHERE perron_id = p_perron AND status = 'in';
      UPDATE public.perrons SET status = CASE WHEN v_in = 0 THEN 'closed' WHEN v_in = 1 THEN 'waiting' ELSE 'open' END,
        closed_at = CASE WHEN v_in = 0 THEN now() END, alone_since = CASE WHEN v_in = 1 THEN now() END, opened_at = now(), reminded_at = NULL,
        outing_id = NULL, captain_id = NULL, captain_since = NULL, offered_id = NULL, offered_at = NULL, captain_open_at = NULL, updated_at = now()
       WHERE id = p_perron;
      PERFORM public.perron_notify(p_perron, 'perron_alone', v_name || ' a un empêchement', public.perron_title(v_p) || ' : l''idée reste visible, on vous écrit dès que quelqu''un répond.');
      RETURN jsonb_build_object('ok', true, 'state', 'reopened');
    END IF;
  END IF;
  IF NOT coalesce(p_stay, true) THEN
    UPDATE public.perron_members SET status = 'left', updated_at = now() WHERE perron_id = p_perron AND user_id = v_me;
  END IF;
  RETURN jsonb_build_object('ok', true, 'state', v_state);
END $fn$;

-- Le relais : une personne du perron, inscrite à la sortie, prend le brassard laissé libre. Elle devient l'organisatrice.
CREATE OR REPLACE FUNCTION public.perron_relay(p_perron uuid, p_user uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per1_perron : interne, appelée par perron_captain, le perron est déjà verrouillé.
DECLARE v_p public.perrons%ROWTYPE; v_o public.outings%ROWTYPE; v_seats integer; v_name text;
BEGIN
  SELECT * INTO v_p FROM public.perrons WHERE id = p_perron;
  IF v_p.captain_id IS NOT NULL OR v_p.captain_open_at IS NULL THEN RETURN jsonb_build_object('ok', false, 'reason', 'taken'); END IF;
  SELECT * INTO v_o FROM public.outings WHERE id = v_p.outing_id FOR UPDATE;
  IF NOT FOUND OR v_o.status <> 'open' OR v_o.starts_at <= now() THEN RETURN jsonb_build_object('ok', false, 'reason', 'past'); END IF;
  IF NOT EXISTS (SELECT 1 FROM public.outing_attendees a WHERE a.outing_id = v_o.id AND a.user_id = p_user AND a.status = 'going') THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_going');
  END IF;
  SELECT coalesce(max(seats), 1) INTO v_seats FROM public.perron_members WHERE perron_id = p_perron AND user_id = v_o.organizer_id;
  -- La place du capitaine empêché se libère ; celle du nouveau passe du côté de l'organisation.
  DELETE FROM public.outing_attendees WHERE outing_id = v_o.id AND user_id = p_user;
  PERFORM set_config('guardiens.outing_relay', '1', true);
  UPDATE public.outings SET organizer_id = p_user, reserved = greatest(1, reserved - (v_seats - 1)) WHERE id = v_o.id;
  PERFORM set_config('guardiens.outing_relay', '0', true);
  UPDATE public.perrons SET captain_id = p_user, captain_since = now(), captain_open_at = NULL, updated_at = now() WHERE id = p_perron;
  SELECT coalesce(nullif(btrim(first_name), ''), 'Un membre') INTO v_name FROM public.profiles WHERE id = p_user;
  PERFORM public.perron_notify(p_perron, 'perron_captain', v_name || ' prend le brassard', v_o.title || ' : même jour, même lieu.', p_user);
  RETURN jsonb_build_object('ok', true, 'state', 'relay');
END $fn$;

-- Qui venait à deux libère ses deux places.
CREATE OR REPLACE FUNCTION public.perron_free_seats() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per1_perron
DECLARE v_extra integer; v_perron uuid;
BEGIN
  SELECT m.perron_id, m.seats - 1 INTO v_perron, v_extra FROM public.perron_members m JOIN public.perrons p ON p.id = m.perron_id
   WHERE p.outing_id = NEW.outing_id AND m.user_id = NEW.user_id;
  IF coalesce(v_extra, 0) > 0 THEN
    UPDATE public.outings SET reserved = greatest(1, reserved - v_extra) WHERE id = NEW.outing_id;
    UPDATE public.perron_members SET seats = 1 WHERE perron_id = v_perron AND user_id = NEW.user_id;
  END IF;
  RETURN NEW;
END $fn$;
DROP TRIGGER IF EXISTS trg_perron_free_seats ON public.outing_attendees;
CREATE TRIGGER trg_perron_free_seats AFTER UPDATE OF status ON public.outing_attendees
  FOR EACH ROW WHEN (OLD.status = 'going' AND NEW.status <> 'going' AND OLD.source = 'perron') EXECUTE FUNCTION public.perron_free_seats();

-- Reprise à l'identique de la règle des sorties (0145), avec une seule exception : le relais du brassard.
CREATE OR REPLACE FUNCTION public.outings_before_write() RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $fn$
-- sort1_sorties
DECLARE
  v_base text;
  v_taken integer;
  v_is_admin boolean := false;
  v_text text;
BEGIN
  -- La garde d'enfants reste hors de Guardiens, pour une sortie comme pour un coup de main.
  IF TG_OP = 'INSERT' OR NEW.title IS DISTINCT FROM OLD.title OR NEW.description IS DISTINCT FROM OLD.description THEN
    v_text := coalesce(NEW.title, '') || E'\n' || coalesce(NEW.description, '');
    IF v_text ~* '\ygardes?\s+d[''’]\s*enfants?\y'
       OR v_text ~* '\ybaby[\s-]?sitt?(ing|eur|euse|er)?\y'
       OR v_text ~* '\ynounou\y' THEN
      RAISE EXCEPTION 'La garde d''enfants reste hors de Guardiens.'
        USING HINT = 'child_care_in_outing';
    END IF;
  END IF;
  IF TG_OP = 'INSERT' THEN
    IF NEW.starts_at <= now() THEN
      RAISE EXCEPTION 'OUTING_DATE_PAST' USING ERRCODE = 'P0001';
    END IF;
    NEW.status := 'open';
    NEW.cancel_note := NULL;
    NEW.cancelled_at := NULL;
    NEW.hidden_at := NULL;
    v_base := btrim(regexp_replace(lower(translate(NEW.title,
      'àâäáãéèêëíìîïóòôöõúùûüçñÀÂÄÁÃÉÈÊËÍÌÎÏÓÒÔÖÕÚÙÛÜÇÑ',
      'aaaaaeeeeiiiiooooouuuucnaaaaaeeeeiiiiooooouuuucn')), '[^a-z0-9]+', '-', 'g'), '-');
    IF v_base = '' THEN v_base := 'sortie'; END IF;
    NEW.slug := left(v_base, 60) || '-' || substr(replace(NEW.id::text, '-', ''), 1, 8);
    -- Position au niveau de la commune : celle du profil de l'organisateur
    -- quand la sortie se tient dans sa commune.
    IF NEW.latitude IS NULL THEN
      SELECT p.latitude, p.longitude INTO NEW.latitude, NEW.longitude
      FROM public.profiles p
      WHERE p.id = NEW.organizer_id
        AND (NEW.place_kind = 'home' OR (NEW.postal_code <> '' AND p.postal_code = NEW.postal_code));
    END IF;
    RETURN NEW;
  END IF;

  NEW.updated_at := now();
  v_is_admin := auth.uid() IS NOT NULL AND public.has_role(auth.uid(), 'admin'::public.app_role);
  -- per1_perron : seul le relais du brassard change l'organisateur.
  IF (NEW.organizer_id IS DISTINCT FROM OLD.organizer_id AND current_setting('guardiens.outing_relay', true) IS DISTINCT FROM '1')
     OR NEW.slug IS DISTINCT FROM OLD.slug
     OR NEW.created_at IS DISTINCT FROM OLD.created_at THEN
    RAISE EXCEPTION 'OUTING_FIELD_LOCKED' USING ERRCODE = 'P0001';
  END IF;
  -- Masquage, état et annulation passent par les fonctions (rôle service,
  -- propriétaire de la base) ou par un admin.
  IF auth.uid() IS NOT NULL AND NOT v_is_admin
     AND current_setting('guardiens.outing_rpc', true) IS DISTINCT FROM '1' THEN
    IF NEW.hidden_at IS DISTINCT FROM OLD.hidden_at OR NEW.status IS DISTINCT FROM OLD.status
       OR NEW.cancelled_at IS DISTINCT FROM OLD.cancelled_at OR NEW.cancel_note IS DISTINCT FROM OLD.cancel_note THEN
      RAISE EXCEPTION 'OUTING_FIELD_LOCKED' USING ERRCODE = 'P0001';
    END IF;
  END IF;
  IF NEW.capacity IS DISTINCT FROM OLD.capacity OR NEW.reserved IS DISTINCT FROM OLD.reserved THEN
    SELECT count(*) INTO v_taken FROM public.outing_attendees a
    WHERE a.outing_id = NEW.id AND a.status = 'going';
    IF NEW.reserved + v_taken > NEW.capacity THEN
      RAISE EXCEPTION 'OUTING_CAPACITY_BELOW_ATTENDEES' USING ERRCODE = 'P0001';
    END IF;
  END IF;
  RETURN NEW;
END
$fn$;

-- « On garde l'idée pour le mois suivant » : une personne suffit, deux fois au plus.
CREATE OR REPLACE FUNCTION public.perron_postpone(p_perron uuid)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per1_perron
DECLARE v_me uuid := auth.uid(); v_p public.perrons%ROWTYPE;
BEGIN
  IF NOT public.perrons_open_to(v_me) THEN RETURN jsonb_build_object('ok', false, 'reason', 'off'); END IF;
  SELECT * INTO v_p FROM public.perrons WHERE id = p_perron FOR UPDATE;
  IF NOT FOUND OR v_p.status NOT IN ('waiting', 'open') OR NOT public.perron_in(p_perron, v_me) THEN RETURN jsonb_build_object('ok', false, 'reason', 'not_found'); END IF;
  IF v_p.postponed >= 2 THEN RETURN jsonb_build_object('ok', false, 'reason', 'twice'); END IF;
  DELETE FROM public.perron_days WHERE perron_id = p_perron;
  UPDATE public.perrons SET month = (v_p.month + interval '1 month')::date, postponed = postponed + 1, reminded_at = NULL, closing_notice_at = NULL, closing_last_at = NULL, captain_since = CASE WHEN captain_id IS NOT NULL THEN now() END, updated_at = now()
   WHERE id = p_perron RETURNING * INTO v_p;
  IF v_p.status = 'open' THEN
    PERFORM public.perron_fill_days(p_perron, (now() AT TIME ZONE 'Europe/Paris')::date);
    PERFORM public.perron_notify(p_perron, 'perron_postponed', 'On garde l''idée pour ' || public.perron_month_label(v_p.month), public.perron_title(v_p) || ' : trois nouveaux jours à choisir.', v_me);
  END IF;
  RETURN jsonb_build_object('ok', true, 'month', v_p.month);
END $fn$;

-- ------------------------------------------------------------------ lectures

-- Visiteur : l'activité, le coin, le mois, le nombre. Ni prénom, ni position.
CREATE OR REPLACE FUNCTION public.perrons_public()
RETURNS TABLE (id uuid, slug text, title text, category text, activity text, month date, scope text, place_label text, people integer, places_left integer, status text, starts_at timestamptz, outing_slug text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  -- per1_perron : la page reste publique une fois la date fixée, jusqu'à la sortie.
  SELECT p.id, p.slug, public.perron_title(p), p.category, p.activity, p.month, p.scope, p.place_label,
         CASE WHEN o.id IS NULL THEN public.perron_seats(p.id) ELSE o.reserved + g.n END,
         greatest(0, CASE WHEN o.id IS NULL THEN p.capacity - public.perron_seats(p.id) ELSE o.capacity - o.reserved - g.n END), p.status, o.starts_at, o.slug
  FROM public.perrons p
  LEFT JOIN public.outings o ON o.id = p.outing_id AND p.status = 'dated'
  LEFT JOIN LATERAL (SELECT count(*)::integer AS n FROM public.outing_attendees a WHERE a.outing_id = o.id AND a.status = 'going') g ON true
  WHERE coalesce((SELECT enabled FROM public.feature_flags WHERE key = 'perrons'), false)
    AND p.hidden_at IS NULL
    AND (p.status = 'open' OR (p.status = 'dated' AND o.status = 'open' AND o.hidden_at IS NULL AND o.starts_at > now()) OR (p.status = 'waiting' AND (p.origin = 'member' OR p.opened_at IS NOT NULL)))
    AND public.perron_closes_on(p.month) >= (now() AT TIME ZONE 'Europe/Paris')::date
    AND (auth.uid() IS NULL OR NOT public.perron_blocked(p.id, auth.uid()))
  ORDER BY p.month, p.created_at DESC;
$fn$;
DROP VIEW IF EXISTS public.public_perrons;
CREATE VIEW public.public_perrons AS SELECT * FROM public.perrons_public();

-- Fiche. Personne extérieure : l'annonce et les prénoms. Présente : jours, choix, capitaine, demandes.
CREATE OR REPLACE FUNCTION public.perron_detail(p_slug text)
RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
-- per1_perron
DECLARE v_me uuid := auth.uid(); v_p public.perrons%ROWTYPE; v_in boolean; v_out jsonb;
BEGIN
  IF NOT public.perrons_open_to(v_me) THEN RETURN jsonb_build_object('ok', false, 'reason', 'off'); END IF;
  SELECT * INTO v_p FROM public.perrons WHERE slug = p_slug;
  IF NOT FOUND THEN RETURN jsonb_build_object('ok', false, 'reason', 'not_found'); END IF;
  v_in := public.perron_in(v_p.id, v_me);
  IF NOT v_in AND (v_p.hidden_at IS NOT NULL OR v_p.status = 'closed' OR (v_p.status = 'waiting' AND v_p.origin = 'wish' AND v_p.opened_at IS NULL) OR public.perron_blocked(v_p.id, v_me)) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_found');
  END IF;
  v_out := jsonb_build_object('ok', true, 'id', v_p.id, 'slug', v_p.slug, 'title', public.perron_title(v_p), 'category', v_p.category, 'activity', v_p.activity,
    'month', v_p.month, 'scope', v_p.scope, 'place_label', v_p.place_label, 'capacity', v_p.capacity, 'taken', public.perron_seats(v_p.id), 'status', v_p.status,
    'closes_on', public.perron_closes_on(v_p.month), 'inside', v_in,
    'people', (SELECT coalesce(jsonb_agg(jsonb_build_object('id', m.user_id, 'first_name', pr.first_name, 'avatar_url', pr.avatar_url, 'verified', coalesce(pr.identity_verified, false),
        'seats', m.seats, 'with_dog', m.with_dog, 'me', m.user_id = v_me) ORDER BY m.joined_at), '[]'::jsonb)
      FROM public.perron_members m JOIN public.profiles pr ON pr.id = m.user_id WHERE m.perron_id = v_p.id AND m.status = 'in'),
    'my_request', (SELECT r.status FROM public.perron_requests r WHERE r.perron_id = v_p.id AND r.user_id = v_me ORDER BY r.created_at DESC LIMIT 1));
  IF NOT v_in THEN RETURN v_out; END IF;
  RETURN v_out || jsonb_build_object(
    'captain', v_p.captain_id, 'outing_id', v_p.outing_id, 'can_postpone', v_p.postponed < 2 AND v_p.status IN ('waiting', 'open'),
    'captain_offered_to_me', v_p.offered_id IS NOT DISTINCT FROM v_me,
    'captain_vote', CASE WHEN v_p.captain_open_at IS NOT NULL AND v_p.captain_id IS NULL THEN 'open_to_all' WHEN v_p.status <> 'open' OR v_p.captain_id IS NOT NULL THEN 'done' WHEN v_p.offered_id IS NOT NULL THEN 'asking'
      ELSE 'voting' END,
    'my_captain_vote', (SELECT jsonb_build_object('choice', v.choice_id) FROM public.perron_captain_votes v WHERE v.perron_id = v_p.id AND v.voter_id = v_me),
    'how', (SELECT coalesce(jsonb_agg(jsonb_build_object('id', m.user_id, 'pace', m.pace, 'wants', m.wants)), '[]'::jsonb) FROM public.perron_members m WHERE m.perron_id = v_p.id AND m.status = 'in'),
    'days', (SELECT coalesce(jsonb_agg(jsonb_build_object('day', d.day,
        'ok', (SELECT coalesce(jsonb_agg(v.user_id), '[]'::jsonb) FROM public.perron_day_votes v WHERE v.perron_id = d.perron_id AND v.day = d.day)) ORDER BY d.day), '[]'::jsonb)
      FROM public.perron_days d WHERE d.perron_id = v_p.id),
    'requests', (SELECT coalesce(jsonb_agg(jsonb_build_object('id', r.id, 'user_id', r.user_id, 'first_name', pr.first_name, 'avatar_url', pr.avatar_url,
        'verified', coalesce(pr.identity_verified, false), 'message', r.message, 'created_at', r.created_at,
        'my_answer', (SELECT v.welcome FROM public.perron_request_votes v WHERE v.request_id = r.id AND v.user_id = v_me)) ORDER BY r.created_at), '[]'::jsonb)
      FROM public.perron_requests r JOIN public.profiles pr ON pr.id = r.user_id WHERE r.perron_id = v_p.id AND r.status = 'pending'));
END $fn$;

CREATE OR REPLACE FUNCTION public.my_perrons()
RETURNS TABLE (id uuid, slug text, title text, status text, month date, people integer, captain boolean, waiting_requests integer, needs_me boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  -- per1_perron : needs_me, un jour à choisir, une demande sans ma réponse, ou le brassard entre mes mains.
  SELECT p.id, p.slug, public.perron_title(p), p.status, p.month, public.perron_seats(p.id), coalesce(p.captain_id = auth.uid(), false),
    (SELECT count(*)::integer FROM public.perron_requests r WHERE r.perron_id = p.id AND r.status = 'pending'),
    p.status = 'open' AND (auth.uid() IN (p.captain_id, p.offered_id) OR NOT EXISTS (SELECT 1 FROM public.perron_day_votes v WHERE v.perron_id = p.id AND v.user_id = auth.uid())
      OR EXISTS (SELECT 1 FROM public.perron_requests r WHERE r.perron_id = p.id AND r.status = 'pending'
                  AND NOT EXISTS (SELECT 1 FROM public.perron_request_votes v WHERE v.request_id = r.id AND v.user_id = auth.uid())))
  FROM public.perrons p JOIN public.perron_members m ON m.perron_id = p.id AND m.user_id = auth.uid() AND m.status = 'in'
  WHERE public.perrons_open_to(auth.uid()) AND (p.status <> 'closed' OR p.closed_at > now() - interval '30 days')
  ORDER BY p.month, p.created_at;
$fn$;

-- ------------------------------------------------------------------ vie automatique

-- À passer toutes les heures. Aucune tâche planifiée n'est créée par ce lot.
CREATE OR REPLACE FUNCTION public.perrons_tick(p_now timestamptz DEFAULT now())
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per1_perron
DECLARE
  v_today date := (p_now AT TIME ZONE 'Europe/Paris')::date;
  v_p public.perrons%ROWTYPE; v_r record; v_day date; v_closes date; v_yes integer; v_no integer;
  n_accept integer := 0; n_later integer := 0; n_remind integer := 0; n_notice integer := 0; n_last integer := 0; n_close integer := 0; n_quiet integer := 0; n_captain integer := 0;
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

    -- Rien ne bloque le perron : vote clos après 24 h ; 24 h sans réponse ou deux jours sans date, et le brassard est à qui le prend.
    IF v_p.status = 'open' THEN
      IF v_p.offered_at <= p_now - interval '24 hours' OR v_p.captain_since <= p_now - interval '2 days' THEN
        UPDATE public.perrons SET captain_id = NULL, captain_since = NULL, offered_id = NULL, offered_at = NULL, captain_open_at = p_now, updated_at = p_now WHERE id = v_p.id;
        PERFORM public.perron_notify(v_p.id, 'perron_no_captain', 'Le brassard est libre', public.perron_title(v_p) || ' : qui choisit le jour et le lieu ?');
        n_captain := n_captain + 1;
      ELSIF v_p.captain_id IS NULL AND v_p.offered_id IS NULL AND v_p.captain_open_at IS NULL AND v_p.opened_at <= p_now - interval '24 hours' THEN
        PERFORM public.perron_elect(v_p.id, p_now);
        n_captain := n_captain + 1;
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
  RETURN jsonb_build_object('ok', true, 'accepted', n_accept, 'later', n_later, 'reminded', n_remind, 'noticed', n_notice, 'last', n_last, 'closed', n_close, 'quiet', n_quiet, 'captain', n_captain);
END $fn$;

-- ------------------------------------------------------------------ droits

DO $do$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY[
    'perrons_open_to(uuid)', 'perron_in(uuid,uuid)', 'perron_seats(uuid)', 'perron_blocked(uuid,uuid)', 'perron_notify(uuid,text,text,text,uuid,uuid)',
    'perron_fill_days(uuid,date)', 'perron_open(uuid,timestamptz)', 'perron_accept(uuid,timestamptz)', 'perron_elect(uuid,timestamptz)', 'perron_try_elect(uuid)', 'perron_relay(uuid,uuid)', 'perron_free_seats()', 'perrons_tick(timestamptz)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon, authenticated', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO service_role', f);
  END LOOP;
  FOREACH f IN ARRAY ARRAY[
    'perron_say_yes(text,text,date,text,text,integer,boolean)', 'perron_say_how(uuid,integer,boolean,text,text)', 'perron_request(uuid,text)', 'perron_answer(uuid,boolean)',
    'perron_choose_days(uuid,date[])', 'perron_vote_captain(uuid,uuid,boolean)', 'perron_captain(uuid,boolean)', 'perron_fix(uuid,date,time,text,numeric,numeric)', 'perron_leave(uuid)', 'perron_sorry(uuid,boolean)',
    'perron_postpone(uuid)', 'perron_detail(text)', 'my_perrons()'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated, service_role', f);
  END LOOP;
END $do$;
REVOKE ALL ON FUNCTION public.perrons_public() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.perrons_public() TO anon, authenticated, service_role;
REVOKE ALL ON public.public_perrons FROM PUBLIC, anon, authenticated;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.public_perrons FROM anon, authenticated;
GRANT SELECT ON public.public_perrons TO anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.outings_before_write() FROM PUBLIC, anon, authenticated;
