-- Lot AVIS3 (27/12/2026, « ils ont accepté à l'oral, c'est bon, remets » de Jérémie à 22 h 34).
-- Une garde de l'accueil porte les prénoms, la commune et le nom des animaux quand les deux personnes
-- ont donné leur accord exprès (CGU 10, article 12.2). La date et la forme de l'accord s'écrivent avec la garde.
-- Sans accord écrit dans la ligne : forme anonyme, inchangée. Rejouable. Marqueur : avis3_accord.
ALTER TABLE public.home_review_pairs
  ADD COLUMN IF NOT EXISTS named_title text, ADD COLUMN IF NOT EXISTS named_place text,
  ADD COLUMN IF NOT EXISTS named_owner_excerpt text, ADD COLUMN IF NOT EXISTS named_sitter_excerpt text,
  ADD COLUMN IF NOT EXISTS consent_on date, ADD COLUMN IF NOT EXISTS consent_note text;
ALTER TABLE public.home_review_pairs DROP CONSTRAINT IF EXISTS home_review_pairs_named_complete;
ALTER TABLE public.home_review_pairs ADD CONSTRAINT home_review_pairs_named_complete CHECK (
  num_nonnulls(named_title, named_place, named_owner_excerpt, named_sitter_excerpt) IN (0, 4)
  AND char_length(COALESCE(named_title, '')) <= 60 AND char_length(COALESCE(named_place, '')) <= 60
  AND char_length(COALESCE(named_owner_excerpt, '')) <= 220 AND char_length(COALESCE(named_sitter_excerpt, '')) <= 220);
COMMENT ON COLUMN public.home_review_pairs.consent_on IS 'avis3_accord : jour où l''accord exprès des deux personnes est noté ; vide = forme anonyme';

DROP FUNCTION IF EXISTS public.home_review_pairs_public();
CREATE FUNCTION public.home_review_pairs_public()
RETURNS TABLE(place text, days integer, season text, season_year integer,
  owner_text text, owner_label text, sitter_text text, sitter_label text,
  title text, owner_name text, sitter_name text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  -- avis2_deux_voix, avis3_accord
  WITH shown AS (
    SELECT hp.*, s.start_date, s.end_date, op.first_name AS o_name, gp.first_name AS g_name,
      regexp_replace(o.comment, '\s+', ' ', 'g') AS o_comment, regexp_replace(g.comment, '\s+', ' ', 'g') AS g_comment
    FROM public.home_review_pairs hp
    JOIN public.reviews o ON o.id = hp.owner_review_id
    JOIN public.reviews g ON g.id = hp.sitter_review_id AND g.sit_id = o.sit_id
    JOIN public.sits s ON s.id = o.sit_id AND s.user_id = o.reviewer_id
    JOIN public.profiles op ON op.id = o.reviewer_id
    JOIN public.profiles gp ON gp.id = g.reviewer_id
    WHERE g.reviewee_id = o.reviewer_id AND o.reviewee_id = g.reviewer_id
      AND o.published IS TRUE AND o.moderation_status = 'valide' AND o.moderation_hidden_at IS NULL
      AND g.published IS TRUE AND g.moderation_status = 'valide' AND g.moderation_hidden_at IS NULL
      AND op.account_status = 'active' AND gp.account_status = 'active'
      AND s.end_date > s.start_date
      AND NOT EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id IN (o.reviewer_id, g.reviewer_id) AND ur.role = 'admin'::public.app_role)
  ), choice AS (
    SELECT x.*, (x.consent_on IS NOT NULL AND x.named_title IS NOT NULL
        AND btrim(COALESCE(x.o_name, '')) <> '' AND btrim(COALESCE(x.g_name, '')) <> ''
        AND position(x.named_owner_excerpt IN x.o_comment) > 0 AND position(x.named_sitter_excerpt IN x.g_comment) > 0) AS named
    FROM shown x
  )
  SELECT CASE WHEN c.named THEN c.named_place ELSE c.place END,
    (c.end_date::date - c.start_date::date)::integer,
    CASE WHEN extract(month FROM c.start_date) IN (12, 1, 2) THEN 'hiver'
         WHEN extract(month FROM c.start_date) IN (3, 4, 5) THEN 'printemps'
         WHEN extract(month FROM c.start_date) IN (6, 7, 8) THEN 'ete' ELSE 'automne' END,
    extract(year FROM c.start_date)::integer,
    CASE WHEN c.named THEN c.named_owner_excerpt ELSE c.owner_excerpt END, c.owner_label,
    CASE WHEN c.named THEN c.named_sitter_excerpt ELSE c.sitter_excerpt END, c.sitter_label,
    CASE WHEN c.named THEN c.named_title END, CASE WHEN c.named THEN c.o_name END, CASE WHEN c.named THEN c.g_name END
  FROM choice c
  WHERE c.named OR (position(c.owner_excerpt IN c.o_comment) > 0 AND position(c.sitter_excerpt IN c.g_comment) > 0)
  ORDER BY c.position, c.created_at LIMIT 3;
$function$;
REVOKE EXECUTE ON FUNCTION public.home_review_pairs_public() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.home_review_pairs_public() TO anon, authenticated, service_role;
