-- Lot PER2 (30/12/2026, GO de Jérémie à 0 h 14 et 0 h 44) : la rubrique Sorties, ses pages de ville et d'activité.
-- Un perron vit un à deux mois. Son adresse publique, elle, reste : /sorties/lyon/randonnee.
--   public.perrons.town_slug   : la ville de rattachement, posée une fois à la création
--   public.perrons_page()      : tout ce que lit une page publique, sans prénom ni position
--   public.public_perron_pages : pages où un perron s'est ouvert à deux (plan du site)
-- Suit 0286. Drapeau perrons inchangé (éteint) : seuls les admins lisent la rubrique. Rejouable. Repère : per2_sorties.

ALTER TABLE public.perrons ADD COLUMN IF NOT EXISTS town_slug text;
CREATE INDEX IF NOT EXISTS perrons_town_idx ON public.perrons (town_slug, activity);

-- La ville de rattachement : à 30 km, la page publiée où il y a le plus de gardiens. Un perron d'Écully vit sur la page
-- de Lyon : une seule adresse par activité pour tout un coin. Une destination prend la ville du même nom, si elle a sa page.
CREATE OR REPLACE FUNCTION public.perron_town(p_scope text, p_label text, p_lat numeric, p_lng numeric) RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  -- per2_sorties
  SELECT c.slug FROM public.seo_city_pages c
  WHERE c.published AND NOT coalesce(c.noindex, false) AND c.latitude IS NOT NULL AND c.longitude IS NOT NULL
    AND CASE WHEN p_scope = 'near' THEN public.outing_distance_km(c.latitude::numeric, c.longitude::numeric, p_lat, p_lng) <= 30
             ELSE lower(c.city) = lower(btrim(p_label)) END
  ORDER BY c.sitter_count DESC NULLS LAST, c.slug LIMIT 1;
$fn$;

CREATE OR REPLACE FUNCTION public.perrons_set_town() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
-- per2_sorties
BEGIN
  NEW.town_slug := public.perron_town(NEW.scope, NEW.place_label, NEW.latitude, NEW.longitude);
  RETURN NEW;
END $fn$;
DROP TRIGGER IF EXISTS trg_perrons_set_town ON public.perrons;
CREATE TRIGGER trg_perrons_set_town BEFORE INSERT ON public.perrons FOR EACH ROW EXECUTE FUNCTION public.perrons_set_town();

-- Ce qu'un visiteur peut lire d'un perron : ouvert, en attente après une ouverture ou lancé en annonce, ou daté jusqu'à la sortie.
CREATE OR REPLACE FUNCTION public.perron_shown(p public.perrons) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  -- per2_sorties
  SELECT p.hidden_at IS NULL
    AND public.perron_closes_on(p.month) >= (now() AT TIME ZONE 'Europe/Paris')::date
    AND (p.status = 'open' OR (p.status = 'waiting' AND (p.origin = 'member' OR p.opened_at IS NOT NULL))
         OR (p.status = 'dated' AND EXISTS (SELECT 1 FROM public.outings o WHERE o.id = p.outing_id AND o.status = 'open' AND o.hidden_at IS NULL AND o.starts_at > now())));
$fn$;

-- Une page a vécu quand un perron s'y est ouvert à deux, ou y a donné une sortie.
CREATE OR REPLACE FUNCTION public.perron_lived(p public.perrons) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  -- per2_sorties
  SELECT p.hidden_at IS NULL AND (p.status = 'open' OR EXISTS (
    SELECT 1 FROM public.outings o WHERE o.id = p.outing_id AND o.status = 'open' AND o.hidden_at IS NULL));
$fn$;

