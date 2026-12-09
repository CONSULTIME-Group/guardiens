-- Lot CLE5b2a (9 décembre 2026) : les balades des membres, relecture et fiche publique.
-- Repère : cle5b2_balades_membres.
--
-- Maquettes « Partager une balade », « Relecture des balades » et « Fiche
-- balade publique » du canevas CLE4 et CLE5 (GO de Jérémie le 09/12, aucun
-- tracé ni position du téléphone, un départ public seulement).
--
-- 1. walks gagne guide_slug (adresse /guides/[ville]/balades/[slug]),
--    auto_flags (contrôle automatique : coordonnées retirées du texte) et
--    thanks_count ; statut a_corriger (correction demandée par l'équipe).
-- 2. walk_save_member : un membre partage une balade depuis le guide d'une
--    ville ou après une garde (gardien accepté, garde commencée ou passée) ;
--    départ à 300 m au moins de son domicile et du logement gardé ; texte de
--    120 signes au moins ; trois balades en attente au plus ; photos du
--    stockage mission-photos rangées sous son identifiant.
-- 3. walk_review : publier, demander une correction, refuser, retirer ; un
--    message prévient l'auteur ; la publication remet en file Prerender le
--    guide et la fiche.
-- 4. Lectures publiques : get_city_walks (balades publiées à 15 km du centre
--    du guide), get_public_walk (fiche, indexable au-delà de 300 signes et
--    une photo) ; walk_admin_queue pour l'équipe.
-- 5. Merci : walk_thanks, un merci par membre et par balade, membre actif sur
--    90 jours, 10 par jour, jamais sur sa propre balade ; merci_recu au barème.

ALTER TABLE public.walks ADD COLUMN IF NOT EXISTS guide_slug text;
ALTER TABLE public.walks ADD COLUMN IF NOT EXISTS auto_flags text[] NOT NULL DEFAULT ARRAY[]::text[];
ALTER TABLE public.walks ADD COLUMN IF NOT EXISTS thanks_count integer NOT NULL DEFAULT 0;
ALTER TABLE public.walks DROP CONSTRAINT IF EXISTS walks_status_check;
ALTER TABLE public.walks ADD CONSTRAINT walks_status_check
  CHECK (status IN ('prive', 'en_relecture', 'a_corriger', 'publiee', 'refusee', 'retiree'));
CREATE INDEX IF NOT EXISTS walks_publiees ON public.walks (guide_slug) WHERE status = 'publiee';

COMMENT ON COLUMN public.walks.guide_slug IS 'cle5b2_balades_membres : guide de ville de la balade, adresse /guides/[guide_slug]/balades/[slug].';

CREATE TABLE IF NOT EXISTS public.walk_thanks (
  walk_id uuid NOT NULL REFERENCES public.walks(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (walk_id, user_id)
);
COMMENT ON TABLE public.walk_thanks IS 'cle5b2_balades_membres : un merci par membre et par balade.';
GRANT ALL ON public.walk_thanks TO service_role;
REVOKE ALL ON public.walk_thanks FROM anon, authenticated;
ALTER TABLE public.walk_thanks ENABLE ROW LEVEL SECURITY;

-- Guide d'une balade : celui de la commune, sinon le plus proche à 25 km du départ.
CREATE OR REPLACE FUNCTION public.walk_guide_for(p_city text, p_lat double precision, p_lng double precision)
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  -- cle5b2_balades_membres
  SELECT coalesce(
    (SELECT g.slug FROM public.city_guides g
      WHERE g.published AND public.keys_commune_key(g.city) = public.keys_commune_key(p_city) LIMIT 1),
    (SELECT g.slug FROM public.city_guides g
      WHERE g.published AND g.latitude IS NOT NULL AND g.longitude IS NOT NULL
        AND p_lat IS NOT NULL AND p_lng IS NOT NULL
        AND public.haversine_km(p_lat, p_lng, g.latitude, g.longitude) <= 25
      ORDER BY public.haversine_km(p_lat, p_lng, g.latitude, g.longitude) LIMIT 1));
$function$;

-- Balade partagée par un membre, depuis un guide ou après une garde.
CREATE OR REPLACE FUNCTION public.walk_save_member(p_walk jsonb, p_sit uuid DEFAULT NULL, p_walk_id uuid DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  -- cle5b2_balades_membres
  v_user uuid := auth.uid();
  v_lat double precision := (p_walk->>'start_lat')::double precision;
  v_lng double precision := (p_walk->>'start_lng')::double precision;
  v_raw text := coalesce(p_walk->>'body', '');
  v_body text := public.walk_clean_text(p_walk->>'body');
  v_name text := btrim(coalesce(p_walk->>'name', ''));
  v_city text := btrim(coalesce(p_walk->>'city', ''));
  v_flags text[] := ARRAY[]::text[];
  v_photos text[];
  v_home_lat double precision;
  v_home_lng double precision;
  v_owner uuid;
  v_guide text;
  v_place uuid;
  v_row public.walks%ROWTYPE;
BEGIN
  IF v_user IS NULL THEN
    RAISE EXCEPTION 'WALK_NOT_SIGNED_IN' USING ERRCODE = 'P0001';
  END IF;
  IF v_lat IS NULL OR v_lng IS NULL OR char_length(btrim(coalesce(p_walk->>'start_label', ''))) < 2 THEN
    RAISE EXCEPTION 'WALK_START_REQUIRED' USING ERRCODE = 'P0001';
  END IF;
  IF char_length(v_name) < 3 THEN
    RAISE EXCEPTION 'WALK_NAME_REQUIRED' USING ERRCODE = 'P0001';
  END IF;
  IF char_length(v_body) < 120 THEN
    RAISE EXCEPTION 'WALK_BODY_TOO_SHORT' USING ERRCODE = 'P0001';
  END IF;

  -- Domicile du membre, puis logement gardé : départ à 300 m au moins.
  SELECT p.latitude, p.longitude INTO v_home_lat, v_home_lng FROM public.profiles p WHERE p.id = v_user;
  IF v_home_lat IS NOT NULL AND v_home_lng IS NOT NULL
     AND public.haversine_km(v_lat, v_lng, v_home_lat, v_home_lng) < 0.3 THEN
    RAISE EXCEPTION 'WALK_START_TOO_CLOSE' USING ERRCODE = 'P0001';
  END IF;
  IF p_sit IS NOT NULL THEN
    SELECT s.user_id, coalesce(nullif(v_city, ''), s.city) INTO v_owner, v_city
    FROM public.sits s
    WHERE s.id = p_sit AND s.status::text IN ('in_progress', 'completed', 'archived')
      AND EXISTS (SELECT 1 FROM public.applications a WHERE a.sit_id = s.id AND a.sitter_id = v_user AND a.status::text = 'accepted');
    IF v_owner IS NULL THEN
      RAISE EXCEPTION 'WALK_SIT_NOT_YOURS' USING ERRCODE = '42501';
    END IF;
    SELECT p.latitude, p.longitude INTO v_home_lat, v_home_lng FROM public.profiles p WHERE p.id = v_owner;
    IF v_home_lat IS NOT NULL AND v_home_lng IS NOT NULL
       AND public.haversine_km(v_lat, v_lng, v_home_lat, v_home_lng) < 0.3 THEN
      RAISE EXCEPTION 'WALK_START_TOO_CLOSE' USING ERRCODE = 'P0001';
    END IF;
  END IF;
  IF v_city = '' THEN
    RAISE EXCEPTION 'WALK_CITY_REQUIRED' USING ERRCODE = 'P0001';
  END IF;

  v_guide := coalesce(
    (SELECT g.slug FROM public.city_guides g WHERE g.published AND g.slug = p_walk->>'guide_slug'),
    public.walk_guide_for(v_city, v_lat, v_lng));
  IF v_guide IS NULL THEN
    RAISE EXCEPTION 'WALK_NO_GUIDE' USING ERRCODE = 'P0001';
  END IF;

  -- Photos : stockage mission-photos, dossier du membre, trois au plus.
  SELECT coalesce(array_agg(x ORDER BY n), ARRAY[]::text[]) INTO v_photos
  FROM jsonb_array_elements_text(coalesce(p_walk->'photos', '[]'::jsonb)) WITH ORDINALITY AS t(x, n)
  WHERE n <= 3 AND x ~ ('/storage/v1/object/public/mission-photos/' || v_user::text || '/');

  IF btrim(regexp_replace(v_raw, '[[:space:]]+', ' ', 'g')) <> v_body THEN
    v_flags := array_append(v_flags, 'coordonnees_retirees');
  END IF;
  v_place := CASE WHEN p_walk->>'start_place_id' ~* '^[0-9a-f-]{36}$' THEN (p_walk->>'start_place_id')::uuid END;

  IF p_walk_id IS NULL THEN
    IF (SELECT count(*) FROM public.walks w WHERE w.author_id = v_user AND w.kind = 'membre' AND w.status IN ('en_relecture', 'a_corriger')) >= 3 THEN
      RAISE EXCEPTION 'WALK_TOO_MANY_PENDING' USING ERRCODE = 'P0001';
    END IF;
    INSERT INTO public.walks (author_id, kind, source_sit_id, name, city, start_place_id, start_label, start_lat, start_lng,
      duration_min, distance_band, shape, leash, water, shade, body, photos, share_in_guide, status, guide_slug, auto_flags)
    VALUES (v_user, 'membre', p_sit, v_name, v_city, v_place, btrim(p_walk->>'start_label'), v_lat, v_lng,
      (p_walk->>'duration_min')::integer, nullif(p_walk->>'distance_band', ''), nullif(p_walk->>'shape', ''),
      coalesce(nullif(p_walk->>'leash', ''), 'inconnu'), coalesce((p_walk->>'water')::boolean, false),
      coalesce((p_walk->>'shade')::boolean, false), v_body, v_photos, true, 'en_relecture', v_guide, v_flags)
    RETURNING * INTO v_row;
  ELSE
    UPDATE public.walks w SET
      name = v_name, city = v_city, start_place_id = v_place, start_label = btrim(p_walk->>'start_label'),
      start_lat = v_lat, start_lng = v_lng, duration_min = (p_walk->>'duration_min')::integer,
      distance_band = nullif(p_walk->>'distance_band', ''), shape = nullif(p_walk->>'shape', ''),
      leash = coalesce(nullif(p_walk->>'leash', ''), 'inconnu'), water = coalesce((p_walk->>'water')::boolean, false),
      shade = coalesce((p_walk->>'shade')::boolean, false), body = v_body, photos = v_photos,
      status = 'en_relecture', guide_slug = v_guide, auto_flags = v_flags, updated_at = now()
    WHERE w.id = p_walk_id AND w.author_id = v_user AND w.kind = 'membre' AND w.status IN ('en_relecture', 'a_corriger')
    RETURNING * INTO v_row;
    IF v_row.id IS NULL THEN
      RAISE EXCEPTION 'WALK_NOT_FOUND' USING ERRCODE = 'P0002';
    END IF;
  END IF;
  RETURN to_jsonb(v_row) - 'reviewed_by';
END;
$function$;

-- Relecture : publier, demander une correction, refuser, retirer.
CREATE OR REPLACE FUNCTION public.walk_review(p_walk uuid, p_decision text, p_note text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  -- cle5b1_balades, cle5b2_balades_membres
  v_row public.walks%ROWTYPE;
  v_note text := nullif(btrim(coalesce(p_note, '')), '');
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin'::app_role) THEN
    RAISE EXCEPTION 'Réservé à l''équipe' USING ERRCODE = '42501';
  END IF;
  IF p_decision NOT IN ('publiee', 'a_corriger', 'refusee', 'retiree') THEN
    RAISE EXCEPTION 'WALK_BAD_DECISION' USING ERRCODE = '22023';
  END IF;
  IF p_decision IN ('a_corriger', 'refusee') AND v_note IS NULL THEN
    RAISE EXCEPTION 'WALK_NOTE_REQUIRED' USING ERRCODE = 'P0001';
  END IF;
  UPDATE public.walks w SET
    status = p_decision,
    review_note = v_note,
    reviewed_by = auth.uid(),
    reviewed_at = now(),
    published_at = CASE WHEN p_decision = 'publiee' THEN coalesce(w.published_at, now()) END,
    guide_slug = coalesce(w.guide_slug, public.walk_guide_for(w.city, w.start_lat, w.start_lng)),
    slug = CASE WHEN p_decision = 'publiee' THEN coalesce(w.slug,
      regexp_replace(coalesce(public.keys_commune_key(coalesce(w.name, w.start_label)), 'balade'), ' ', '-', 'g')
      || '-' || left(replace(w.id::text, '-', ''), 6)) ELSE w.slug END,
    updated_at = now()
  WHERE w.id = p_walk AND (w.share_in_guide OR w.kind = 'membre')
  RETURNING * INTO v_row;
  IF v_row.id IS NULL THEN
    RAISE EXCEPTION 'WALK_NOT_FOUND' USING ERRCODE = 'P0002';
  END IF;
  IF p_decision = 'publiee' AND v_row.guide_slug IS NULL THEN
    RAISE EXCEPTION 'WALK_NO_GUIDE' USING ERRCODE = 'P0001';
  END IF;

  BEGIN
    IF p_decision = 'publiee' THEN
      PERFORM public.keys_award(v_row.author_id, 'balade_publiee', 'walks', v_row.id, now(), NULL, NULL, 'live');
      PERFORM public.enqueue_seo_url('/guides/' || v_row.guide_slug);
      PERFORM public.enqueue_seo_url('/guides/' || v_row.guide_slug || '/balades/' || v_row.slug);
      INSERT INTO public.notifications (user_id, type, title, body, link)
      VALUES (v_row.author_id, 'info', 'Votre balade est en ligne',
        coalesce(v_row.name, 'Votre balade') || ' rejoint le guide de ' || v_row.city || '.',
        '/guides/' || v_row.guide_slug || '/balades/' || v_row.slug);
    ELSIF p_decision = 'a_corriger' THEN
      INSERT INTO public.notifications (user_id, type, title, body, link)
      VALUES (v_row.author_id, 'info', 'Votre balade, une précision', v_note, '/balades/partager?modifier=' || v_row.id::text);
    ELSIF p_decision = 'refusee' THEN
      INSERT INTO public.notifications (user_id, type, title, body, link)
      VALUES (v_row.author_id, 'info', 'Votre balade', v_note, '/guides/' || coalesce(v_row.guide_slug, ''));
    ELSIF p_decision = 'retiree' AND v_row.slug IS NOT NULL THEN
      PERFORM public.enqueue_seo_url('/guides/' || v_row.guide_slug);
      PERFORM public.enqueue_seo_url('/guides/' || v_row.guide_slug || '/balades/' || v_row.slug);
    END IF;
  EXCEPTION WHEN OTHERS THEN
    PERFORM public.keys_log_error('walk_review', SQLSTATE, SQLERRM, jsonb_build_object('walk_id', v_row.id));
  END;
  RETURN jsonb_build_object('id', v_row.id, 'status', v_row.status, 'slug', v_row.slug, 'guide_slug', v_row.guide_slug);
END;
$function$;

-- File de relecture de l'équipe.
CREATE OR REPLACE FUNCTION public.walk_admin_queue()
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  -- cle5b2_balades_membres
  SELECT CASE WHEN NOT public.has_role(auth.uid(), 'admin'::app_role) THEN NULL ELSE coalesce((
    SELECT jsonb_agg(jsonb_build_object(
      'id', w.id, 'kind', w.kind, 'status', w.status, 'name', w.name, 'city', w.city, 'guide_slug', w.guide_slug,
      'start_label', w.start_label, 'start_lat', w.start_lat, 'start_lng', w.start_lng, 'start_from_guide', w.start_place_id IS NOT NULL,
      'duration_min', w.duration_min, 'distance_band', w.distance_band, 'shape', w.shape, 'leash', w.leash,
      'water', w.water, 'shade', w.shade, 'body', w.body, 'photos', to_jsonb(w.photos), 'auto_flags', to_jsonb(w.auto_flags),
      'review_note', w.review_note, 'created_at', w.created_at, 'updated_at', w.updated_at,
      'from_sit', w.source_sit_id IS NOT NULL,
      'author_id', w.author_id, 'author_first_name', p.first_name,
      'home_km', CASE WHEN w.source_sit_id IS NOT NULL THEN (
        SELECT round(public.haversine_km(w.start_lat, w.start_lng, op.latitude, op.longitude)::numeric, 1)
        FROM public.sits s JOIN public.profiles op ON op.id = s.user_id
        WHERE s.id = w.source_sit_id AND op.latitude IS NOT NULL) END)
      ORDER BY w.updated_at)
    FROM public.walks w JOIN public.profiles p ON p.id = w.author_id
    WHERE w.status IN ('en_relecture', 'a_corriger')), '[]'::jsonb) END;
$function$;

-- Balades publiées autour d'un guide (15 km du centre, ou même commune).
CREATE OR REPLACE FUNCTION public.get_city_walks(p_guide_slug text, p_limit integer DEFAULT 6)
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  -- cle5b2_balades_membres
  WITH g AS (SELECT * FROM public.city_guides WHERE slug = p_guide_slug AND published LIMIT 1),
  w AS (
    SELECT w.*, CASE WHEN g.latitude IS NOT NULL THEN public.haversine_km(w.start_lat, w.start_lng, g.latitude, g.longitude) END AS km
    FROM public.walks w, g
    WHERE w.status = 'publiee' AND w.slug IS NOT NULL AND w.guide_slug IS NOT NULL
      AND (w.guide_slug = g.slug OR (g.latitude IS NOT NULL AND public.haversine_km(w.start_lat, w.start_lng, g.latitude, g.longitude) <= 15))
  )
  SELECT jsonb_build_object(
    'total', (SELECT count(*) FROM w),
    'walks', coalesce((SELECT jsonb_agg(x.j ORDER BY x.ord1, x.ord2 DESC) FROM (
      SELECT jsonb_build_object('slug', w.slug, 'guide_slug', w.guide_slug, 'name', coalesce(w.name, w.start_label), 'city', w.city,
        'start_label', w.start_label, 'start_lat', w.start_lat, 'start_lng', w.start_lng,
        'duration_min', w.duration_min, 'distance_band', w.distance_band, 'shape', w.shape, 'leash', w.leash,
        'water', w.water, 'shade', w.shade, 'from_sit', w.source_sit_id IS NOT NULL, 'photo', w.photos[1],
        'thanks', w.thanks_count) AS j,
        coalesce(w.km, 0) AS ord1, w.published_at AS ord2
      FROM w ORDER BY coalesce(w.km, 0), w.published_at DESC LIMIT greatest(1, least(coalesce(p_limit, 6), 30))) x), '[]'::jsonb));
$function$;

-- Fiche publique d'une balade.
CREATE OR REPLACE FUNCTION public.get_public_walk(p_guide_slug text, p_slug text)
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  -- cle5b2_balades_membres
  SELECT jsonb_build_object(
    'id', w.id, 'slug', w.slug, 'guide_slug', w.guide_slug, 'guide_city', g.city, 'kind', w.kind,
    'name', coalesce(w.name, w.start_label), 'city', w.city, 'start_label', w.start_label,
    'start_lat', w.start_lat, 'start_lng', w.start_lng, 'duration_min', w.duration_min,
    'distance_band', w.distance_band, 'shape', w.shape, 'leash', w.leash, 'water', w.water, 'shade', w.shade,
    'body', w.body, 'photos', to_jsonb(w.photos), 'from_sit', w.source_sit_id IS NOT NULL,
    'thanks', w.thanks_count, 'published_at', w.published_at, 'reviewed_at', w.reviewed_at,
    'author_first_name', CASE WHEN public.profile_visible_to_viewer(w.author_id, np.profile_visibility) THEN p.first_name END,
    'author_id', CASE WHEN public.profile_visible_to_viewer(w.author_id, np.profile_visibility) THEN w.author_id END,
    'thanked', EXISTS (SELECT 1 FROM public.walk_thanks t WHERE t.walk_id = w.id AND t.user_id = auth.uid()),
    'own', w.author_id = auth.uid(),
    'indexable', char_length(w.body) >= 300 AND cardinality(w.photos) >= 1)
  FROM public.walks w
  JOIN public.profiles p ON p.id = w.author_id AND p.account_status = 'active'
  LEFT JOIN public.notification_preferences np ON np.user_id = w.author_id
  LEFT JOIN public.city_guides g ON g.slug = w.guide_slug
  WHERE w.guide_slug = p_guide_slug AND w.slug = p_slug AND w.status = 'publiee'
  LIMIT 1;
$function$;

-- Mes balades partagées (pour reprendre une balade à corriger).
CREATE OR REPLACE FUNCTION public.walk_my_member_walks()
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  -- cle5b2_balades_membres
  SELECT coalesce(jsonb_agg(to_jsonb(w) - 'reviewed_by' ORDER BY w.updated_at DESC), '[]'::jsonb)
  FROM public.walks w WHERE w.author_id = auth.uid() AND w.kind = 'membre';
$function$;

-- Merci pour la balade.
CREATE OR REPLACE FUNCTION public.walk_thank(p_walk uuid)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  -- cle5b2_balades_membres
  v_user uuid := auth.uid();
  v_author uuid;
  v_count integer;
BEGIN
  IF v_user IS NULL THEN
    RAISE EXCEPTION 'WALK_NOT_SIGNED_IN' USING ERRCODE = 'P0001';
  END IF;
  SELECT w.author_id INTO v_author FROM public.walks w WHERE w.id = p_walk AND w.status = 'publiee';
  IF v_author IS NULL THEN
    RAISE EXCEPTION 'WALK_NOT_FOUND' USING ERRCODE = 'P0002';
  END IF;
  IF v_author = v_user THEN
    RAISE EXCEPTION 'WALK_OWN_WALK' USING ERRCODE = 'P0001';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = v_user AND p.account_status = 'active'
                 AND p.last_seen_at > now() - interval '90 days') THEN
    RAISE EXCEPTION 'WALK_NOT_ACTIVE' USING ERRCODE = 'P0001';
  END IF;
  IF (SELECT count(*) FROM public.walk_thanks t WHERE t.user_id = v_user AND t.created_at > now() - interval '1 day') >= 10 THEN
    RAISE EXCEPTION 'WALK_THANKS_LIMIT' USING ERRCODE = 'P0001';
  END IF;
  INSERT INTO public.walk_thanks (walk_id, user_id) VALUES (p_walk, v_user) ON CONFLICT DO NOTHING;
  IF FOUND THEN
    UPDATE public.walks w SET thanks_count = w.thanks_count + 1 WHERE w.id = p_walk;
    BEGIN
      PERFORM public.keys_award(v_author, 'merci_recu', 'walk_thanks', md5(p_walk::text || v_user::text)::uuid, now(), p_walk, NULL, 'live');
    EXCEPTION WHEN OTHERS THEN
      PERFORM public.keys_log_error('walk_thank', SQLSTATE, SQLERRM, jsonb_build_object('walk_id', p_walk));
    END;
  END IF;
  SELECT w.thanks_count INTO v_count FROM public.walks w WHERE w.id = p_walk;
  RETURN v_count;
END;
$function$;

REVOKE ALL ON FUNCTION public.walk_guide_for(text, double precision, double precision) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.walk_guide_for(text, double precision, double precision) TO service_role;
REVOKE ALL ON FUNCTION public.walk_save_member(jsonb, uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.walk_save_member(jsonb, uuid, uuid) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.walk_admin_queue() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.walk_admin_queue() TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.get_city_walks(text, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_city_walks(text, integer) TO anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.get_public_walk(text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_walk(text, text) TO anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.walk_my_member_walks() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.walk_my_member_walks() TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.walk_thank(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.walk_thank(uuid) TO authenticated, service_role;
