-- SORT15 (22/12/2026, audit claude/lots/audit-sorties-admin-22-decembre-2026.md, maquettes
-- https://claude.ai/artifact/YBEVEuDFjA7XVG1ohHg1Ee validees par Jeremie) : sort15_sorties.
-- Constat du 22/12 : la position d'une sortie etait celle du profil de l'organisateur (vide dans une
-- autre commune) ; l'organisatrice de la premiere sortie a recu « Maria Elisa vient » et jamais son
-- retrait ; l'alerte a touche une personne ; aucune sortie ne remontait dans l'administration.
--  * outings.place_exact et outings_place_point : point choisi pour un lieu public, sinon le profil ;
--  * public_outings : place_lat, place_lng, place_exact (arrondis hors point choisi) ;
--  * outing_alert_audience : 15 km, 30 km quand moins de 10 personnes sont a portee ;
--  * outing_reach(lat, lng, cp) : combien de membres recevraient la sortie ;
--  * emails left, alone et repropose a l'organisateur ;
--  * admin_outing_gestures, admin_log_outing_gesture, admin_outing_cities, signal outing_alone.
-- Rejouable. S'applique avant la publication du site.

ALTER TABLE public.outings ADD COLUMN IF NOT EXISTS place_exact boolean NOT NULL DEFAULT false;
ALTER TABLE public.outings ADD COLUMN IF NOT EXISTS repropose_sent_at timestamptz;

-- Passe apres trg_outings_before_write (ordre alphabetique des declencheurs).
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
REVOKE ALL ON FUNCTION public.outings_place_point() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS trg_outings_place_point ON public.outings;
CREATE TRIGGER trg_outings_place_point
  BEFORE INSERT OR UPDATE ON public.outings
  FOR EACH ROW EXECUTE FUNCTION public.outings_place_point();

CREATE OR REPLACE VIEW public.public_outings AS
SELECT o.id,
    o.slug,
    o.organizer_id,
    o.title,
    o.description,
    o.category,
    o.starts_at,
    o.place_kind,
    o.place_label,
    o.setting,
    o.city,
    o.postal_code,
    o.capacity,
    o.reserved,
    o.participation_eur,
    o.status,
    o.cancel_note,
    o.cancelled_at,
    o.created_at,
    (o.reserved + (( SELECT count(*) AS count
           FROM public.outing_attendees a
          WHERE a.outing_id = o.id AND a.status = 'going'::text)))::integer AS taken,
    p.first_name AS organizer_first_name,
    p.created_at AS organizer_member_since,
    COALESCE(p.identity_verified, false) AS organizer_identity_verified,
    o.activity,
    o.activity_note,
    -- sort15_lieu : le point choisi pour un lieu public ; sinon un point arrondi (1 km environ),
    -- jamais la position d'un domicile.
    CASE WHEN o.place_kind = 'online' THEN NULL WHEN o.place_exact THEN o.latitude ELSE round(o.latitude, 2) END AS place_lat,
    CASE WHEN o.place_kind = 'online' THEN NULL WHEN o.place_exact THEN o.longitude ELSE round(o.longitude, 2) END AS place_lng,
    o.place_exact
   FROM public.outings o
     JOIN public.profiles p ON p.id = o.organizer_id
  WHERE o.hidden_at IS NULL;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.public_outings FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.public_outings TO anon, authenticated;

-- Qui recoit une sortie posee ici : 15 km ou la distance choisie, 30 km pour qui n'a rien choisi
-- quand moins de 10 personnes sont a portee.
CREATE OR REPLACE FUNCTION public.outing_alert_audience(p_lat numeric, p_lng numeric, p_postal text, p_exclude uuid DEFAULT NULL)
 RETURNS TABLE(user_id uuid, distance_km numeric, widened boolean)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $fn$
  -- sort15_audience
  WITH base AS (
    SELECT p.id, (COALESCE(p_postal, '') <> '' AND COALESCE(p.postal_code, '') = p_postal) AS same,
           pref.user_id IS NOT NULL AS chosen, COALESCE(pref.radius, '15') AS r,
           CASE WHEN p_lat IS NOT NULL AND p_lng IS NOT NULL AND p.latitude IS NOT NULL AND p.longitude IS NOT NULL
                THEN public.outing_distance_km(p_lat, p_lng, p.latitude::numeric, p.longitude::numeric) END AS km
      FROM public.profiles p
      LEFT JOIN public.outing_alert_preferences pref ON pref.user_id = p.id
     WHERE p.id IS DISTINCT FROM p_exclude
       AND COALESCE(p.account_status, 'active') = 'active'
       AND COALESCE(pref.enabled, true)
  ), few AS (
    SELECT count(*) < 10 AND p_lat IS NOT NULL AND p_lng IS NOT NULL AS w FROM base b
     WHERE b.same OR (b.r <> 'quartier' AND b.km <= CASE b.r WHEN '5' THEN 5 ELSE 15 END)
  )
  SELECT b.id, round(b.km, 1), few.w
    FROM base b CROSS JOIN few
   WHERE b.same
      OR (b.r <> 'quartier' AND b.km <= CASE WHEN b.r = '5' THEN 5 WHEN few.w AND NOT b.chosen THEN 30 ELSE 15 END);
$fn$;
REVOKE ALL ON FUNCTION public.outing_alert_audience(numeric, numeric, text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.outing_alert_audience(numeric, numeric, text, uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.outing_alert_recipients(p_outing uuid, p_now timestamptz DEFAULT now())
 RETURNS TABLE(user_id uuid, distance_km numeric)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $fn$
  -- sort8_alerte_tous_les_membres
  -- sort15_audience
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
   ORDER BY t.distance_km NULLS FIRST, t.user_id
   LIMIT 300;
$fn$;
REVOKE ALL ON FUNCTION public.outing_alert_recipients(uuid, timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.outing_alert_recipients(uuid, timestamptz) TO service_role;

-- Point arrondi : le compte ne sert pas a situer quelqu'un.
CREATE OR REPLACE FUNCTION public.outing_reach(p_lat numeric, p_lng numeric, p_postal text DEFAULT '')
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $fn$
-- sort15_audience
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'AUTH_ONLY' USING ERRCODE = '42501';
  END IF;
  RETURN (SELECT jsonb_build_object('members', LEAST(count(DISTINCT t.user_id) FILTER (WHERE l.user_id IS NULL), 300), 'radius_km', CASE WHEN COALESCE(bool_or(t.widened), p_lat IS NOT NULL AND p_lng IS NOT NULL) THEN 30 ELSE 15 END)
            FROM public.outing_alert_audience(round(p_lat, 2), round(p_lng, 2), p_postal, auth.uid()) t
           -- Une alerte par semaine et par membre : le compte annonce les envois reels.
           LEFT JOIN public.outing_alert_log l ON l.user_id = t.user_id AND l.created_at > now() - interval '7 days');
END
$fn$;
REVOKE ALL ON FUNCTION public.outing_reach(numeric, numeric, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.outing_reach(numeric, numeric, text) TO authenticated, service_role;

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
BEGIN
  IF NOT COALESCE((SELECT enabled FROM public.feature_flags WHERE key = 'sorties_emails'), false) THEN
    RETURN 0;
  END IF;
  SELECT * INTO v_outing FROM public.outings WHERE id = p_outing;
  IF NOT FOUND THEN RETURN 0; END IF;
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
REVOKE ALL ON FUNCTION public.outing_email_enqueue(text, uuid, uuid, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.outing_email_enqueue(text, uuid, uuid, text, text) TO service_role;

CREATE OR REPLACE FUNCTION public.outing_email_on_attendee() RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $fn$
-- sort3_emails_sorties
DECLARE
  v_organizer uuid;
  v_name text;
BEGIN
  -- sort15_organisateur_prevenu : le retrait se dit comme l'inscription.
  IF TG_OP = 'UPDATE' THEN
    IF NEW.status = OLD.status OR NOT (NEW.status = 'going' OR (NEW.status = 'left' AND OLD.status = 'going')) THEN
      RETURN NEW;
    END IF;
  ELSIF NEW.status <> 'going' THEN
    RETURN NEW;
  END IF;
  BEGIN
    SELECT organizer_id INTO v_organizer FROM public.outings WHERE id = NEW.outing_id;
    SELECT NULLIF(btrim(first_name), '') INTO v_name FROM public.profiles WHERE id = NEW.user_id;
    IF NEW.status = 'left' THEN
      PERFORM public.outing_email_enqueue('left', NEW.outing_id, v_organizer, v_name, NEW.user_id::text || '@' || to_char(now(), 'YYYYMMDDHH24MI'));
    ELSE
      -- Une personne qui revient après un retrait est annoncée de nouveau.
      PERFORM public.outing_email_enqueue('joined', NEW.outing_id, v_organizer, v_name,
        NEW.user_id::text || CASE WHEN TG_OP = 'UPDATE' THEN '@' || to_char(now(), 'YYYYMMDDHH24MI') ELSE '' END);
    END IF;
  EXCEPTION WHEN OTHERS THEN
    NULL; -- l'email ne bloque jamais une inscription
  END;
  RETURN NEW;
END
$fn$;
REVOKE ALL ON FUNCTION public.outing_email_on_attendee() FROM PUBLIC, anon, authenticated;

-- Le lendemain, entre 10 h et 20 h a Paris : une sortie restee sans inscrit se repropose, une fois.
CREATE OR REPLACE FUNCTION public.outing_enqueue_repropose(p_now timestamptz DEFAULT now()) RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $fn$
-- sort15_organisateur_prevenu
DECLARE
  v_paris timestamp := p_now AT TIME ZONE 'Europe/Paris';
  v_outing record;
  v_count integer := 0;
BEGIN
  IF NOT COALESCE((SELECT enabled FROM public.feature_flags WHERE key = 'sorties_emails'), false)
     OR extract(hour FROM v_paris) NOT BETWEEN 10 AND 19 THEN
    RETURN 0;
  END IF;
  FOR v_outing IN
    SELECT o.id, o.organizer_id FROM public.outings o
     WHERE o.status = 'open' AND o.hidden_at IS NULL AND o.repropose_sent_at IS NULL
       AND (o.starts_at AT TIME ZONE 'Europe/Paris')::date = v_paris::date - 1
       AND NOT EXISTS (SELECT 1 FROM public.outing_attendees a WHERE a.outing_id = o.id AND a.status = 'going')
     LIMIT 200
  LOOP
    v_count := v_count + public.outing_email_enqueue('repropose', v_outing.id, v_outing.organizer_id);
    PERFORM set_config('guardiens.outing_rpc', '1', true);
    UPDATE public.outings SET repropose_sent_at = p_now WHERE id = v_outing.id;
    PERFORM set_config('guardiens.outing_rpc', '0', true);
  END LOOP;
  RETURN v_count;
END
$fn$;
REVOKE ALL ON FUNCTION public.outing_enqueue_repropose(timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.outing_enqueue_repropose(timestamptz) TO service_role;

-- Une sortie a trois jours ou moins, sans inscrit, remonte dans la Vue d'ensemble.
CREATE OR REPLACE FUNCTION public.detect_outings_alone(p_now timestamptz DEFAULT now()) RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $fn$
-- sort15_remontee
DECLARE
  v_inserted integer := 0;
BEGIN
  UPDATE public.admin_signals s
     SET resolved_at = p_now, action_taken = 'auto_resolved_outing'
   WHERE s.signal_type = 'outing_alone' AND s.resolved_at IS NULL
     AND NOT EXISTS (SELECT 1 FROM public.outings o
                      WHERE o.id = s.entity_id AND o.status = 'open' AND o.hidden_at IS NULL AND o.starts_at > p_now
                        AND NOT EXISTS (SELECT 1 FROM public.outing_attendees a WHERE a.outing_id = o.id AND a.status = 'going'));
  INSERT INTO public.admin_signals (signal_type, severity, entity_type, entity_id, metadata)
  SELECT 'outing_alone', CASE WHEN o.starts_at <= p_now + interval '36 hours' THEN 'critical' ELSE 'warning' END,
         'outing', o.id, jsonb_build_object('title', o.title, 'city', o.city, 'starts_at', o.starts_at)
    FROM public.outings o
   WHERE o.status = 'open' AND o.hidden_at IS NULL AND o.place_kind <> 'online'
     AND o.starts_at > p_now AND o.starts_at <= p_now + interval '3 days'
     AND NOT EXISTS (SELECT 1 FROM public.outing_attendees a WHERE a.outing_id = o.id AND a.status = 'going')
     -- Un geste de l'equipe laisse le temps d'agir avant de remonter la sortie.
     AND NOT EXISTS (SELECT 1 FROM public.admin_outing_gestures g
                      WHERE g.outing_id = o.id
                        AND public.admin_gesture_return_at(g.created_at, (o.starts_at AT TIME ZONE 'Europe/Paris')::date) > p_now)
  ON CONFLICT (signal_type, entity_id) WHERE resolved_at IS NULL DO NOTHING;
  GET DIAGNOSTICS v_inserted = ROW_COUNT;
  UPDATE public.admin_signals s SET severity = 'critical'
    FROM public.outings o
   WHERE s.signal_type = 'outing_alone' AND s.resolved_at IS NULL AND s.severity = 'warning'
     AND o.id = s.entity_id AND o.starts_at <= p_now + interval '36 hours';
  RETURN v_inserted;
END
$fn$;
REVOKE ALL ON FUNCTION public.detect_outings_alone(timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.detect_outings_alone(timestamptz) TO service_role;

CREATE OR REPLACE FUNCTION public.outing_enqueue_reminders(p_now timestamptz DEFAULT now()) RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $fn$
-- sort3_emails_sorties
DECLARE
  v_paris timestamp := p_now AT TIME ZONE 'Europe/Paris';
  v_outing record;
  v_att record;
  v_count integer := 0;
BEGIN
  -- sort15_suivi_horaire : le même passage relit les sorties sans inscrit et celles de la veille.
  BEGIN
    PERFORM public.detect_outings_alone(p_now);
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'detect_outings_alone: %', SQLERRM;
  END;
  BEGIN
    v_count := public.outing_enqueue_repropose(p_now);
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'outing_enqueue_repropose: %', SQLERRM;
  END;
  IF NOT COALESCE((SELECT enabled FROM public.feature_flags WHERE key = 'sorties_emails'), false) THEN
    RETURN v_count;
  END IF;
  IF extract(hour FROM v_paris) < 18 THEN
    RETURN v_count;
  END IF;
  FOR v_outing IN
    SELECT o.id, o.organizer_id, to_char(o.starts_at AT TIME ZONE 'Europe/Paris', 'YYYYMMDD') AS jour FROM public.outings o
    WHERE o.status = 'open' AND o.hidden_at IS NULL AND o.reminder_sent_at IS NULL
      AND (o.starts_at AT TIME ZONE 'Europe/Paris')::date = (v_paris::date + 1)
    ORDER BY o.starts_at
    LIMIT 200
  LOOP
    -- Sans inscrit, l'organisateur le sait la veille : il ne se déplace pas pour rien.
    IF EXISTS (SELECT 1 FROM public.outing_attendees a WHERE a.outing_id = v_outing.id AND a.status = 'going') THEN
      v_count := v_count + public.outing_email_enqueue('reminder', v_outing.id, v_outing.organizer_id);
      FOR v_att IN SELECT a.user_id FROM public.outing_attendees a WHERE a.outing_id = v_outing.id AND a.status = 'going' LOOP
        v_count := v_count + public.outing_email_enqueue('reminder', v_outing.id, v_att.user_id);
      END LOOP;
    ELSE
      v_count := v_count + public.outing_email_enqueue('alone', v_outing.id, v_outing.organizer_id, NULL, v_outing.jour);
    END IF;
    PERFORM set_config('guardiens.outing_rpc', '1', true);
    UPDATE public.outings SET reminder_sent_at = p_now WHERE id = v_outing.id;
    PERFORM set_config('guardiens.outing_rpc', '0', true);
  END LOOP;
  RETURN v_count;
END
$fn$;
REVOKE ALL ON FUNCTION public.outing_enqueue_reminders(timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.outing_enqueue_reminders(timestamptz) TO service_role;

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
  -- sort15_date_de_la_sortie
  IF p_entity_type = 'outing' THEN
    SELECT (o.starts_at AT TIME ZONE 'Europe/Paris')::date INTO v_start FROM public.outings o WHERE o.id = p_entity_id;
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

CREATE TABLE IF NOT EXISTS public.admin_outing_gestures (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  outing_id  uuid NOT NULL REFERENCES public.outings(id) ON DELETE CASCADE,
  kind       text NOT NULL CHECK (kind IN ('organizer_written', 'shared')),
  admin_id   uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS admin_outing_gestures_outing_idx ON public.admin_outing_gestures (outing_id, created_at DESC);
ALTER TABLE public.admin_outing_gestures ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admins read admin_outing_gestures" ON public.admin_outing_gestures;
CREATE POLICY "Admins read admin_outing_gestures" ON public.admin_outing_gestures
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
REVOKE ALL ON public.admin_outing_gestures FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.admin_outing_gestures TO authenticated;
GRANT ALL ON public.admin_outing_gestures TO service_role;

CREATE OR REPLACE FUNCTION public.admin_log_outing_gesture(p_outing uuid, p_kind text) RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $fn$
-- sort15_gestes
DECLARE
  n integer;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Not authorized' USING ERRCODE = '42501';
  END IF;
  INSERT INTO public.admin_outing_gestures (outing_id, kind, admin_id) VALUES (p_outing, p_kind, auth.uid());
  UPDATE public.admin_signals s SET resolved_at = now(), action_taken = p_kind, admin_id = auth.uid()
   WHERE s.resolved_at IS NULL AND s.signal_type = 'outing_alone' AND s.entity_type = 'outing' AND s.entity_id = p_outing;
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n;
END
$fn$;
REVOKE ALL ON FUNCTION public.admin_log_outing_gesture(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_log_outing_gesture(uuid, text) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.admin_outings_overview(p_limit integer DEFAULT 200) RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $fn$
-- sort5_admin_sorties
DECLARE
  v_limit integer := LEAST(GREATEST(COALESCE(p_limit, 200), 1), 500);
  v_counters jsonb;
  v_outings jsonb;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'ADMIN_ONLY' USING ERRCODE = '42501';
  END IF;

  SELECT jsonb_build_object(
    'published_total', (SELECT count(*) FROM public.outings),
    'published_30d', (SELECT count(*) FROM public.outings o WHERE o.created_at > now() - interval '30 days'),
    'upcoming_open', (SELECT count(*) FROM public.outings o
                      WHERE o.status = 'open' AND o.hidden_at IS NULL AND o.starts_at > now()),
    'with_attendee', (SELECT count(*) FROM public.outings o
                      WHERE EXISTS (SELECT 1 FROM public.outing_attendees a
                                    WHERE a.outing_id = o.id AND a.status = 'going')),
    'organizers', (SELECT count(DISTINCT o.organizer_id) FROM public.outings o),
    'cancelled', (SELECT count(*) FROM public.outings o WHERE o.status = 'cancelled'),
    'hidden', (SELECT count(*) FROM public.outings o WHERE o.hidden_at IS NOT NULL),
    'joins_total', (SELECT count(*) FROM public.outing_attendees a WHERE a.status = 'going'),
    'joins_by_source', COALESCE((SELECT jsonb_object_agg(s.source, s.n)
                                 FROM (SELECT a.source, count(*) AS n FROM public.outing_attendees a
                                       WHERE a.status = 'going' GROUP BY a.source) s), '{}'::jsonb),
    'left_total', (SELECT count(*) FROM public.outing_attendees a WHERE a.status = 'left'),
    'alerts_sent', (SELECT count(*) FROM public.outing_alert_log),
    'alerts_sent_7d', (SELECT count(*) FROM public.outing_alert_log l WHERE l.created_at > now() - interval '7 days'),
    'alerts_stopped', (SELECT count(*) FROM public.outing_alert_preferences p WHERE NOT p.enabled),
    'alerts_radius', COALESCE((SELECT jsonb_object_agg(r.radius, r.n)
                               FROM (SELECT p.radius, count(*) AS n FROM public.outing_alert_preferences p
                                     WHERE p.enabled GROUP BY p.radius) r), '{}'::jsonb),
    -- sort15_tunnel : membres hors équipe, depuis l'ouverture de la rubrique.
    'forms_opened', (SELECT count(DISTINCT e.user_id) FROM public.analytics_events e
                     WHERE e.event_type = 'outing_form_opened' AND e.user_id IS NOT NULL
                       AND NOT public.has_role(e.user_id, 'admin'::public.app_role)),
    'members_published', (SELECT count(DISTINCT o.organizer_id) FROM public.outings o
                          WHERE NOT public.has_role(o.organizer_id, 'admin'::public.app_role)),
    'members_joined', (SELECT count(DISTINCT a.user_id) FROM public.outing_attendees a
                       WHERE a.status = 'going' AND NOT public.has_role(a.user_id, 'admin'::public.app_role)),
    'reports_open', (SELECT count(*) FROM public.reports r WHERE r.target_type = 'outing' AND r.status = 'new'),
    'flags', COALESCE((SELECT jsonb_object_agg(f.key, f.enabled) FROM public.feature_flags f
                       WHERE f.key IN ('sorties', 'sorties_emails', 'sorties_alertes')), '{}'::jsonb)
  ) INTO v_counters;

  SELECT COALESCE(jsonb_agg(to_jsonb(x) ORDER BY x.created_at DESC), '[]'::jsonb) INTO v_outings
  FROM (
    SELECT o.id, o.slug, o.title, o.category, o.city, o.place_kind, o.starts_at, o.created_at,
           o.status, o.hidden_at, o.capacity, o.reserved,
           o.organizer_id,
           p.first_name AS organizer_first_name,
           p.last_seen_at AS organizer_last_seen_at,
           (SELECT count(*) FROM public.outing_attendees a
            WHERE a.outing_id = o.id AND a.status = 'going') AS taken,
           COALESCE((SELECT jsonb_object_agg(s.source, s.n)
                     FROM (SELECT a.source, count(*) AS n FROM public.outing_attendees a
                           WHERE a.outing_id = o.id AND a.status = 'going' GROUP BY a.source) s), '{}'::jsonb) AS sources,
           (SELECT count(*) FROM public.outing_alert_log l WHERE l.outing_id = o.id) AS alerts_sent,
           (SELECT count(DISTINCT r.reporter_id) FROM public.reports r
            WHERE r.target_type = 'outing' AND r.target_id = o.id AND r.status = 'new') AS reports_open,
           w.first_name AS last_left_name, w.at AS last_left_at,
           EXISTS (SELECT 1 FROM public.email_deferred_queue q
                    WHERE q.idempotency_key LIKE 'outing-left-' || o.id::text || '-%') AS left_told,
           g.kind AS gesture_kind, g.created_at AS gesture_at,
           CASE WHEN g.created_at IS NOT NULL
                THEN public.admin_gesture_return_at(g.created_at, (o.starts_at AT TIME ZONE 'Europe/Paris')::date) END AS return_at
    FROM public.outings o
    LEFT JOIN public.profiles p ON p.id = o.organizer_id
    LEFT JOIN LATERAL (SELECT q.first_name, a.updated_at AS at FROM public.outing_attendees a JOIN public.profiles q ON q.id = a.user_id
                        WHERE a.outing_id = o.id AND a.status = 'left' ORDER BY a.updated_at DESC LIMIT 1) w ON true
    LEFT JOIN LATERAL (SELECT x.kind, x.created_at FROM public.admin_outing_gestures x
                        WHERE x.outing_id = o.id ORDER BY x.created_at DESC LIMIT 1) g ON true
    ORDER BY o.created_at DESC
    LIMIT v_limit
  ) x;

  RETURN jsonb_build_object('counters', v_counters, 'outings', v_outings, 'generated_at', now());
END
$fn$;
REVOKE ALL ON FUNCTION public.admin_outings_overview(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_outings_overview(integer) TO authenticated, service_role;

-- Les villes ou une sortie previendrait le plus de monde a 15 km, parmi celles ou des membres sont venus ce mois-ci.
CREATE OR REPLACE FUNCTION public.admin_outing_cities(p_limit integer DEFAULT 6)
 RETURNS TABLE(city text, reach integer, active integer)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $fn$
-- sort15_villes
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Not authorized' USING ERRCODE = '42501';
  END IF;
  RETURN QUERY
  WITH m AS (
    SELECT p.latitude::numeric AS la, p.longitude::numeric AS lo, lower(btrim(p.city)) AS v,
           COALESCE(p.last_seen_at > now() - interval '30 days', false) AS recent
      FROM public.profiles p
     WHERE COALESCE(p.account_status, 'active') = 'active' AND p.latitude IS NOT NULL AND p.longitude IS NOT NULL
       AND NOT EXISTS (SELECT 1 FROM public.outing_alert_preferences f WHERE f.user_id = p.id AND NOT f.enabled)
  ), c AS (
    -- Mediane : une position aberrante ne deplace pas la ville.
    SELECT m.v, percentile_cont(0.5) WITHIN GROUP (ORDER BY m.la::float8)::numeric AS la,
           percentile_cont(0.5) WITHIN GROUP (ORDER BY m.lo::float8)::numeric AS lo
      FROM m WHERE m.recent AND m.v <> '' GROUP BY m.v ORDER BY count(*) DESC, m.v LIMIT 15
  ), n AS (
    SELECT c.v, count(*)::int AS nr, (count(*) FILTER (WHERE m.recent))::int AS na
      FROM c JOIN m ON public.outing_distance_km(c.la, c.lo, m.la, m.lo) <= 15 GROUP BY c.v
  )
  SELECT initcap(n.v), n.nr, n.na FROM n ORDER BY n.nr DESC, n.v LIMIT LEAST(GREATEST(COALESCE(p_limit, 6), 1), 15);
END
$fn$;
REVOKE ALL ON FUNCTION public.admin_outing_cities(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_outing_cities(integer) TO authenticated, service_role;
