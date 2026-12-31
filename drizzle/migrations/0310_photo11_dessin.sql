-- Lot PHOTO11 (31/12/2026) : un dessin tient la place d'une couverture, la vraie photo le remplace dès qu'elle convient.
-- Rejouable. Aucune donnée modifiée à l'application. Marqueur : photo11_dessin.
-- Retour arrière : DROP TRIGGER trg_cover_replaces_drawing ON public.owner_gallery.
CREATE OR REPLACE FUNCTION public.cover_replaces_drawing()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  -- photo11_dessin : seul le dessin se remplace, jamais une photo choisie par le membre.
  UPDATE public.sits s SET cover_photo_url = NEW.photo_url
  WHERE s.user_id = NEW.user_id
    AND s.cover_photo_url LIKE '%/couverture/dessin-%'
    AND s.status::text IN ('draft', 'published', 'confirmed')
    AND NOT EXISTS (
      SELECT 1 FROM public.owner_gallery_insights i
      WHERE i.photo_url = NEW.photo_url AND i.score < 50
    );
  RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION public.cover_replaces_drawing() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_cover_replaces_drawing ON public.owner_gallery;
CREATE TRIGGER trg_cover_replaces_drawing AFTER UPDATE OF seen_at ON public.owner_gallery
FOR EACH ROW WHEN (NEW.seen_at IS NOT NULL AND NEW.shows IS NOT NULL AND NEW.shows NOT IN ('personne', 'autre', 'alentours', 'animal'))
EXECUTE FUNCTION public.cover_replaces_drawing();

-- La vitrine de l'accueil ne note pas un dessin : une annonce avec sa vraie photo passe devant.
CREATE OR REPLACE FUNCTION public.home_covers_to_score(p_limit integer DEFAULT 6)
 RETURNS TABLE(user_id uuid, photo_url text)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  -- vit5_notes_couvertures, photo11_dessin
  SELECT DISTINCT ON (s.cover_photo_url) s.user_id, s.cover_photo_url
  FROM public.sits s
  LEFT JOIN public.owner_gallery_insights g ON g.photo_url = s.cover_photo_url
  WHERE s.status = 'published'
    AND s.accepting_applications
    AND (s.end_date IS NULL OR s.end_date >= (now() AT TIME ZONE 'Europe/Paris')::date)
    AND s.cover_photo_url IS NOT NULL
    AND s.cover_photo_url LIKE 'https://%'
    AND s.cover_photo_url NOT LIKE '%/couverture/dessin-%'
    AND (g.photo_url IS NULL OR (g.score IS NULL AND g.analyzed_at < now() - interval '7 days'))
  ORDER BY s.cover_photo_url, s.created_at DESC
  LIMIT greatest(1, least(coalesce(p_limit, 6), 6))
$function$;