-- p_town vide : la rubrique entière. p_activity : la page d'une activité dans une ville.
CREATE OR REPLACE FUNCTION public.perrons_page(p_town text DEFAULT NULL, p_activity text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
-- per2_sorties
DECLARE
  v_me uuid := auth.uid();
  v_town public.seo_city_pages%ROWTYPE;
  v_lat numeric; v_lng numeric; v_city text;
  v_out jsonb;
BEGIN
  IF NOT coalesce((SELECT enabled FROM public.feature_flags WHERE key = 'perrons'), false) AND NOT public.perrons_open_to(v_me) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'off');
  END IF;
  IF p_town IS NOT NULL THEN
    SELECT * INTO v_town FROM public.seo_city_pages WHERE slug = p_town AND published;
    IF NOT FOUND THEN RETURN jsonb_build_object('ok', false, 'reason', 'town'); END IF;
  END IF;
  IF p_activity IS NOT NULL AND (p_activity = 'autre' OR public.perron_activity_label(p_activity, NULL) IS NULL) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'activity');
  END IF;
  IF v_me IS NOT NULL THEN
    SELECT p.latitude::numeric, p.longitude::numeric, nullif(btrim(p.city), '') INTO v_lat, v_lng, v_city FROM public.profiles p WHERE p.id = v_me;
  END IF;

  v_out := jsonb_build_object('ok', true, 'today', (now() AT TIME ZONE 'Europe/Paris')::date,
    'town', CASE WHEN p_town IS NOT NULL THEN jsonb_build_object('slug', v_town.slug, 'city', v_town.city, 'department', v_town.department) END,
    -- Pour un membre : sa commune, et si la page est celle de son coin.
    'me', CASE WHEN v_me IS NOT NULL THEN jsonb_build_object('city', v_city,
      'near', p_town IS NULL OR coalesce(public.outing_distance_km(v_town.latitude::numeric, v_town.longitude::numeric, v_lat, v_lng) <= 30, false)) END,
    'lived', EXISTS (SELECT 1 FROM public.perrons p WHERE (p_town IS NULL OR p.town_slug = p_town) AND (p_activity IS NULL OR p.activity = p_activity) AND public.perron_lived(p)));

  RETURN v_out || jsonb_build_object(
    'perrons', (SELECT coalesce(jsonb_agg(to_jsonb(x) - 'rang' ORDER BY x.rang, x.month, x.starts_at NULLS LAST, x.title), '[]'::jsonb) FROM (
      SELECT p.id, p.slug, public.perron_title(p) AS title, p.category, p.activity, p.activity_note, p.month, p.scope, p.place_label, p.town_slug, p.status,
        CASE WHEN o.id IS NULL THEN public.perron_seats(p.id) ELSE o.reserved + g.n END AS people,
        greatest(0, CASE WHEN o.id IS NULL THEN p.capacity - public.perron_seats(p.id) ELSE o.capacity - o.reserved - g.n END) AS places_left,
        o.starts_at, o.slug AS outing_slug, o.place_label AS meeting,
        coalesce(public.perron_in(p.id, v_me), false) AS mine,
        EXISTS (SELECT 1 FROM public.perron_requests r WHERE r.perron_id = p.id AND r.user_id = v_me AND r.status = 'pending') AS asked,
        -- Autour du membre d'abord.
        CASE WHEN v_lat IS NOT NULL AND p.latitude IS NOT NULL AND public.outing_distance_km(p.latitude, p.longitude, v_lat, v_lng) <= 30 THEN 0 ELSE 1 END AS rang
      FROM public.perrons p
      LEFT JOIN public.outings o ON o.id = p.outing_id AND p.status = 'dated'
      LEFT JOIN LATERAL (SELECT count(*)::integer AS n FROM public.outing_attendees a WHERE a.outing_id = o.id AND a.status = 'going') g ON true
      WHERE public.perron_shown(p) AND (p_town IS NULL OR p.town_slug = p_town) AND (p_activity IS NULL OR p.activity = p_activity)
        AND (v_me IS NULL OR NOT public.perron_blocked(p.id, v_me))
      ORDER BY rang, p.month LIMIT 40) x),
    -- Les sorties proposées directement, avec leur date.
    'outings', (SELECT coalesce(jsonb_agg(to_jsonb(y) ORDER BY y.starts_at), '[]'::jsonb) FROM (
      SELECT o.id, o.slug, o.title, o.category, o.activity, o.starts_at, o.city, greatest(0, o.capacity - o.taken) AS places_left
      FROM public.public_outings o
      WHERE o.status = 'open' AND o.starts_at > now() AND (p_activity IS NULL OR o.activity = p_activity)
        AND NOT EXISTS (SELECT 1 FROM public.perrons p WHERE p.outing_id = o.id)
        AND (p_town IS NULL OR public.outing_distance_km(v_town.latitude::numeric, v_town.longitude::numeric, o.place_lat::numeric, o.place_lng::numeric) <= 30)
      ORDER BY o.starts_at LIMIT 20) y),
    'past', (SELECT coalesce(jsonb_agg(to_jsonb(z) ORDER BY z.starts_at DESC), '[]'::jsonb) FROM (
      SELECT p.activity, p.activity_note, o.starts_at, o.reserved + (SELECT count(*)::integer FROM public.outing_attendees a WHERE a.outing_id = o.id AND a.status = 'going') AS people
      FROM public.perrons p JOIN public.outings o ON o.id = p.outing_id AND o.status = 'open' AND o.hidden_at IS NULL AND o.starts_at < now()
      WHERE p.hidden_at IS NULL AND (p_town IS NULL OR p.town_slug = p_town) AND (p_activity IS NULL OR p.activity = p_activity)
      ORDER BY o.starts_at DESC LIMIT 6) z),
    -- Les pages qui ont vécu : villes depuis la rubrique, activités de la ville depuis une page de ville.
    'towns', CASE WHEN p_town IS NULL THEN (SELECT coalesce(jsonb_agg(jsonb_build_object('slug', t.slug, 'city', t.city) ORDER BY t.city), '[]'::jsonb) FROM (
      SELECT DISTINCT c.slug, c.city FROM public.perrons p JOIN public.seo_city_pages c ON c.slug = p.town_slug AND c.published WHERE public.perron_lived(p)) t) ELSE '[]'::jsonb END,
    'activities', CASE WHEN p_town IS NOT NULL THEN (SELECT coalesce(jsonb_agg(DISTINCT p.activity), '[]'::jsonb) FROM public.perrons p
      WHERE p.town_slug = p_town AND p.activity <> 'autre' AND p.activity IS DISTINCT FROM p_activity AND public.perron_lived(p)) ELSE '[]'::jsonb END,
    'guide', CASE WHEN p_town IS NOT NULL THEN (SELECT jsonb_build_object('slug', cg.slug, 'places', (SELECT coalesce(jsonb_agg(q.name), '[]'::jsonb) FROM (
        SELECT gp.name FROM public.city_guide_places gp WHERE gp.city_guide_id = cg.id AND gp.category = 'walk_trail' AND gp.verified_at IS NOT NULL
        ORDER BY gp.google_rating_count DESC NULLS LAST, gp.name LIMIT 4) q))
      FROM public.city_guides cg WHERE cg.slug = p_town AND cg.published) END);
