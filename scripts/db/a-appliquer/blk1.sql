-- Lot BLK1 (30/12/2026) : le blocage tient en base, partout.
-- Jérémie, 30/12, 9 h 51 : « il faut pouvoir signaler, bloquer des gens si nécessaire, c'est hyper important ».
-- L'écran promettait déjà « ne pourra plus vous envoyer de messages » ; la base acceptait encore l'envoi.
-- Une exception : pendant une garde acceptée, les deux personnes restent joignables, pour les animaux et la maison.

-- ------------------------------------------------------------------ aides
CREATE OR REPLACE FUNCTION public.members_blocked(p_a uuid, p_b uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  -- blk1_blocage : l'un a bloqué l'autre, dans un sens ou dans l'autre.
  SELECT p_a IS NOT NULL AND p_b IS NOT NULL AND EXISTS (
    SELECT 1 FROM public.blocked_users b
    WHERE (b.blocker_id = p_a AND b.blocked_id = p_b) OR (b.blocker_id = p_b AND b.blocked_id = p_a));
$fn$;

CREATE OR REPLACE FUNCTION public.members_live_sit(p_a uuid, p_b uuid) RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  -- blk1_blocage : la garde acceptée entre ces deux personnes, à venir ou en cours.
  SELECT s.id FROM public.sits s JOIN public.applications a ON a.sit_id = s.id AND a.status::text = 'accepted'
  WHERE ((s.user_id = p_a AND a.sitter_id = p_b) OR (s.user_id = p_b AND a.sitter_id = p_a))
    AND s.status::text IN ('published', 'confirmed', 'in_progress')
    AND (s.end_date IS NULL OR s.end_date >= (now() AT TIME ZONE 'Europe/Paris')::date)
  ORDER BY s.start_date NULLS LAST LIMIT 1;
$fn$;

CREATE OR REPLACE FUNCTION public.members_apart(p_a uuid, p_b uuid) RETURNS boolean
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
-- blk1_blocage : bloqués, sans garde acceptée entre eux.
BEGIN
  IF NOT public.members_blocked(p_a, p_b) THEN RETURN false; END IF;
  RETURN public.members_live_sit(p_a, p_b) IS NULL;
END $fn$;

-- Lue par les vues et les règles d'accès : cette personne est-elle masquée pour moi ? L'équipe voit tout le monde.
CREATE OR REPLACE FUNCTION public.member_hidden(p_other uuid) RETURNS boolean
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
-- blk1_blocage
DECLARE v_me uuid := auth.uid();
BEGIN
  IF v_me IS NULL OR p_other IS NULL OR v_me = p_other THEN RETURN false; END IF;
  -- Appelée une fois par ligne de liste : le cas courant (aucun blocage) sort ici.
  IF NOT EXISTS (SELECT 1 FROM public.blocked_users b WHERE (b.blocker_id = v_me AND b.blocked_id = p_other) OR (b.blocker_id = p_other AND b.blocked_id = v_me)) THEN RETURN false; END IF;
  IF NOT public.members_apart(v_me, p_other) THEN RETURN false; END IF;
  RETURN NOT public.has_role(v_me, 'admin'::public.app_role);
END $fn$;

CREATE OR REPLACE FUNCTION public.has_any_application(p_sit uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  -- blk1_blocage : ma candidature garde son annonce lisible.
  SELECT EXISTS (SELECT 1 FROM public.applications a WHERE a.sit_id = p_sit AND a.sitter_id = auth.uid());
$fn$;

-- ------------------------------------------------------------------ écrire, candidater, proposer
CREATE OR REPLACE FUNCTION public.guard_blocked_members() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- blk1_blocage
DECLARE v_a uuid; v_b uuid;
BEGIN
  IF TG_TABLE_NAME = 'messages' THEN
    IF coalesce(NEW.is_system, false) THEN RETURN NEW; END IF;
    v_a := NEW.sender_id;
    SELECT CASE WHEN c.owner_id = NEW.sender_id THEN c.sitter_id ELSE c.owner_id END INTO v_b FROM public.conversations c WHERE c.id = NEW.conversation_id;
  ELSIF TG_TABLE_NAME = 'conversations' THEN
    v_a := NEW.owner_id; v_b := NEW.sitter_id;
  ELSIF TG_TABLE_NAME = 'applications' THEN
    v_a := NEW.sitter_id; SELECT s.user_id INTO v_b FROM public.sits s WHERE s.id = NEW.sit_id;
  ELSIF TG_TABLE_NAME = 'small_mission_responses' THEN
    IF TG_OP = 'UPDATE' AND NOT (OLD.status::text = 'withdrawn' AND NEW.status::text = 'pending') THEN RETURN NEW; END IF;
    v_a := NEW.responder_id; SELECT m.user_id INTO v_b FROM public.small_missions m WHERE m.id = NEW.mission_id;
  ELSE
    v_a := NEW.owner_id; v_b := NEW.sitter_id;
  END IF;
  IF public.members_apart(v_a, v_b)
     AND NOT public.has_role(coalesce(auth.uid(), v_a), 'admin'::public.app_role) AND NOT public.has_role(v_a, 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'MEMBER_UNAVAILABLE: ce membre est indisponible' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END $fn$;

DROP TRIGGER IF EXISTS ab_blk1_messages ON public.messages;
CREATE TRIGGER ab_blk1_messages BEFORE INSERT ON public.messages FOR EACH ROW EXECUTE FUNCTION public.guard_blocked_members();
DROP TRIGGER IF EXISTS ab_blk1_conversations ON public.conversations;
CREATE TRIGGER ab_blk1_conversations BEFORE INSERT ON public.conversations FOR EACH ROW EXECUTE FUNCTION public.guard_blocked_members();
DROP TRIGGER IF EXISTS ab_blk1_applications ON public.applications;
CREATE TRIGGER ab_blk1_applications BEFORE INSERT ON public.applications FOR EACH ROW EXECUTE FUNCTION public.guard_blocked_members();
DROP TRIGGER IF EXISTS ab_blk1_responses ON public.small_mission_responses;
CREATE TRIGGER ab_blk1_responses BEFORE INSERT OR UPDATE OF status ON public.small_mission_responses FOR EACH ROW EXECUTE FUNCTION public.guard_blocked_members();
DROP TRIGGER IF EXISTS ab_blk1_invitations ON public.sit_invitations;
CREATE TRIGGER ab_blk1_invitations BEFORE INSERT ON public.sit_invitations FOR EACH ROW EXECUTE FUNCTION public.guard_blocked_members();

-- ------------------------------------------------------------------ sorties
-- Corps de production repris tel quel, une étape ajoutée : personne ne rejoint une sortie où se trouve quelqu'un de bloqué.
CREATE OR REPLACE FUNCTION public.outing_join(p_outing uuid, p_source text DEFAULT 'site'::text)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
-- sort1_sorties
-- blk1_blocage
DECLARE
  v_user uuid := auth.uid();
  v_outing public.outings%ROWTYPE;
  v_taken integer;
  v_name text;
  v_source text := CASE WHEN p_source IN ('site', 'lien', 'alerte', 'garde') THEN p_source ELSE 'site' END;
BEGIN
  IF v_user IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'auth');
  END IF;
  SELECT * INTO v_outing FROM public.outings WHERE id = p_outing FOR UPDATE;
  IF NOT FOUND OR v_outing.hidden_at IS NOT NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_found');
  END IF;
  IF v_outing.organizer_id = v_user THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'organizer');
  END IF;
  IF v_outing.status <> 'open' THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'cancelled');
  END IF;
  IF v_outing.starts_at <= now() THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'past');
  END IF;
  IF EXISTS (SELECT 1 FROM public.outing_attendees a
             WHERE a.outing_id = p_outing AND a.user_id = v_user AND a.status = 'going') THEN
    RETURN jsonb_build_object('ok', true, 'already', true);
  END IF;
  IF EXISTS (SELECT 1 FROM public.outing_attendees a
             WHERE a.outing_id = p_outing AND a.user_id = v_user AND a.status = 'removed') THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'removed');
  END IF;
  -- Qui a bloqué sait pourquoi ; la personne bloquée lit une réponse neutre.
  IF EXISTS (SELECT 1 FROM public.blocked_users b WHERE b.blocker_id = v_user AND (b.blocked_id = v_outing.organizer_id
      OR b.blocked_id IN (SELECT a.user_id FROM public.outing_attendees a WHERE a.outing_id = p_outing AND a.status = 'going'))) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'blocked_there');
  END IF;
  IF EXISTS (SELECT 1 FROM public.blocked_users b WHERE b.blocked_id = v_user AND (b.blocker_id = v_outing.organizer_id
      OR b.blocker_id IN (SELECT a.user_id FROM public.outing_attendees a WHERE a.outing_id = p_outing AND a.status = 'going'))) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_found');
  END IF;
  SELECT count(*) INTO v_taken FROM public.outing_attendees a
  WHERE a.outing_id = p_outing AND a.status = 'going';
  IF v_outing.reserved + v_taken >= v_outing.capacity THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'full');
  END IF;

  INSERT INTO public.outing_attendees (outing_id, user_id, status, source)
  VALUES (p_outing, v_user, 'going', v_source)
  ON CONFLICT (outing_id, user_id)
  DO UPDATE SET status = 'going', source = EXCLUDED.source, updated_at = now();

  SELECT NULLIF(btrim(first_name), '') INTO v_name FROM public.profiles WHERE id = v_user;
  BEGIN
    INSERT INTO public.notifications (user_id, type, title, body, link, actor_name)
    VALUES (
      v_outing.organizer_id, 'outing_joined', 'Une place prise',
      COALESCE(v_name, 'Un membre') || ' vient à « ' || v_outing.title || ' ».',
      '/sorties/' || v_outing.slug, v_name);
  EXCEPTION WHEN OTHERS THEN
    NULL; -- la cloche ne bloque jamais une inscription
  END;
  RETURN jsonb_build_object('ok', true, 'left', v_outing.capacity - v_outing.reserved - v_taken - 1);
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
   ORDER BY t.distance_km NULLS FIRST, t.user_id
   LIMIT 300;
