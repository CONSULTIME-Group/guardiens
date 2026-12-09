-- Lot CLE5b1 (9 décembre 2026) : balades, base et balade préférée du chien.
-- Repère : cle5b1_balades.
--
-- Maquette CLE4 et CLE5 revue le 09/12 (https://claude.ai/artifact/B5pdvc722AVhJZWzU9j5Wp),
-- décisions de Jérémie : aucun tracé, un point de départ seulement ; la
-- balade préférée du chien, côté propriétaire, présente dans ses annonces ;
-- +10 points une fois par logement, +10 « balade publiée » après relecture.
--
-- 1. walks : une table pour les deux sortes de balades. « chien » : écrite par
--    le propriétaire, attachée au logement (une par logement), reprise à
--    chaque annonce, partage dans le guide facultatif. « membre » : partagée
--    par un membre après une garde ou depuis le guide (écrans du lot CLE5b2).
-- 2. Écritures par fonctions seulement. Départ public obligatoire, à 300 m au
--    moins du domicile du propriétaire ; numéros, adresses mail et liens
--    retirés du texte.
-- 3. get_property_walk : un visiteur lit durée, distance, forme, eau, ombre ;
--    un membre connecté lit aussi le départ, la laisse et le texte (ils
--    situent la maison, comme les dates exactes depuis RGPD1).
-- 4. walk_review (équipe) : publication dans le guide, « balade publiée »
--    payée à l'auteur.

INSERT INTO public.keys_actions (code, famille, libelle, points, cap_count, cap_period, is_fact, confirme_par)
VALUES ('balade_du_chien', 'balades', 'Balade préférée du chien renseignée', 10, NULL, NULL, false, 'système')
ON CONFLICT (code) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.walks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('chien', 'membre')),
  property_id uuid REFERENCES public.properties(id) ON DELETE CASCADE,
  source_sit_id uuid REFERENCES public.sits(id) ON DELETE SET NULL,
  name text CHECK (name IS NULL OR char_length(btrim(name)) BETWEEN 3 AND 80),
  city text NOT NULL CHECK (char_length(btrim(city)) BETWEEN 1 AND 80),
  departement_code text,
  start_place_id uuid,
  start_label text NOT NULL CHECK (char_length(btrim(start_label)) BETWEEN 2 AND 80),
  start_lat double precision NOT NULL CHECK (start_lat BETWEEN -90 AND 90),
  start_lng double precision NOT NULL CHECK (start_lng BETWEEN -180 AND 180),
  duration_min integer NOT NULL CHECK (duration_min IN (30, 45, 60, 90, 120)),
  distance_band text CHECK (distance_band IS NULL OR distance_band IN ('1_2', '2_4', '4_7', '7_plus')),
  shape text CHECK (shape IS NULL OR shape IN ('boucle', 'aller_retour')),
  leash text NOT NULL DEFAULT 'inconnu' CHECK (leash IN ('laisse', 'liberte', 'inconnu')),
  water boolean NOT NULL DEFAULT false,
  shade boolean NOT NULL DEFAULT false,
  body text NOT NULL CHECK (char_length(btrim(body)) BETWEEN 20 AND 600),
  photos text[] NOT NULL DEFAULT ARRAY[]::text[] CHECK (cardinality(photos) <= 3),
  share_in_guide boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'prive' CHECK (status IN ('prive', 'en_relecture', 'publiee', 'refusee', 'retiree')),
  slug text UNIQUE,
  review_note text,
  reviewed_by uuid,
  reviewed_at timestamptz,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (kind <> 'chien' OR property_id IS NOT NULL)
);

COMMENT ON TABLE public.walks IS 'cle5b1_balades : balades (préférée du chien, partagée par un membre), départ public seulement, aucun tracé.';

CREATE UNIQUE INDEX IF NOT EXISTS walks_une_par_logement ON public.walks (property_id) WHERE kind = 'chien';
CREATE INDEX IF NOT EXISTS walks_auteur ON public.walks (author_id);
CREATE INDEX IF NOT EXISTS walks_relecture ON public.walks (status) WHERE status = 'en_relecture';

GRANT ALL ON public.walks TO service_role;
REVOKE ALL ON public.walks FROM anon, authenticated;
GRANT SELECT ON public.walks TO authenticated;
ALTER TABLE public.walks ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS walks_auteur_ou_equipe ON public.walks;
CREATE POLICY walks_auteur_ou_equipe ON public.walks FOR SELECT TO authenticated
  USING (author_id = auth.uid() OR public.has_role(auth.uid(), 'admin'::app_role));

