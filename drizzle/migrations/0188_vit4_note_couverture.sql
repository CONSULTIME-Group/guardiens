-- Lot VIT4 (29 novembre 2026) : la vitrine « En ce moment » de la home classe
-- par défaut les annonces sur la qualité de leur photo de couverture.
-- Décision de Jérémie du 29/11 : les épingles d'abord (VIT3), puis un
-- comportement par défaut qui met en avant les plus belles maisons.
-- Champ calculé lu par PostgREST dans la même requête que les gardes
-- (select … home_cover_score), donc aucune lecture de plus sur la home.
-- La note vient de owner_gallery_insights (analyse IA des photos, lot PHOTO1),
-- fermée aux visiteurs : la fonction n'en rend qu'un entier, pour une garde
-- publiée seulement. +10 quand la photo montre la maison, le jardin ou
-- l'intérieur. Repère : vit4_note_couverture.
CREATE OR REPLACE FUNCTION public.home_cover_score(s public.sits)
RETURNS integer
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  -- vit4_note_couverture
  SELECT CASE WHEN s.status = 'published' AND s.cover_photo_url IS NOT NULL THEN (
    SELECT LEAST(100, g.score + CASE WHEN g.shows_home OR g.subject IN ('exterieur', 'jardin', 'interieur') THEN 10 ELSE 0 END)
    FROM public.owner_gallery_insights g
    WHERE g.photo_url = s.cover_photo_url
    LIMIT 1
  ) END
$function$;

COMMENT ON FUNCTION public.home_cover_score(public.sits) IS
  'Lot VIT4 : note de la photo de couverture d''une garde publiée (0 à 100, +10 si elle montre la maison), lue par la vitrine de la home.';
REVOKE ALL ON FUNCTION public.home_cover_score(public.sits) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.home_cover_score(public.sits) TO anon, authenticated, service_role;