$fn$;

-- ------------------------------------------------------------------ ne plus se voir
CREATE OR REPLACE FUNCTION public.profile_visible_to_viewer(_subject uuid, _visibility text)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $fn$
  -- rgpd1_visibilite
  -- blk1_blocage
  SELECT CASE coalesce(_visibility, 'all')
    WHEN 'verified' THEN public.can_view_restricted_profile(_subject)
    WHEN 'members' THEN auth.uid() IS NOT NULL
    ELSE true
  END AND NOT public.member_hidden(_subject);
$fn$;

-- Les trois listes publiques gardent leur définition en cours, une condition s'ajoute à la fin de leur WHERE.
DO $do$
DECLARE v record; v_def text;
BEGIN
  FOR v IN SELECT * FROM (VALUES ('public_open_sits', 's.user_id'), ('public_small_missions', 'user_id'), ('public_outings', 'o.organizer_id')) x(name, who) LOOP
    v_def := rtrim(btrim(pg_get_viewdef(format('public.%I', v.name)::regclass)), ';');
    CONTINUE WHEN position('member_hidden' IN v_def) > 0;
    EXECUTE format('CREATE OR REPLACE VIEW public.%I AS %s AND NOT public.member_hidden(%s)', v.name, v_def, v.who);
    EXECUTE format('REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.%I FROM anon, authenticated', v.name);
  END LOOP;
