-- Lot AVIS2 (27/12/2026, « Go » de Jérémie à 17 h 47) : les avis de l'accueil par garde, à deux voix.
-- Une liste tenue à la main de gardes dont les deux avis existent. Liste vide : l'accueil garde les six avis récents.
-- La fonction s'ouvre aux visiteurs sous une forme anonyme (CGU 10, article 12.2) : région, nombre de jours, saison, extraits.
-- Ni prénom, ni commune, ni nom d'animal, ni date exacte. Un extrait paraît seulement s'il se lit mot à mot dans l'avis d'origine.
-- Aucune donnée modifiée. Marqueur : avis2_deux_voix.
CREATE TABLE IF NOT EXISTS public.home_review_pairs (
  owner_review_id uuid PRIMARY KEY REFERENCES public.reviews(id) ON DELETE CASCADE,
  sitter_review_id uuid NOT NULL UNIQUE REFERENCES public.reviews(id) ON DELETE CASCADE,
  position smallint NOT NULL DEFAULT 0,
  place text NOT NULL CHECK (char_length(btrim(place)) BETWEEN 1 AND 60),
  owner_excerpt text NOT NULL CHECK (char_length(btrim(owner_excerpt)) BETWEEN 1 AND 220),
  owner_label text NOT NULL CHECK (char_length(btrim(owner_label)) BETWEEN 1 AND 60),
  sitter_excerpt text NOT NULL CHECK (char_length(btrim(sitter_excerpt)) BETWEEN 1 AND 220),
  sitter_label text NOT NULL CHECK (char_length(btrim(sitter_label)) BETWEEN 1 AND 60),
  created_at timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.home_review_pairs IS 'avis2_deux_voix : gardes montrées sur l''accueil, choisies à la main, lues par home_review_pairs_public()';
ALTER TABLE public.home_review_pairs ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.home_review_pairs FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.home_review_pairs TO service_role;

CREATE OR REPLACE FUNCTION public.home_review_pairs_public()
RETURNS TABLE(place text, days integer, season text, season_year integer,
  owner_text text, owner_label text, sitter_text text, sitter_label text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  -- avis2_deux_voix
  SELECT hp.place, (s.end_date::date - s.start_date::date)::integer,
    CASE WHEN extract(month FROM s.start_date) IN (12, 1, 2) THEN 'hiver'
         WHEN extract(month FROM s.start_date) IN (3, 4, 5) THEN 'printemps'
         WHEN extract(month FROM s.start_date) IN (6, 7, 8) THEN 'ete' ELSE 'automne' END,
    extract(year FROM s.start_date)::integer,
    hp.owner_excerpt, hp.owner_label, hp.sitter_excerpt, hp.sitter_label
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
    AND position(hp.owner_excerpt IN regexp_replace(o.comment, '\s+', ' ', 'g')) > 0
    AND position(hp.sitter_excerpt IN regexp_replace(g.comment, '\s+', ' ', 'g')) > 0
    AND NOT EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id IN (o.reviewer_id, g.reviewer_id) AND ur.role = 'admin'::public.app_role)
  ORDER BY hp.position, hp.created_at LIMIT 3;
$function$;
REVOKE EXECUTE ON FUNCTION public.home_review_pairs_public() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.home_review_pairs_public() TO anon, authenticated, service_role;
