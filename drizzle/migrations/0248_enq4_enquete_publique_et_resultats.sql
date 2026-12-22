-- Lot ENQ4 (22/12/2026, maquettes https://claude.ai/artifact/LoYk7RFCnpEcSWJKWY7gPL,
-- « ok go enchaine » de Jérémie). Repère : enq4_enquete_publique_et_resultats.
--
-- 1. public_survey_runs et public_survey_answers : réponses du formulaire public
--    de l'enquête (/enquete, sans compte), rangées à part de celles des membres,
--    avec leur source. Aucune lecture ni écriture directe : tout passe par les
--    fonctions ci-dessous.
-- 2. public_survey_start(enquête, source) : ouvre un parcours et rend son jeton.
-- 3. public_survey_answer(jeton, question, réponse, texte) : seule écriture
--    d'une réponse, questions connues seulement, refusée après la clôture.
-- 4. public_survey_complete(jeton, mot) : fin du parcours, mot facultatif.
-- 5. admin_survey_rows(enquête) : une ligne par répondant (membres et public)
--    pour la page de résultats de l'admin. Les membres portent ce qu'ils ont
--    déjà fait sur le site (annonce publiée, garde réalisée), jamais leur nom.
-- Rejouable.

CREATE TABLE IF NOT EXISTS public.public_survey_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token uuid NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  survey text NOT NULL CHECK (survey ~ '^[a-z0-9_]{1,40}$'),
  source text NOT NULL DEFAULT 'direct' CHECK (source ~ '^[a-z0-9_]{1,40}$'),
  started_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  word text CHECK (word IS NULL OR char_length(word) <= 1000)
);

COMMENT ON TABLE public.public_survey_runs IS 'enq4_enquete_publique_et_resultats : un parcours du formulaire public de l''enquête, sans compte. Écriture par public_survey_start et public_survey_complete.';

CREATE TABLE IF NOT EXISTS public.public_survey_answers (
  run_id uuid NOT NULL REFERENCES public.public_survey_runs(id) ON DELETE CASCADE,
  question text NOT NULL CHECK (question ~ '^[a-z0-9_]{1,40}$'),
  choice text NOT NULL CHECK (choice ~ '^[a-z0-9_]{1,60}$'),
  other_text text CHECK (other_text IS NULL OR char_length(other_text) <= 300),
  answered_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (run_id, question)
);

COMMENT ON TABLE public.public_survey_answers IS 'enq4_enquete_publique_et_resultats : une réponse par parcours public et par question. Écriture par public_survey_answer seulement.';

ALTER TABLE public.public_survey_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.public_survey_answers ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.public_survey_runs FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.public_survey_answers FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.public_survey_runs TO service_role;
GRANT ALL ON TABLE public.public_survey_answers TO service_role;

CREATE INDEX IF NOT EXISTS public_survey_runs_started_idx
  ON public.public_survey_runs (survey, started_at);

