-- Lot GR1 : pop-up « avis Google » affiché une seule fois par compte.
-- Une ligne par membre : posée à l'affichage, complétée par l'action choisie.
-- Lot GR1b : sans clé étrangère vers auth.users (interdite par la plateforme).
CREATE TABLE IF NOT EXISTS public.google_review_prompts (
  user_id uuid PRIMARY KEY,
  shown_at timestamptz NOT NULL DEFAULT now(),
  action text CHECK (action IN ('review', 'later')),
  acted_at timestamptz
);
ALTER TABLE public.google_review_prompts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.google_review_prompts FROM PUBLIC, anon;
GRANT SELECT, INSERT, UPDATE ON public.google_review_prompts TO authenticated;
GRANT ALL ON public.google_review_prompts TO service_role;
DROP POLICY IF EXISTS google_review_prompts_select_own ON public.google_review_prompts;
CREATE POLICY google_review_prompts_select_own ON public.google_review_prompts
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS google_review_prompts_insert_own ON public.google_review_prompts;
CREATE POLICY google_review_prompts_insert_own ON public.google_review_prompts
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS google_review_prompts_update_own ON public.google_review_prompts;
CREATE POLICY google_review_prompts_update_own ON public.google_review_prompts
  FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
