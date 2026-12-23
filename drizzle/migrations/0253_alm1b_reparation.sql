-- Lot ALM1b (23/12/2026) : remet la base au texte exact de 0252_alm1_alma.sql.
-- La copie 0169, retapée par l'agent Lovable, avait d'autres fonctions, une autre signature et un accès direct aux tables.
-- Rejouable, y compris sur une base où 0252 est passée telle quelle. Fichier jumeau pour l'outil Lovable : scripts/db/a-appliquer/alm1b.sql.
DROP FUNCTION IF EXISTS public.admin_save_alma_correction(text, text[], text, text, boolean, uuid);

CREATE TABLE IF NOT EXISTS public.alma_corrections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question text NOT NULL CHECK (char_length(question) BETWEEN 3 AND 300),
  triggers text[] NOT NULL CHECK (cardinality(triggers) BETWEEN 1 AND 20),
  answer text NOT NULL CHECK (char_length(answer) BETWEEN 10 AND 1200),
  path text CHECK (path IS NULL OR path ~ '^/[a-z0-9/-]{1,80}$'),
  active boolean NOT NULL DEFAULT true,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.alma_corrections ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.alma_corrections FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.alma_corrections TO service_role;

CREATE TABLE IF NOT EXISTS public.alma_answer_reviews (
  conversation_id uuid PRIMARY KEY REFERENCES public.alma_conversations(id) ON DELETE CASCADE,
  verdict text NOT NULL CHECK (verdict IN ('juste', 'fausse')),
  correction_id uuid REFERENCES public.alma_corrections(id) ON DELETE SET NULL,
  admin_id uuid,
  reviewed_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.alma_answer_reviews ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.alma_answer_reviews FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.alma_answer_reviews TO service_role;

-- Avis sur une réponse ; un avis vide l'efface.
CREATE OR REPLACE FUNCTION public.admin_review_alma_answer(p_conversation uuid, p_verdict text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $fn$
BEGIN
  IF NOT coalesce(public.has_role(auth.uid(), 'admin'::public.app_role), false) THEN RAISE EXCEPTION 'ADMIN_ONLY' USING ERRCODE = '42501'; END IF;
  IF p_verdict IS NULL THEN
    DELETE FROM public.alma_answer_reviews r WHERE r.conversation_id = p_conversation;
    RETURN;
  END IF;
  INSERT INTO public.alma_answer_reviews(conversation_id, verdict, admin_id) VALUES (p_conversation, p_verdict, auth.uid())
  ON CONFLICT (conversation_id) DO UPDATE SET verdict = excluded.verdict, admin_id = excluded.admin_id, reviewed_at = now(),
    correction_id = CASE WHEN excluded.verdict = 'fausse' THEN alma_answer_reviews.correction_id END;
END $fn$;

-- Écrit ou modifie une correction ; la réponse d'où elle vient est rangée avec elle.
CREATE OR REPLACE FUNCTION public.admin_save_alma_correction(
  p_id uuid, p_question text, p_triggers text[], p_answer text, p_path text, p_active boolean, p_conversation uuid DEFAULT NULL
) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $fn$
-- alm1_correction
DECLARE
  v_id uuid := p_id;
  v_triggers text[] := ARRAY(SELECT DISTINCT btrim(t) FROM unnest(p_triggers) t WHERE btrim(t) <> '');
BEGIN
  IF NOT coalesce(public.has_role(auth.uid(), 'admin'::public.app_role), false) THEN RAISE EXCEPTION 'ADMIN_ONLY' USING ERRCODE = '42501'; END IF;
  IF v_id IS NULL THEN
    INSERT INTO public.alma_corrections(question, triggers, answer, path, active, created_by)
    VALUES (btrim(p_question), v_triggers, btrim(p_answer), nullif(btrim(coalesce(p_path, '')), ''), coalesce(p_active, true), auth.uid())
    RETURNING id INTO v_id;
  ELSE
    UPDATE public.alma_corrections c SET question = btrim(p_question), triggers = v_triggers, answer = btrim(p_answer),
           path = nullif(btrim(coalesce(p_path, '')), ''), active = coalesce(p_active, true), updated_at = now()
     WHERE c.id = v_id;
    IF NOT FOUND THEN RAISE EXCEPTION 'CORRECTION_NOT_FOUND'; END IF;
  END IF;
  IF p_conversation IS NOT NULL THEN
    INSERT INTO public.alma_answer_reviews(conversation_id, verdict, correction_id, admin_id) VALUES (p_conversation, 'fausse', v_id, auth.uid())
    ON CONFLICT (conversation_id) DO UPDATE SET verdict = 'fausse', correction_id = excluded.correction_id, admin_id = excluded.admin_id, reviewed_at = now();
  END IF;
  RETURN v_id;
END $fn$;

CREATE OR REPLACE FUNCTION public.admin_alma_board(p_days integer DEFAULT 30)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $fn$
-- alm1_tableau
DECLARE
  v_days integer := least(greatest(coalesce(p_days, 30), 1), 90);
  v_since timestamptz := now() - make_interval(days => v_days);
  v_team uuid[] := ARRAY(SELECT ur.user_id FROM public.user_roles ur WHERE ur.role = 'admin'::public.app_role);
BEGIN
  IF NOT coalesce(public.has_role(auth.uid(), 'admin'::public.app_role), false) THEN RAISE EXCEPTION 'ADMIN_ONLY' USING ERRCODE = '42501'; END IF;
  RETURN jsonb_build_object(
    'days', v_days,
    'conversations', (
      SELECT coalesce(jsonb_agg(to_jsonb(x) ORDER BY x.at DESC), '[]'::jsonb) FROM (
        SELECT c.id, c.created_at AS at, c.user_id, p.first_name, p.city, c.active_role AS role, c.page_path, c.question, c.answer,
               c.proposed_action ->> 'label' AS action, c.refusal_reason AS refusal, (c.input_mode = 'reply_chip') AS gesture,
               EXISTS (SELECT 1 FROM public.analytics_events e WHERE e.event_type = 'alma_action_clicked' AND e.user_id = c.user_id
                         AND e.created_at BETWEEN c.created_at AND c.created_at + interval '30 minutes') AS clicked,
               r.verdict, r.correction_id,
               (SELECT max(m.created_at) FROM public.conversations v JOIN public.messages m ON m.conversation_id = v.id
                 WHERE (v.owner_id = c.user_id OR v.sitter_id = c.user_id) AND m.sender_id = ANY (v_team) AND m.created_at > c.created_at) AS written_at
          FROM public.alma_conversations c
          JOIN public.profiles p ON p.id = c.user_id
          LEFT JOIN public.alma_answer_reviews r ON r.conversation_id = c.id
         WHERE NOT (c.user_id = ANY (v_team))
           AND (c.created_at >= v_since OR (r.verdict = 'fausse' AND r.correction_id IS NULL))
         ORDER BY c.created_at DESC LIMIT 500
      ) x),
    'hides', (
      WITH h AS (
        SELECT e.user_id, min(e.created_at) AS at FROM public.analytics_events e
         WHERE e.event_type = 'alma_frequency_changed' AND e.metadata ->> 'action' = 'hide' AND e.user_id IS NOT NULL
           AND NOT (e.user_id = ANY (v_team)) AND e.created_at >= least(v_since, date_trunc('week', now()) - interval '4 weeks')
         GROUP BY e.user_id
      )
      SELECT jsonb_build_object(
        'members', (SELECT count(*) FROM h WHERE h.at >= v_since),
        'first_day', (SELECT count(*) FROM h JOIN public.profiles p ON p.id = h.user_id WHERE h.at >= v_since AND h.at < p.created_at + interval '1 day'),
        'total', (SELECT count(*) FROM public.profiles p WHERE p.alma_hidden AND NOT (p.id = ANY (v_team))),
        'weeks', (SELECT jsonb_agg(jsonb_build_object('week', w::date, 'n', (SELECT count(*) FROM h WHERE h.at >= w AND h.at < w + interval '7 days')) ORDER BY w)
                    FROM generate_series(date_trunc('week', now()) - interval '4 weeks', date_trunc('week', now()), interval '7 days') w))),
    'cowrite', (
      SELECT coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb) FROM (
        SELECT e.metadata ->> 'moment' AS moment,
               count(DISTINCT e.user_id) FILTER (WHERE e.event_type = 'alma_cowrite_shown') AS seen,
               count(DISTINCT e.user_id) FILTER (WHERE e.event_type = 'alma_cowrite_used') AS used,
               count(DISTINCT e.user_id) FILTER (WHERE e.event_type = 'alma_cowrite_sent') AS sent
          FROM public.analytics_events e
         WHERE e.event_type IN ('alma_cowrite_shown', 'alma_cowrite_used', 'alma_cowrite_sent') AND e.created_at >= v_since
           AND e.user_id IS NOT NULL AND NOT (e.user_id = ANY (v_team))
         GROUP BY 1) x),
    'applications', (
      SELECT jsonb_build_object('with_draft', count(*) FILTER (WHERE e.event_type = 'alma_application_sent_with_draft'), 'total', count(*))
        FROM public.analytics_events e
       WHERE e.event_type IN ('alma_application_sent_with_draft', 'alma_application_sent_without_draft') AND e.created_at >= v_since
         AND e.user_id IS NOT NULL AND NOT (e.user_id = ANY (v_team))),
    'said', (
      SELECT jsonb_build_object('shown', count(*) FILTER (WHERE e.event_type = 'alma_cultural_fact_seen'),
               'members', count(DISTINCT e.user_id) FILTER (WHERE e.event_type = 'alma_cultural_fact_seen'),
               'replies', count(*) FILTER (WHERE e.event_type = 'alma_whisper_reply_clicked'),
               'top', (SELECT coalesce(jsonb_agg(to_jsonb(t)), '[]'::jsonb) FROM (
                  SELECT f.content, count(*) AS n FROM public.analytics_events s JOIN public.alma_cultural_facts f ON f.id::text = s.metadata ->> 'fact_id'
                   WHERE s.event_type = 'alma_cultural_fact_seen' AND s.created_at >= v_since AND s.user_id IS NOT NULL AND NOT (s.user_id = ANY (v_team))
                   GROUP BY f.id, f.content ORDER BY count(*) DESC, f.id LIMIT 5) t))
        FROM public.analytics_events e
       WHERE e.event_type IN ('alma_cultural_fact_seen', 'alma_whisper_reply_clicked') AND e.created_at >= v_since
         AND e.user_id IS NOT NULL AND NOT (e.user_id = ANY (v_team))),
    'corrections', (SELECT coalesce(jsonb_agg(jsonb_build_object('id', k.id, 'question', k.question, 'triggers', k.triggers, 'answer', k.answer, 'path', k.path, 'active', k.active) ORDER BY k.updated_at DESC), '[]'::jsonb) FROM public.alma_corrections k),
    'replay', (SELECT jsonb_build_object('at', y.created_at, 'version', y.version, 'total', y.total, 'passed', y.passed, 'failed', y.failed)
                 FROM public.alma_replay_runs y ORDER BY y.created_at DESC LIMIT 1),
    'texts', (SELECT jsonb_build_object('active', count(*) FILTER (WHERE f.active), 'total', count(*)) FROM public.alma_cultural_facts f),
    'moods', (SELECT count(*) FROM public.alma_moods)
  );
END $fn$;

REVOKE ALL ON FUNCTION public.admin_review_alma_answer(uuid, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.admin_save_alma_correction(uuid, text, text[], text, text, boolean, uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.admin_alma_board(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_review_alma_answer(uuid, text) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.admin_save_alma_correction(uuid, text, text[], text, text, boolean, uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.admin_alma_board(integer) TO authenticated, service_role;

-- Première correction : se rendre disponible. Les réponses fausses déjà données y sont rattachées.
INSERT INTO public.alma_corrections(question, triggers, answer, path)
SELECT 'Comment me mettre disponible ?', ARRAY['me mettre disponible', 'activer ma disponibilité', 'je suis disponible', 'noter mes disponibilités'],
       'Ouvrez votre profil de gardien et activez « Je suis disponible ». Un badge vert apparaît dans la recherche, et les propriétaires du coin peuvent vous inviter sur leurs gardes.', '/profile'
 WHERE NOT EXISTS (SELECT 1 FROM public.alma_corrections);
INSERT INTO public.alma_answer_reviews(conversation_id, verdict, correction_id)
SELECT c.id, 'fausse', (SELECT k.id FROM public.alma_corrections k WHERE k.question = 'Comment me mettre disponible ?' ORDER BY k.created_at LIMIT 1)
  FROM public.alma_conversations c
 WHERE c.question ILIKE 'comment me mettre disponible%' AND c.answer ILIKE '%bouton%'
ON CONFLICT (conversation_id) DO NOTHING;

-- Accès direct ouvert par la copie 0169 : refermé, tout passe par les fonctions réservées à l'équipe.
DROP POLICY IF EXISTS alm1_corrections_team ON public.alma_corrections;
DROP POLICY IF EXISTS alm1_reviews_team ON public.alma_answer_reviews;
ALTER TABLE public.alma_corrections ALTER COLUMN triggers DROP DEFAULT;
ALTER TABLE public.alma_corrections DROP CONSTRAINT IF EXISTS alma_corrections_triggers_check;
ALTER TABLE public.alma_corrections ADD CONSTRAINT alma_corrections_triggers_check CHECK (cardinality(triggers) BETWEEN 1 AND 20);

-- La réponse retapée disait « en haut de la page » : l'interrupteur est plus bas dans le profil.
UPDATE public.alma_corrections k SET updated_at = now(),
       answer = 'Ouvrez votre profil de gardien et activez « Je suis disponible ». Un badge vert apparaît dans la recherche, et les propriétaires du coin peuvent vous inviter sur leurs gardes.'
 WHERE k.question = 'Comment me mettre disponible ?' AND k.answer LIKE '%en haut de la page%';
UPDATE public.alma_answer_reviews r
   SET correction_id = (SELECT k.id FROM public.alma_corrections k WHERE k.question = 'Comment me mettre disponible ?' ORDER BY k.created_at LIMIT 1)
  FROM public.alma_conversations c
 WHERE c.id = r.conversation_id AND r.verdict = 'fausse' AND r.correction_id IS NULL AND r.admin_id IS NULL
   AND c.question ILIKE 'comment me mettre disponible%';
