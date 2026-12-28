-- Lot ALM1, 23/12/2026 : l'équipe enseigne à Alma la réponse juste, avec son bouton.
-- Idempotente, additive. Contrat de production : alm1_tableau, alm1_correction.

CREATE TABLE IF NOT EXISTS public.alma_corrections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question text NOT NULL CHECK (char_length(question) BETWEEN 3 AND 300),
  triggers text[] NOT NULL DEFAULT '{}',
  answer text NOT NULL CHECK (char_length(answer) BETWEEN 10 AND 1200),
  path text CHECK (path IS NULL OR path ~ '^/[a-z0-9/-]{1,80}$'),
  active boolean NOT NULL DEFAULT true,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.alma_corrections ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS alm1_corrections_team ON public.alma_corrections;
CREATE POLICY alm1_corrections_team ON public.alma_corrections FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
REVOKE ALL ON TABLE public.alma_corrections FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.alma_corrections TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.alma_corrections TO authenticated;

CREATE TABLE IF NOT EXISTS public.alma_answer_reviews (
  conversation_id uuid PRIMARY KEY REFERENCES public.alma_conversations(id) ON DELETE CASCADE,
  verdict text NOT NULL CHECK (verdict IN ('juste', 'fausse')),
  correction_id uuid REFERENCES public.alma_corrections(id) ON DELETE SET NULL,
  admin_id uuid,
  reviewed_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.alma_answer_reviews ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS alm1_reviews_team ON public.alma_answer_reviews;
CREATE POLICY alm1_reviews_team ON public.alma_answer_reviews FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
REVOKE ALL ON TABLE public.alma_answer_reviews FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.alma_answer_reviews TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.alma_answer_reviews TO authenticated;

CREATE OR REPLACE FUNCTION public.admin_review_alma_answer(p_conversation uuid, p_verdict text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'ADMIN_ONLY' USING ERRCODE = '42501'; END IF;
  IF p_verdict NOT IN ('juste', 'fausse') THEN RAISE EXCEPTION 'VERDICT_INVALID'; END IF;
  INSERT INTO public.alma_answer_reviews (conversation_id, verdict, admin_id)
  VALUES (p_conversation, p_verdict, auth.uid())
  ON CONFLICT (conversation_id) DO UPDATE SET verdict = p_verdict, admin_id = auth.uid(), reviewed_at = now();
END;
$$;
REVOKE ALL ON FUNCTION public.admin_review_alma_answer(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_review_alma_answer(uuid, text) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.admin_save_alma_correction(
  p_question text, p_triggers text[], p_answer text, p_path text, p_active boolean,
  p_correction uuid DEFAULT NULL
)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_id uuid;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'ADMIN_ONLY' USING ERRCODE = '42501'; END IF;
  IF p_question IS NULL OR char_length(trim(p_question)) < 3 OR char_length(p_question) > 300
    OR p_answer IS NULL OR char_length(p_answer) < 10 OR char_length(p_answer) > 1200
    OR array_length(p_triggers, 1) IS NULL OR array_length(p_triggers, 1) > 20 THEN
    RAISE EXCEPTION 'CORRECTION_INVALID';
  END IF;
  IF p_path IS NOT NULL AND p_path !~ '^/[a-z0-9/-]{1,80}$' THEN RAISE EXCEPTION 'PATH_INVALID'; END IF;
  IF p_correction IS NULL THEN
    INSERT INTO public.alma_corrections (question, triggers, answer, path, active, created_by)
    VALUES (p_question, p_triggers, p_answer, p_path, p_active, auth.uid()) RETURNING id INTO v_id;
  ELSE
    UPDATE public.alma_corrections SET question = p_question, triggers = p_triggers, answer = p_answer,
      path = p_path, active = p_active, updated_at = now() WHERE id = p_correction RETURNING id INTO v_id;
  END IF;
  RETURN v_id;
END;
$$;
REVOKE ALL ON FUNCTION public.admin_save_alma_correction(text, text[], text, text, boolean, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_save_alma_correction(text, text[], text, text, boolean, uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.admin_alma_board(p_days integer DEFAULT 30)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_days integer := GREATEST(1, LEAST(COALESCE(p_days, 30), 90));
  v_since timestamptz := now() - (GREATEST(1, LEAST(COALESCE(p_days, 30), 90)) || ' days')::interval;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'ADMIN_ONLY' USING ERRCODE = '42501'; END IF;
  RETURN jsonb_build_object(
    'days', v_days,
    'asked', (
      SELECT COALESCE(jsonb_agg(row_to_json(q)::jsonb ORDER BY q.nb DESC, q.question), '[]'::jsonb) FROM (
        SELECT c.question, count(*) AS nb
        FROM public.alma_conversations c
        WHERE c.created_at >= v_since AND COALESCE(c.input_mode, 'keyboard') <> 'reply_chip'
        GROUP BY c.question ORDER BY nb DESC LIMIT 40
      ) q
    ),
    'brought', (
      SELECT COALESCE(jsonb_agg(row_to_json(b)::jsonb ORDER BY b.nb DESC, b.type), '[]'::jsonb) FROM (
        SELECT n.type, count(*) AS nb
        FROM public.notifications n
        WHERE n.created_at >= v_since AND n.type = ANY (ARRAY['alma_sit_draft_saved', 'alma_profile_tip', 'alma_support'])
        GROUP BY n.type ORDER BY nb DESC
      ) b
    ),
    'unanswered', (
      SELECT COALESCE(jsonb_agg(row_to_json(u)::jsonb ORDER BY u.created_at DESC), '[]'::jsonb) FROM (
        SELECT c.id, c.question, c.answer, c.created_at,
          r.verdict, r.reviewed_at,
          EXISTS (
            SELECT 1 FROM public.alma_corrections k
            WHERE k.active AND EXISTS (
              SELECT 1 FROM unnest(k.triggers) t
              WHERE replace(lower(public.unaccent(c.question)), '’', '''') LIKE '%' || replace(lower(public.unaccent(t)), '’', '''') || '%'
            )
          ) AS has_correction
        FROM public.alma_conversations c
        LEFT JOIN public.alma_answer_reviews r ON r.conversation_id = c.id
        WHERE c.created_at >= v_since AND COALESCE(c.input_mode, 'keyboard') <> 'reply_chip'
          AND r.conversation_id IS NULL
        ORDER BY c.created_at DESC LIMIT 50
      ) u
    ),
    'corrections', (
      SELECT COALESCE(jsonb_agg(row_to_json(k)::jsonb ORDER BY k.updated_at DESC), '[]'::jsonb)
      FROM (SELECT id, question, triggers, answer, path, active, updated_at FROM public.alma_corrections) k
    ),
    'whispers', (
      SELECT jsonb_build_object('count', count(*), 'texts', count(DISTINCT metadata::text))
      FROM public.alma_whisper_history WHERE emitted_at >= v_since
    ),
    'counts', (
      SELECT jsonb_build_object(
        'spoken_people', count(DISTINCT user_id) FILTER (WHERE COALESCE(input_mode, 'keyboard') <> 'reply_chip'),
        'reply_people', count(DISTINCT user_id) FILTER (WHERE input_mode = 'reply_chip'),
        'hidden_30d', (SELECT count(*) FROM public.profiles WHERE alma_hidden AND updated_at >= v_since)
      ) FROM public.alma_conversations WHERE created_at >= v_since
    )
  );
END;
$$;
REVOKE ALL ON FUNCTION public.admin_alma_board(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_alma_board(integer) TO authenticated, service_role;

-- Première correction enseignée par le constat du 23/12 : l'interrupteur du profil, pas Postuler.
INSERT INTO public.alma_corrections (question, triggers, answer, path)
SELECT 'Comment me mettre disponible ?',
  ARRAY['me mettre disponible', 'activer ma disponibilité', 'je suis disponible', 'noter mes disponibilités'],
  'Ouvrez votre profil : l''interrupteur « Je suis disponible » est en haut de la page. Une fois allumé, les propriétaires du coin peuvent vous proposer leurs gardes.',
  '/profile'
WHERE NOT EXISTS (SELECT 1 FROM public.alma_corrections WHERE question = 'Comment me mettre disponible ?');

-- Les deux réponses fautives relevées le 23/12 sont marquées pour la revue.
INSERT INTO public.alma_answer_reviews (conversation_id, verdict)
SELECT c.id, 'fausse' FROM public.alma_conversations c
WHERE replace(lower(public.unaccent(c.question)), '’', '''') LIKE 'comment me mettre disponible%'
  AND c.answer ILIKE '%bouton%'
ON CONFLICT (conversation_id) DO NOTHING;
