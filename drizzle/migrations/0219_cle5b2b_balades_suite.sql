-- Lot CLE5b2b (09/12/2026, suite de CLE5b2a, « ok enchaîne » de Jérémie).
-- 1. Vue public_walk_sitemap : fiches de balade indexables (300 signes et une
--    photo, règle de get_public_walk), lue par le sitemap avec la clé publique.
-- 2. Carte « Le carnet de balades » active : balades publiées dans 3 communes.
-- 3. Quête « Partagez votre balade » : membre avec un chien ou gardien, guide
--    à 25 km, aucune balade en attente ; faite dès l'envoi d'une balade dans
--    la semaine.
-- Les fonctions de 0210 et 0215 gardent leur texte sous le suffixe _base ;
-- les nouvelles les appellent puis ajoutent la carte ou la quête.

CREATE OR REPLACE VIEW public.public_walk_sitemap AS
SELECT w.guide_slug, w.slug, w.reviewed_at, w.updated_at
FROM public.walks w
JOIN public.profiles p ON p.id = w.author_id AND p.account_status = 'active'
JOIN public.city_guides g ON g.slug = w.guide_slug AND g.published
WHERE w.status = 'publiee' AND w.slug IS NOT NULL
  AND char_length(w.body) >= 300 AND cardinality(w.photos) >= 1;
COMMENT ON VIEW public.public_walk_sitemap IS 'cle5b2b_balades_suite : fiches de balade indexables pour le sitemap';
REVOKE ALL ON public.public_walk_sitemap FROM PUBLIC;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.public_walk_sitemap FROM anon, authenticated;
GRANT SELECT ON public.public_walk_sitemap TO anon, authenticated;
GRANT ALL ON public.public_walk_sitemap TO service_role;

ALTER FUNCTION public.keys_card_conditions(uuid) RENAME TO keys_card_conditions_base;
CREATE OR REPLACE FUNCTION public.keys_card_conditions(p_user uuid)
RETURNS TABLE(code text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  -- cle5b2b_balades_suite
  SELECT b.code FROM public.keys_card_conditions_base(p_user) b
  UNION ALL
  SELECT 'carnet_de_balades'
  WHERE (SELECT count(DISTINCT public.keys_commune_key(w.city)) FROM public.walks w
         WHERE w.author_id = p_user AND w.status = 'publiee' AND public.keys_commune_key(w.city) IS NOT NULL) >= 3;
$function$;
REVOKE ALL ON FUNCTION public.keys_card_conditions_base(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.keys_card_conditions(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.keys_card_conditions(uuid) TO service_role;
UPDATE public.keys_cards SET active = true WHERE code = 'carnet_de_balades';

INSERT INTO public.keys_quests (code, famille, role, title, why, points, cta_label, cta_href, completion_kind, completion_actions, priority, season_start, season_end)
VALUES ('partager_balade', 'balades', 'all', 'Partagez votre balade',
        'Le parcours que vous aimez faire avec un chien rejoint le guide de votre ville, après relecture.',
        10, 'Partager une balade', '/balades/partager?ville={guide_slug}', 'profile', '{}', 66, NULL, NULL)
ON CONFLICT (code) DO NOTHING;

ALTER FUNCTION public.keys_quest_candidates(uuid, date) RENAME TO keys_quest_candidates_base;
CREATE OR REPLACE FUNCTION public.keys_quest_candidates(p_user uuid, p_week date)
RETURNS TABLE (code text, priority integer, context jsonb)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  -- cle5b2b_balades_suite
  SELECT b.code, b.priority, b.context FROM public.keys_quest_candidates_base(p_user, p_week) b
  UNION ALL
  SELECT q.code, q.priority, jsonb_build_object('guide_slug', g.slug, 'city', g.city)
  FROM public.profiles p
  JOIN public.keys_quests q ON q.code = 'partager_balade' AND q.active
  JOIN public.city_guides g ON g.slug = public.walk_guide_for(p.city, p.latitude, p.longitude) AND g.published
  WHERE p.id = p_user AND p.latitude IS NOT NULL
    AND (p.role::text IN ('sitter', 'both') OR EXISTS (
      SELECT 1 FROM public.pets pe JOIN public.properties pr ON pr.id = pe.property_id
      WHERE pr.user_id = p.id AND lower(coalesce(pe.species::text, '')) IN ('dog', 'chien')))
    AND NOT EXISTS (SELECT 1 FROM public.walks w WHERE w.author_id = p.id AND w.status IN ('en_relecture', 'a_corriger'))
  ORDER BY 2;
$function$;
REVOKE ALL ON FUNCTION public.keys_quest_candidates_base(uuid, date) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.keys_quest_candidates(uuid, date) FROM PUBLIC, anon, authenticated;

ALTER FUNCTION public.keys_quest_profile_done(uuid, text, date) RENAME TO keys_quest_profile_done_base;
CREATE OR REPLACE FUNCTION public.keys_quest_profile_done(p_user uuid, p_code text, p_week date)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  -- cle5b2b_balades_suite
  SELECT CASE WHEN p_code = 'partager_balade' THEN EXISTS (
    SELECT 1 FROM public.walks w
    WHERE w.author_id = p_user AND w.kind = 'membre' AND w.status IN ('en_relecture', 'a_corriger', 'publiee')
      AND w.created_at >= (p_week::timestamp AT TIME ZONE 'Europe/Paris')
      AND w.created_at < ((p_week + 7)::timestamp AT TIME ZONE 'Europe/Paris'))
  ELSE public.keys_quest_profile_done_base(p_user, p_code, p_week) END;
$function$;
REVOKE ALL ON FUNCTION public.keys_quest_profile_done_base(uuid, text, date) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.keys_quest_profile_done(uuid, text, date) FROM PUBLIC, anon, authenticated;