END $do$;

ALTER POLICY "Authenticated can view relevant sits" ON public.sits USING (
  auth.uid() = user_id
  OR (status = 'published'::sit_status AND (NOT public.member_hidden(user_id) OR public.has_any_application(id)))
  OR public.has_accepted_application(id, auth.uid())
  OR public.has_role(auth.uid(), 'admin'::app_role));
ALTER POLICY "Authenticated can read open or own missions" ON public.small_missions USING (
  auth.uid() = user_id OR (status = 'open'::small_mission_status AND NOT public.member_hidden(user_id)));

-- Le fil reste ouvert pendant une garde acceptée.
CREATE OR REPLACE FUNCTION public.filter_blocked_partners(p_other_ids uuid[]) RETURNS SETOF uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $fn$
  -- blk1_blocage
  SELECT other_id FROM unnest(p_other_ids) AS other_id WHERE public.members_apart(auth.uid(), other_id);
$fn$;

-- ------------------------------------------------------------------ bloquer
-- Ce que nous partageons encore : à lire avant de bloquer.
CREATE OR REPLACE FUNCTION public.shared_with_member(p_user uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
-- blk1_blocage
DECLARE v_me uuid := auth.uid();
BEGIN
  IF v_me IS NULL OR p_user IS NULL OR p_user = v_me THEN RETURN jsonb_build_object('sit', NULL, 'groups', '[]'::jsonb, 'outings', '[]'::jsonb); END IF;
  RETURN jsonb_build_object(
    'sit', (SELECT jsonb_build_object('id', s.id, 'title', s.title, 'end_date', s.end_date) FROM public.sits s WHERE s.id = public.members_live_sit(v_me, p_user)),
    'groups', (SELECT coalesce(jsonb_agg(jsonb_build_object('id', p.id, 'title', public.perron_title(p)) ORDER BY p.month), '[]'::jsonb)
      FROM public.perrons p WHERE p.status IN ('waiting', 'open', 'dated') AND public.perron_in(p.id, v_me) AND public.perron_in(p.id, p_user)
        AND (p.status <> 'dated' OR EXISTS (SELECT 1 FROM public.outings o WHERE o.id = p.outing_id AND o.status = 'open' AND o.starts_at > now()))),
    'outings', (SELECT coalesce(jsonb_agg(jsonb_build_object('id', o.id, 'title', o.title, 'starts_at', o.starts_at, 'mine', o.organizer_id = v_me) ORDER BY o.starts_at), '[]'::jsonb)
      FROM public.outings o WHERE o.status = 'open' AND o.starts_at > now()
        AND (o.organizer_id = v_me OR EXISTS (SELECT 1 FROM public.outing_attendees a WHERE a.outing_id = o.id AND a.user_id = v_me AND a.status = 'going'))
        AND (o.organizer_id = p_user OR EXISTS (SELECT 1 FROM public.outing_attendees a WHERE a.outing_id = o.id AND a.user_id = p_user AND a.status = 'going'))
        AND NOT EXISTS (SELECT 1 FROM public.perrons p WHERE p.outing_id = o.id AND public.perron_in(p.id, v_me) AND public.perron_in(p.id, p_user))));
END $fn$;

-- Bloquer. Avec p_leave, je quitte nos groupes et nos sorties, et la personne perd sa place dans celles que j'organise.
CREATE OR REPLACE FUNCTION public.block_member(p_user uuid, p_leave boolean DEFAULT true) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- blk1_blocage
DECLARE v_me uuid := auth.uid(); v_shared jsonb; v_item jsonb; v_new integer;
BEGIN
  IF v_me IS NULL THEN RETURN jsonb_build_object('ok', false, 'reason', 'auth'); END IF;
  IF p_user IS NULL OR p_user = v_me OR NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = p_user) THEN RETURN jsonb_build_object('ok', false, 'reason', 'not_found'); END IF;
  v_shared := public.shared_with_member(p_user);
  INSERT INTO public.blocked_users (blocker_id, blocked_id) VALUES (v_me, p_user) ON CONFLICT (blocker_id, blocked_id) DO NOTHING;
  GET DIAGNOSTICS v_new = ROW_COUNT;
  IF coalesce(p_leave, true) THEN
    FOR v_item IN SELECT * FROM jsonb_array_elements(v_shared -> 'groups') LOOP PERFORM public.perron_leave((v_item ->> 'id')::uuid); END LOOP;
    FOR v_item IN SELECT * FROM jsonb_array_elements(v_shared -> 'outings') LOOP
      IF (v_item ->> 'mine')::boolean THEN PERFORM public.outing_remove_attendee((v_item ->> 'id')::uuid, p_user);
      ELSE PERFORM public.outing_leave((v_item ->> 'id')::uuid); END IF;
    END LOOP;
  END IF;
  RETURN jsonb_build_object('ok', true, 'already', v_new = 0, 'sit', v_shared -> 'sit');
