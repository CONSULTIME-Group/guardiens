-- Lot ENQ1 (22/12/2026, cadrage claude/lots/enquete-premiers-membres-22-decembre-2026.md,
-- maquettes https://claude.ai/artifact/PJgvgMSozGRZ6yFbmtE6A9, « go, on va mettre en
-- prod » de Jérémie). Repère : enq1_enquete_premiers_membres.
--
-- « La grande enquête des premiers membres » : sept questions posées aux membres
-- connectés, jusqu'au 10 janvier 2027 inclus (heure de Paris).
--
-- 1. member_survey_answers : une réponse par membre, par enquête et par question
--    (code de la réponse, texte libre de « Autre réponse », rôle du compte au
--    moment de la réponse). Lecture par le membre et par les admins, aucune
--    écriture directe.
-- 2. member_survey_runs : début, fin et mot libre de fin de parcours.
-- 3. member_survey_context(enquête) : rang d'inscription du membre, nombre de
--    membres, ses réponses, état du parcours, enquête ouverte ou close.
-- 4. member_survey_answer(enquête, question, réponse, texte) : seule écriture
--    d'une réponse, refusée après la clôture.
-- 5. member_survey_complete(enquête, mot) : fin du parcours, mot facultatif.
-- 6. admin_member_survey_results(enquête) : totaux par question, réponse et rôle.
-- Rejouable.

CREATE TABLE IF NOT EXISTS public.member_survey_answers (
  user_id uuid NOT NULL,
  survey text NOT NULL CHECK (survey ~ '^[a-z0-9_]{1,40}$'),
  question text NOT NULL CHECK (question ~ '^[a-z0-9_]{1,40}$'),
  choice text NOT NULL CHECK (choice ~ '^[a-z0-9_]{1,60}$'),
  other_text text CHECK (other_text IS NULL OR char_length(other_text) <= 300),
  role text NOT NULL CHECK (role IN ('owner', 'sitter', 'both')),
  answered_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, survey, question)
);

COMMENT ON TABLE public.member_survey_answers IS 'enq1_enquete_premiers_membres : une réponse par membre, enquête et question. Écriture par member_survey_answer seulement.';

CREATE TABLE IF NOT EXISTS public.member_survey_runs (
  user_id uuid NOT NULL,
  survey text NOT NULL CHECK (survey ~ '^[a-z0-9_]{1,40}$'),
  started_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  word text CHECK (word IS NULL OR char_length(word) <= 1000),
  PRIMARY KEY (user_id, survey)
);

COMMENT ON TABLE public.member_survey_runs IS 'enq1_enquete_premiers_membres : début, fin et mot libre du parcours d''un membre. Écriture par member_survey_answer et member_survey_complete.';

ALTER TABLE public.member_survey_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.member_survey_runs ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.member_survey_answers FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.member_survey_runs FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.member_survey_answers TO authenticated;
GRANT SELECT ON TABLE public.member_survey_runs TO authenticated;
GRANT ALL ON TABLE public.member_survey_answers TO service_role;
GRANT ALL ON TABLE public.member_survey_runs TO service_role;

DROP POLICY IF EXISTS member_survey_answers_lecture ON public.member_survey_answers;
CREATE POLICY member_survey_answers_lecture ON public.member_survey_answers
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS member_survey_runs_lecture ON public.member_survey_runs;
CREATE POLICY member_survey_runs_lecture ON public.member_survey_runs
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

CREATE INDEX IF NOT EXISTS member_survey_answers_question_idx
  ON public.member_survey_answers (survey, question, choice);

-- Clôture : le 10 janvier 2027 inclus, heure de Paris.
CREATE OR REPLACE FUNCTION public.member_survey_is_open(p_survey text)
RETURNS boolean
LANGUAGE sql
STABLE
SET search_path = public
AS $$
  SELECT p_survey = 'premiers_membres_2026'
     AND now() < timestamptz '2027-01-11 00:00:00 Europe/Paris';
$$;

