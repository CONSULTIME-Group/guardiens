-- Lot TDB3 (31/12/2026) : les membres autour de soi, sur le tableau de bord. Accord de Jérémie sur la maquette, 13 h 00.
-- Une fonction nouvelle, en lecture seule : aucune donnée touchée. Rejouable. Marqueur : tdb3_autour.
-- Seuls sortent des profils que tout membre connecté voit déjà (vue public_profiles), sans coordonnées.
-- Retour arrière : DROP FUNCTION public.home_members_around(boolean); l'accueil garde alors ses portes habituelles.
CREATE OR REPLACE FUNCTION public.home_members_around(p_sitters boolean DEFAULT false) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  -- tdb3_autour : le nombre de membres à 30 km, leurs goûts, et cinq visages au plus.
  WITH me AS (
    SELECT p.id, round(p.latitude::numeric, 2) AS lat, round(p.longitude::numeric, 2) AS lng, nullif(btrim(p.city), '') AS city
    FROM public.profiles p WHERE p.id = auth.uid() AND p.latitude IS NOT NULL AND p.longitude IS NOT NULL),
  near AS (
    SELECT v.id, v.first_name, v.avatar_url, v.role::text AS role, v.last_seen_at,
      public.outing_distance_km(v.latitude_approx::numeric, v.longitude_approx::numeric, me.lat, me.lng) AS km
    FROM public.public_profiles v CROSS JOIN me
    WHERE v.id <> me.id AND v.latitude_approx BETWEEN me.lat - 0.28 AND me.lat + 0.28 AND v.longitude_approx BETWEEN me.lng - 0.45 AND me.lng + 0.45
      AND public.outing_distance_km(v.latitude_approx::numeric, v.longitude_approx::numeric, me.lat, me.lng) <= 30
      AND NOT public.members_blocked(me.id, v.id)),
  likes AS (
    SELECT t.activity, count(DISTINCT n.id)::integer AS n FROM near n
    JOIN LATERAL (SELECT unnest(s.interests) AS taste FROM public.sitter_profiles s WHERE s.user_id = n.id
                  UNION SELECT unnest(o.interests) FROM public.owner_profiles o WHERE o.user_id = n.id) i ON true
    JOIN public.perron_tastes() t ON t.taste = i.taste
    GROUP BY t.activity HAVING count(DISTINCT n.id) >= 2 ORDER BY 2 DESC, 1 LIMIT 3),
  faces AS (
    SELECT n.id, n.first_name, n.avatar_url, greatest(1, round(n.km))::integer AS km FROM near n
    WHERE nullif(btrim(n.first_name), '') IS NOT NULL AND (NOT p_sitters OR n.role IN ('sitter', 'both'))
    ORDER BY (n.avatar_url IS NOT NULL) DESC, (n.last_seen_at > now() - interval '90 days') DESC NULLS LAST, n.km, n.id LIMIT 5)
  SELECT CASE WHEN EXISTS (SELECT 1 FROM me) THEN jsonb_build_object(
    'city', (SELECT city FROM me), 'members', (SELECT count(*)::integer FROM near),
    'tastes', coalesce((SELECT jsonb_agg(jsonb_build_object('activity', l.activity, 'n', l.n) ORDER BY l.n DESC, l.activity) FROM likes l), '[]'::jsonb),
    'people', coalesce((SELECT jsonb_agg(to_jsonb(f) ORDER BY (f.avatar_url IS NOT NULL) DESC, f.km, f.id) FROM faces f), '[]'::jsonb)) END;
$fn$;
REVOKE ALL ON FUNCTION public.home_members_around(boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.home_members_around(boolean) TO authenticated, service_role;