END $fn$;

CREATE OR REPLACE FUNCTION public.perron_pages() RETURNS TABLE (town_slug text, activity text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  -- per2_sorties
  SELECT DISTINCT p.town_slug, a.activity
  FROM public.perrons p CROSS JOIN LATERAL (VALUES (NULL::text), (nullif(p.activity, 'autre'))) a(activity)
  WHERE coalesce((SELECT enabled FROM public.feature_flags WHERE key = 'perrons'), false) AND p.town_slug IS NOT NULL AND public.perron_lived(p);
$fn$;
CREATE OR REPLACE VIEW public.public_perron_pages AS SELECT * FROM public.perron_pages();
COMMENT ON VIEW public.public_perron_pages IS 'per2_sorties : pages de sorties qui ont vécu, pour le plan du site';

DO $do$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['perron_town(text,text,numeric,numeric)', 'perrons_set_town()', 'perron_shown(public.perrons)', 'perron_lived(public.perrons)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon, authenticated', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO service_role', f);
  END LOOP;
END $do$;
-- La page est publique (Jérémie, 30/12, 0 h 04) : ouverte aux visiteurs.
REVOKE ALL ON FUNCTION public.perrons_page(text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.perrons_page(text, text) TO anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.perron_pages() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.perron_pages() TO anon, authenticated, service_role;
REVOKE ALL ON public.public_perron_pages FROM PUBLIC, anon, authenticated;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.public_perron_pages FROM anon, authenticated;
GRANT SELECT ON public.public_perron_pages TO anon, authenticated, service_role;