CREATE OR REPLACE FUNCTION public.member_survey_context(p_survey text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user uuid := auth.uid();
  v_created timestamptz;
  v_role text;
BEGIN
  IF v_user IS NULL THEN
    RAISE EXCEPTION 'AUTH_REQUIRED';
  END IF;
  SELECT created_at, role::text INTO v_created, v_role FROM profiles WHERE id = v_user;
  IF v_created IS NULL THEN
    RETURN jsonb_build_object('open', false);
  END IF;
  RETURN jsonb_build_object(
    'open', member_survey_is_open(p_survey),
    'role', v_role,
    'rank', (SELECT count(*) FROM profiles WHERE created_at <= v_created),
    'total', (SELECT count(*) FROM profiles),
    'answers', COALESCE((
      SELECT jsonb_object_agg(a.question, jsonb_build_object('choice', a.choice, 'other', a.other_text))
      FROM member_survey_answers a
      WHERE a.user_id = v_user AND a.survey = p_survey
    ), '{}'::jsonb),
    'completed_at', (SELECT r.completed_at FROM member_survey_runs r WHERE r.user_id = v_user AND r.survey = p_survey)
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.member_survey_answer(
  p_survey text,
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
  v_user uuid := auth.uid();
  v_role text;
  v_other text := NULLIF(btrim(left(COALESCE(p_other, ''), 300)), '');
BEGIN
  IF v_user IS NULL THEN
    RAISE EXCEPTION 'AUTH_REQUIRED';
  END IF;
  IF NOT member_survey_is_open(p_survey) THEN
    RAISE EXCEPTION 'SURVEY_CLOSED';
  END IF;
  SELECT role::text INTO v_role FROM profiles WHERE id = v_user;
  IF v_role IS NULL OR v_role NOT IN ('owner', 'sitter', 'both') THEN
    RAISE EXCEPTION 'PROFILE_REQUIRED';
  END IF;
  IF p_choice = 'autre' AND v_other IS NULL THEN
    RAISE EXCEPTION 'OTHER_TEXT_REQUIRED';
  END IF;
  INSERT INTO member_survey_runs (user_id, survey) VALUES (v_user, p_survey)
  ON CONFLICT (user_id, survey) DO NOTHING;
  INSERT INTO member_survey_answers (user_id, survey, question, choice, other_text, role)
  VALUES (v_user, p_survey, p_question, p_choice, CASE WHEN p_choice = 'autre' THEN v_other END, v_role)
  ON CONFLICT (user_id, survey, question) DO UPDATE
    SET choice = EXCLUDED.choice,
        other_text = EXCLUDED.other_text,
        role = EXCLUDED.role,
        answered_at = now();
  RETURN jsonb_build_object('ok', true);
END;
$$;

CREATE OR REPLACE FUNCTION public.member_survey_complete(p_survey text, p_word text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user uuid := auth.uid();
  v_word text := NULLIF(btrim(left(COALESCE(p_word, ''), 1000)), '');
BEGIN
  IF v_user IS NULL THEN
    RAISE EXCEPTION 'AUTH_REQUIRED';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM member_survey_answers WHERE user_id = v_user AND survey = p_survey) THEN
    RAISE EXCEPTION 'NO_ANSWER';
  END IF;
  INSERT INTO member_survey_runs (user_id, survey, completed_at, word)
  VALUES (v_user, p_survey, now(), v_word)
  ON CONFLICT (user_id, survey) DO UPDATE
    SET completed_at = COALESCE(member_survey_runs.completed_at, now()),
        word = COALESCE(EXCLUDED.word, member_survey_runs.word);
  RETURN jsonb_build_object('ok', true);
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_member_survey_results(p_survey text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'ADMIN_REQUIRED';
  END IF;
  RETURN jsonb_build_object(
    'started', (SELECT count(*) FROM member_survey_runs WHERE survey = p_survey),
    'completed', (SELECT count(*) FROM member_survey_runs WHERE survey = p_survey AND completed_at IS NOT NULL),
    'totals', COALESCE((
      SELECT jsonb_agg(jsonb_build_object('question', t.question, 'role', t.role, 'choice', t.choice, 'n', t.n)
                       ORDER BY t.question, t.role, t.n DESC)
      FROM (
        SELECT question, role, choice, count(*) AS n
        FROM member_survey_answers WHERE survey = p_survey
        GROUP BY question, role, choice
      ) t
    ), '[]'::jsonb),
    'others', COALESCE((
      SELECT jsonb_agg(jsonb_build_object('question', question, 'role', role, 'text', other_text) ORDER BY answered_at)
      FROM member_survey_answers WHERE survey = p_survey AND other_text IS NOT NULL
    ), '[]'::jsonb),
    'words', COALESCE((
      SELECT jsonb_agg(word ORDER BY completed_at)
      FROM member_survey_runs WHERE survey = p_survey AND word IS NOT NULL
    ), '[]'::jsonb)
  );
END;
$$;

REVOKE ALL ON FUNCTION public.member_survey_is_open(text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.member_survey_context(text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.member_survey_answer(text, text, text, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.member_survey_complete(text, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.admin_member_survey_results(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.member_survey_is_open(text) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.member_survey_context(text) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.member_survey_answer(text, text, text, text) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.member_survey_complete(text, text) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.admin_member_survey_results(text) TO authenticated, service_role;