-- Texte d'une balade : numéros de téléphone, adresses mail et liens retirés.
CREATE OR REPLACE FUNCTION public.walk_clean_text(p_text text)
RETURNS text
LANGUAGE sql
IMMUTABLE
SET search_path TO 'public'
AS $function$
  -- cle5b1_balades
  SELECT btrim(regexp_replace(regexp_replace(regexp_replace(regexp_replace(coalesce(p_text, ''),
    '(https?://|www\.)[^[:space:]]+', '', 'gi'),
    '[[:alnum:]._%+-]+@[[:alnum:].-]+\.[[:alpha:]]{2,}', '', 'g'),
    '(\+33[[:space:].-]?|0)[1-9]([[:space:].-]?[0-9]{2}){4}', '', 'g'),
    '[[:space:]]+', ' ', 'g'));
$function$;

-- Départs proposés : parcs, sentiers et espaces canins du guide de la commune.
CREATE OR REPLACE FUNCTION public.walk_start_places(p_city text)
RETURNS TABLE(id uuid, name text, category text, latitude double precision, longitude double precision, detail text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  -- cle5b1_balades
  SELECT p.id, p.name, p.category, p.latitude::double precision, p.longitude::double precision,
         CASE WHEN p.address ~ '^[0-9]' AND p.address ILIKE '%du centre%' THEN p.address END
  FROM public.city_guide_places p
  JOIN public.city_guides g ON g.id = p.city_guide_id
  WHERE public.keys_commune_key(g.city) = public.keys_commune_key(p_city)
    AND p.category IN ('walk_trail', 'general_park', 'dog_park')
    AND p.latitude IS NOT NULL AND p.longitude IS NOT NULL
    AND char_length(btrim(p.name)) >= 3
  ORDER BY CASE p.category WHEN 'walk_trail' THEN 1 WHEN 'general_park' THEN 2 ELSE 3 END, p.name
  LIMIT 30;
$function$;

-- Balade préférée du chien : enregistrée par le propriétaire du logement.
CREATE OR REPLACE FUNCTION public.walk_save_dog(p_property uuid, p_walk jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  -- cle5b1_balades
  v_user uuid := auth.uid();
  v_lat double precision := (p_walk->>'start_lat')::double precision;
  v_lng double precision := (p_walk->>'start_lng')::double precision;
  v_home_lat double precision;
  v_home_lng double precision;
  v_body text := public.walk_clean_text(p_walk->>'body');
  v_share boolean := coalesce((p_walk->>'share_in_guide')::boolean, false);
  v_row public.walks%ROWTYPE;
  v_place uuid;
BEGIN
  IF v_user IS NULL THEN
    RAISE EXCEPTION 'WALK_NOT_SIGNED_IN' USING ERRCODE = 'P0001';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.properties pr WHERE pr.id = p_property AND pr.user_id = v_user) THEN
    RAISE EXCEPTION 'WALK_NOT_OWNER' USING ERRCODE = '42501';
  END IF;
  IF v_lat IS NULL OR v_lng IS NULL THEN
    RAISE EXCEPTION 'WALK_START_REQUIRED' USING ERRCODE = 'P0001';
  END IF;
  SELECT p.latitude, p.longitude INTO v_home_lat, v_home_lng FROM public.profiles p WHERE p.id = v_user;
  IF v_home_lat IS NOT NULL AND v_home_lng IS NOT NULL
     AND public.haversine_km(v_lat, v_lng, v_home_lat, v_home_lng) < 0.3 THEN
    RAISE EXCEPTION 'WALK_START_TOO_CLOSE' USING ERRCODE = 'P0001';
  END IF;
  IF char_length(v_body) < 20 THEN
    RAISE EXCEPTION 'WALK_BODY_TOO_SHORT' USING ERRCODE = 'P0001';
  END IF;
  v_place := CASE WHEN p_walk->>'start_place_id' ~* '^[0-9a-f-]{36}$' THEN (p_walk->>'start_place_id')::uuid END;

  INSERT INTO public.walks AS w (author_id, kind, property_id, city, departement_code, start_place_id, start_label,
    start_lat, start_lng, duration_min, distance_band, shape, leash, water, shade, body, share_in_guide, status)
  VALUES (v_user, 'chien', p_property, btrim(p_walk->>'city'), nullif(btrim(coalesce(p_walk->>'departement_code', '')), ''),
    v_place, btrim(p_walk->>'start_label'), v_lat, v_lng, (p_walk->>'duration_min')::integer,
    nullif(p_walk->>'distance_band', ''), nullif(p_walk->>'shape', ''), coalesce(nullif(p_walk->>'leash', ''), 'inconnu'),
    coalesce((p_walk->>'water')::boolean, false), coalesce((p_walk->>'shade')::boolean, false), v_body, v_share,
    CASE WHEN v_share THEN 'en_relecture' ELSE 'prive' END)
  ON CONFLICT (property_id) WHERE kind = 'chien' DO UPDATE SET
    city = EXCLUDED.city, departement_code = EXCLUDED.departement_code, start_place_id = EXCLUDED.start_place_id,
    start_label = EXCLUDED.start_label, start_lat = EXCLUDED.start_lat, start_lng = EXCLUDED.start_lng,
    duration_min = EXCLUDED.duration_min, distance_band = EXCLUDED.distance_band, shape = EXCLUDED.shape,
    leash = EXCLUDED.leash, water = EXCLUDED.water, shade = EXCLUDED.shade, body = EXCLUDED.body,
    share_in_guide = EXCLUDED.share_in_guide,
    status = CASE WHEN EXCLUDED.share_in_guide THEN 'en_relecture' ELSE 'prive' END,
    published_at = CASE WHEN EXCLUDED.share_in_guide THEN w.published_at END,
    updated_at = now()
  WHERE w.author_id = v_user
  RETURNING * INTO v_row;

  IF v_row.id IS NULL THEN
    RAISE EXCEPTION 'WALK_NOT_OWNER' USING ERRCODE = '42501';
  END IF;

  BEGIN
    PERFORM public.keys_award(v_user, 'balade_du_chien', 'properties', p_property, now(), NULL, NULL, 'live');
  EXCEPTION WHEN OTHERS THEN
    PERFORM public.keys_log_error('walk_save_dog', SQLSTATE, SQLERRM, jsonb_build_object('property_id', p_property));
  END;

  RETURN to_jsonb(v_row) - 'reviewed_by';
END;
$function$;

-- Balade du chien d'un logement, selon le lecteur.
CREATE OR REPLACE FUNCTION public.get_property_walk(p_property uuid)
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  -- cle5b1_balades
  SELECT CASE
    WHEN auth.uid() = w.author_id THEN to_jsonb(w) - 'reviewed_by' || jsonb_build_object('viewer', 'owner')
    WHEN auth.uid() IS NOT NULL THEN jsonb_build_object(
      'viewer', 'member', 'city', w.city, 'start_label', w.start_label, 'start_lat', w.start_lat, 'start_lng', w.start_lng,
      'duration_min', w.duration_min, 'distance_band', w.distance_band, 'shape', w.shape, 'leash', w.leash,
      'water', w.water, 'shade', w.shade, 'body', w.body)
    ELSE jsonb_build_object(
      'viewer', 'visitor', 'city', w.city, 'duration_min', w.duration_min, 'distance_band', w.distance_band,
      'shape', w.shape, 'water', w.water, 'shade', w.shade)
  END
  FROM public.walks w
  WHERE w.property_id = p_property AND w.kind = 'chien'
    AND (auth.uid() = w.author_id OR EXISTS (
      SELECT 1 FROM public.sits s
      WHERE s.property_id = p_property
        AND s.status::text IN ('published', 'confirmed', 'in_progress', 'completed', 'archived')))
  LIMIT 1;
$function$;

-- Relecture par l'équipe : publication dans le guide, ou refus avec un mot.
CREATE OR REPLACE FUNCTION public.walk_review(p_walk uuid, p_decision text, p_note text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  -- cle5b1_balades
  v_row public.walks%ROWTYPE;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin'::app_role) THEN
    RAISE EXCEPTION 'Réservé à l''équipe' USING ERRCODE = '42501';
  END IF;
  IF p_decision NOT IN ('publiee', 'refusee', 'retiree') THEN
    RAISE EXCEPTION 'WALK_BAD_DECISION' USING ERRCODE = '22023';
  END IF;
  UPDATE public.walks w SET
    status = p_decision,
    review_note = nullif(btrim(coalesce(p_note, '')), ''),
    reviewed_by = auth.uid(),
    reviewed_at = now(),
    published_at = CASE WHEN p_decision = 'publiee' THEN coalesce(w.published_at, now()) END,
    slug = CASE WHEN p_decision = 'publiee' THEN coalesce(w.slug,
      regexp_replace(coalesce(public.keys_commune_key(coalesce(w.name, w.start_label)), 'balade'), ' ', '-', 'g')
      || '-' || left(replace(w.id::text, '-', ''), 6)) ELSE w.slug END,
    updated_at = now()
  WHERE w.id = p_walk AND (w.share_in_guide OR w.kind = 'membre')
  RETURNING * INTO v_row;
  IF v_row.id IS NULL THEN
    RAISE EXCEPTION 'WALK_NOT_FOUND' USING ERRCODE = 'P0002';
  END IF;
  IF p_decision = 'publiee' THEN
    BEGIN
      PERFORM public.keys_award(v_row.author_id, 'balade_publiee', 'walks', v_row.id, now(), NULL, NULL, 'live');
    EXCEPTION WHEN OTHERS THEN
      PERFORM public.keys_log_error('walk_review', SQLSTATE, SQLERRM, jsonb_build_object('walk_id', v_row.id));
    END;
  END IF;
  RETURN jsonb_build_object('id', v_row.id, 'status', v_row.status, 'slug', v_row.slug);
END;
$function$;

REVOKE ALL ON FUNCTION public.walk_clean_text(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.walk_clean_text(text) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.walk_start_places(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.walk_start_places(text) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.walk_save_dog(uuid, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.walk_save_dog(uuid, jsonb) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.get_property_walk(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_property_walk(uuid) TO anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.walk_review(uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.walk_review(uuid, text, text) TO authenticated, service_role;