END $fn$;

-- Ma liste, avec les prénoms : leurs fiches me sont désormais masquées.
CREATE OR REPLACE FUNCTION public.my_blocked_members()
RETURNS TABLE (id uuid, blocked_id uuid, first_name text, avatar_url text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  -- blk1_blocage
  SELECT b.id, b.blocked_id, p.first_name, p.avatar_url FROM public.blocked_users b LEFT JOIN public.profiles p ON p.id = b.blocked_id
  WHERE b.blocker_id = auth.uid() ORDER BY b.created_at DESC;
$fn$;

DO $do$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['members_blocked(uuid,uuid)', 'members_live_sit(uuid,uuid)', 'members_apart(uuid,uuid)', 'guard_blocked_members()', 'outing_alert_recipients(uuid,timestamptz)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon, authenticated', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO service_role', f);
  END LOOP;
  FOREACH f IN ARRAY ARRAY['has_any_application(uuid)', 'shared_with_member(uuid)', 'block_member(uuid,boolean)', 'my_blocked_members()', 'filter_blocked_partners(uuid[])', 'outing_join(uuid,text)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated, service_role', f);
  END LOOP;
  -- Appelées par des vues que les visiteurs lisent aussi.
  FOREACH f IN ARRAY ARRAY['member_hidden(uuid)', 'profile_visible_to_viewer(uuid,text)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO anon, authenticated, service_role', f);
  END LOOP;
END $do$;