CREATE OR REPLACE FUNCTION public.public_survey_start(p_survey text, p_source text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_source text := lower(left(COALESCE(p_source, ''), 40));
  v_token uuid;
BEGIN
  IF NOT member_survey_is_open(p_survey) THEN
    RAISE EXCEPTION 'SURVEY_CLOSED';
  END IF;
  -- Garde-fou contre un envoi automatique : 300 parcours ouverts par heure au plus.
  IF (SELECT count(*) FROM public_survey_runs
      WHERE survey = p_survey AND started_at > now() - interval '1 hour') >= 300 THEN
    RAISE EXCEPTION 'SURVEY_BUSY';
  END IF;
  IF v_source !~ '^[a-z0-9_]{1,40}$' THEN
    v_source := 'direct';
  END IF;
  INSERT INTO public_survey_runs (survey, source) VALUES (p_survey, v_source)
  RETURNING token INTO v_token;
  RETURN jsonb_build_object('token', v_token);
END;
$$;

CREATE OR REPLACE FUNCTION public.public_survey_answer(
  p_token uuid,
  p_question text,
  p_choice text,
  p_other text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_run uuid;
  v_survey text;
  v_other text := NULLIF(btrim(left(COALESCE(p_other, ''), 300)), '');
BEGIN
  SELECT id, survey INTO v_run, v_survey FROM public_survey_runs WHERE token = p_token;
  IF v_run IS NULL THEN
    RAISE EXCEPTION 'RUN_UNKNOWN';
  END IF;
  IF NOT member_survey_is_open(v_survey) THEN
    RAISE EXCEPTION 'SURVEY_CLOSED';
  END IF;
  IF p_question NOT IN (
    'rapport', 'situation', 'motif', 'rythme_proprio', 'rythme_gardien',
    'frein_proprio', 'frein_gardien', 'rassure', 'pret_logement',
    'garder_ailleurs', 'echange', 'service_2027', 'formule'
  ) THEN
    RAISE EXCEPTION 'QUESTION_UNKNOWN';
  END IF;
  IF p_choice = 'autre' AND v_other IS NULL THEN
    RAISE EXCEPTION 'OTHER_TEXT_REQUIRED';
  END IF;
  INSERT INTO public_survey_answers (run_id, question, choice, other_text)
  VALUES (v_run, p_question, p_choice, CASE WHEN p_choice = 'autre' THEN v_other END)
  ON CONFLICT (run_id, question) DO UPDATE
    SET choice = EXCLUDED.choice,
        other_text = EXCLUDED.other_text,
        answered_at = now();
  RETURN jsonb_build_object('ok', true);
END;
$$;

CREATE OR REPLACE FUNCTION public.public_survey_complete(p_token uuid, p_word text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_run uuid;
  v_word text := NULLIF(btrim(left(COALESCE(p_word, ''), 1000)), '');
BEGIN
  SELECT id INTO v_run FROM public_survey_runs WHERE token = p_token;
  IF v_run IS NULL THEN
    RAISE EXCEPTION 'RUN_UNKNOWN';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public_survey_answers WHERE run_id = v_run) THEN
    RAISE EXCEPTION 'NO_ANSWER';
  END IF;
  UPDATE public_survey_runs
     SET completed_at = COALESCE(completed_at, now()),
         word = COALESCE(v_word, word)
   WHERE id = v_run;
  RETURN jsonb_build_object('ok', true);
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_survey_rows(p_survey text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'ADMIN_ONLY';
  END IF;
  RETURN jsonb_build_object(
    'members', COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'id', md5(r.user_id::text || p_survey),
        'role', p.role::text,
        'team', has_role(r.user_id, 'admin'),
        'started_at', r.started_at,
        'completed_at', r.completed_at,
        'word', r.word,
        'has_published', EXISTS (SELECT 1 FROM sits s WHERE s.user_id = r.user_id AND s.published_at IS NOT NULL),
        'has_sat', COALESCE(p.completed_sits_count, 0) > 0,
        'answers', COALESCE((
          SELECT jsonb_object_agg(a.question, jsonb_build_object('choice', a.choice, 'other', a.other_text))
          FROM member_survey_answers a
          WHERE a.user_id = r.user_id AND a.survey = p_survey
        ), '{}'::jsonb)
      ) ORDER BY r.started_at)
      FROM member_survey_runs r
      JOIN profiles p ON p.id = r.user_id
      WHERE r.survey = p_survey
    ), '[]'::jsonb),
    'public', COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'id', md5(r.id::text),
        'source', r.source,
        'started_at', r.started_at,
        'completed_at', r.completed_at,
        'word', r.word,
        'answers', COALESCE((
          SELECT jsonb_object_agg(a.question, jsonb_build_object('choice', a.choice, 'other', a.other_text))
          FROM public_survey_answers a WHERE a.run_id = r.id
        ), '{}'::jsonb)
      ) ORDER BY r.started_at)
      FROM public_survey_runs r
      WHERE r.survey = p_survey
    ), '[]'::jsonb),
    'invited', (
      SELECT count(*) FROM mass_email_sends s
      JOIN mass_emails m ON m.id = s.mass_email_id
      WHERE m.filters->>'template_name' = 'enquete-premiers-membres'
        AND s.status IN ('sent', 'delivered')
    )
  );
END;
$$;

REVOKE ALL ON FUNCTION public.public_survey_start(text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.public_survey_answer(uuid, text, text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.public_survey_complete(uuid, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.admin_survey_rows(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.public_survey_start(text, text) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.public_survey_answer(uuid, text, text, text) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.public_survey_complete(uuid, text) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.admin_survey_rows(text) TO authenticated, service_role;
