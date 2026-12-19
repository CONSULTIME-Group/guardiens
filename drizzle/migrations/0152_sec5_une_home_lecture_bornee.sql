-- Lot SEC5 (repère sec5_une_home_lecture_bornee)
DROP POLICY IF EXISTS "home_featured_sit lisible par tous" ON public.home_featured_sit;

CREATE POLICY "home_featured_sit annonces en ligne" ON public.home_featured_sit
  FOR SELECT
  TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.sits s
      WHERE s.id = home_featured_sit.sit_id
        AND s.status = 'published'
        AND s.moderation_hidden_at IS NULL
    )
  );

REVOKE ALL ON public.home_featured_sit FROM PUBLIC, anon, authenticated;
GRANT SELECT (sit_id, featured_at) ON public.home_featured_sit TO anon, authenticated;
GRANT ALL ON public.home_featured_sit TO service_role;

COMMENT ON TABLE public.home_featured_sit IS 'Annonces à la une (VIT2, VIT3). SEC5 : lecture bornée aux annonces en ligne, colonnes sit_id et featured_at seulement.';