-- Lot BRO1 (24/12/2026, maquettes https://claude.ai/artifact/Gb4DNKjXTyn5iHgJwcW2t2) :
-- le second rappel de brouillon se répond en un geste, sans connexion.
-- Aucune colonne ajoutée à sits (ses déclencheurs ne partent pas). Rejouable. Repère : bro1_reponses.

CREATE TABLE IF NOT EXISTS public.draft_reminder_replies (
  sit_id uuid PRIMARY KEY REFERENCES public.sits(id) ON DELETE CASCADE,
  answer text NOT NULL CHECK (answer IN ('dates', 'solution')),
  answered_at timestamptz NOT NULL DEFAULT now()
);
-- Le jeton lui-même n'est jamais gardé : seule son empreinte l'est.
CREATE TABLE IF NOT EXISTS public.draft_reply_tokens (
  token_hash text PRIMARY KEY,
  sit_id uuid NOT NULL REFERENCES public.sits(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS draft_reply_tokens_sit_idx ON public.draft_reply_tokens(sit_id);

ALTER TABLE public.draft_reminder_replies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.draft_reply_tokens ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.draft_reminder_replies, public.draft_reply_tokens FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.draft_reminder_replies TO authenticated;
GRANT ALL ON public.draft_reminder_replies, public.draft_reply_tokens TO service_role;
DROP POLICY IF EXISTS draft_reminder_replies_team ON public.draft_reminder_replies;
CREATE POLICY draft_reminder_replies_team ON public.draft_reminder_replies FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role));

-- 1. Le jeton d'un email, créé au moment de l'envoi. Les jetons de plus de 60 jours partent au passage.
CREATE OR REPLACE FUNCTION public.draft_reply_token(p_sit uuid)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $$
-- bro1_reponses
DECLARE t text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
BEGIN
  DELETE FROM public.draft_reply_tokens WHERE created_at < now() - interval '60 days';
  INSERT INTO public.draft_reply_tokens(token_hash, sit_id) VALUES (encode(sha256(convert_to(t, 'UTF8')), 'hex'), p_sit);
  RETURN t;
END $$;

-- 2. La page de réponse : sans réponse, elle lit ; avec une réponse, elle l'enregistre.
CREATE OR REPLACE FUNCTION public.draft_reminder_reply(p_token text, p_answer text DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $$
-- bro1_reponses
DECLARE d record;
BEGIN
  IF p_token IS NULL OR p_token !~ '^[0-9a-f]{64}$' THEN RETURN jsonb_build_object('state', 'invalid'); END IF;
  SELECT s.id, s.title, s.status, p.first_name INTO d
    FROM public.draft_reply_tokens t JOIN public.sits s ON s.id = t.sit_id JOIN public.profiles p ON p.id = s.user_id
    WHERE t.token_hash = encode(sha256(convert_to(p_token, 'UTF8')), 'hex')
      AND t.created_at > now() - interval '60 days' AND coalesce(p.account_status, 'active') = 'active';
  IF d.id IS NULL THEN RETURN jsonb_build_object('state', 'invalid'); END IF;
  IF d.status <> 'draft' THEN RETURN jsonb_build_object('state', 'moved'); END IF;
  IF p_answer IS NOT NULL THEN
    IF p_answer NOT IN ('dates', 'solution') THEN RETURN jsonb_build_object('state', 'invalid'); END IF;
    INSERT INTO public.draft_reminder_replies(sit_id, answer) VALUES (d.id, p_answer)
      ON CONFLICT (sit_id) DO UPDATE SET answer = excluded.answer, answered_at = now();
  END IF;
  RETURN jsonb_build_object('state', CASE WHEN p_answer IS NULL THEN 'open' ELSE 'saved' END,
    'sit_id', d.id, 'title', d.title, 'first_name', d.first_name);
END $$;

DO $$
BEGIN
  REVOKE ALL ON FUNCTION public.draft_reply_token(uuid) FROM PUBLIC, anon, authenticated;
  GRANT EXECUTE ON FUNCTION public.draft_reply_token(uuid) TO service_role;
  REVOKE ALL ON FUNCTION public.draft_reminder_reply(text, text) FROM PUBLIC;
  GRANT EXECUTE ON FUNCTION public.draft_reminder_reply(text, text) TO anon, authenticated, service_role;
END $$;

-- 3. « Presque prêt » : seulement les brouillons que les rappels ne suivent pas. Après le second rappel, plus rien.
CREATE OR REPLACE FUNCTION public.detect_almost_ready_drafts()
 RETURNS TABLE(id uuid, user_id uuid, owner_email text, owner_first_name text, title text, city text, start_date date, end_date date, absence_reason text, sitter_expectations text, cover_photo_url text, updated_at timestamp with time zone)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  -- rel1_relances
  SELECT s.id, s.user_id, lower(btrim(p.email)), p.first_name,
         s.title, COALESCE(NULLIF(btrim(s.city), ''), p.city), s.start_date::date, s.end_date::date,
         s.absence_reason, s.sitter_expectations, s.cover_photo_url,
         s.updated_at
  FROM public.sits s
  JOIN public.profiles p ON p.id = s.user_id
  WHERE s.status = 'draft'
    AND s.start_date::date >= (now() AT TIME ZONE 'Europe/Paris')::date + 3
    AND s.end_date::date > s.start_date::date
    AND length(btrim(COALESCE(s.absence_reason, ''))) >= 15
    AND length(btrim(COALESCE(s.sitter_expectations, ''))) >= 15
    AND s.updated_at < now() - interval '48 hours'
    AND p.account_status = 'active'
    AND NULLIF(btrim(p.email), '') IS NOT NULL
    AND p.last_seen_at > now() - interval '60 days'
    AND NOT EXISTS (SELECT 1 FROM public.email_preferences ep
                    WHERE ep.user_id = s.user_id AND ep.product_emails = false)
    AND NOT EXISTS (SELECT 1 FROM public.suppressed_emails se
                    WHERE se.email = lower(btrim(p.email)))
    -- bro1_reponses : une annonce déjà rappelée, ou dont le propriétaire a répondu, garde le silence promis
    AND NOT EXISTS (SELECT 1 FROM public.draft_reminder_replies r WHERE r.sit_id = s.id)
    AND NOT EXISTS (SELECT 1 FROM public.email_send_log l
                    WHERE l.template_name = 'sit-draft-reminder' AND l.metadata->>'sit_id' = s.id::text
                      AND l.status IN ('sent', 'pending', 'deferred'))
    -- une seule fois par annonce (un refus définitif compte, un échec non)
    AND NOT EXISTS (SELECT 1 FROM public.email_send_log l
                    WHERE l.template_name = 'sit-draft-almost-ready'
                      AND (l.metadata->>'sit_id' = s.id::text
                           OR l.metadata->>'idempotency_key' = 'sit-draft-almost-ready-' || s.id::text)
                      AND l.status NOT IN ('failed', 'dlq'))
    -- 7 jours après toute relance de brouillon vers la même personne
    AND NOT EXISTS (SELECT 1 FROM public.email_send_log l
                    WHERE l.template_name IN ('sit-draft-reminder', 'sit-draft-almost-ready')
                      AND l.recipient_email = lower(btrim(p.email))
                      AND l.status IN ('sent', 'pending', 'deferred')
                      AND l.created_at > now() - interval '7 days')
  ORDER BY s.updated_at ASC, s.id ASC
  LIMIT 100;
$function$;

-- 4. Vue d'ensemble de l'admin : un brouillon dont le propriétaire a répondu ne se relance plus à la main
-- (« solution » pour de bon, « dates » pendant 30 jours).
CREATE OR REPLACE FUNCTION public.detect_stale_drafts()
 RETURNS TABLE(sit_id uuid, sit_title text, city text, start_date date, owner_id uuid, owner_first_name text, owner_email text, days_since_created integer)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  -- bro1_reponses
  SELECT s.id, s.title, s.city, s.start_date::date, s.user_id, owner.first_name, owner.email,
    (EXTRACT(EPOCH FROM (now() - s.created_at))::integer / 86400)
  FROM sits s
  JOIN profiles owner ON owner.id = s.user_id
  WHERE s.status = 'draft'::sit_status
    AND s.created_at < now() - interval '48 hours'
    AND s.published_at IS NULL
    AND s.unpublished_at IS NULL
    AND s.last_unpublished_reason IS NULL
    AND (s.start_date IS NULL OR s.start_date::date >= current_date)
    AND owner.email IS NOT NULL
    AND NOT EXISTS (SELECT 1 FROM public.draft_reminder_replies r WHERE r.sit_id = s.id
                    AND (r.answer = 'solution' OR r.answered_at > now() - interval '30 days'))
  ORDER BY s.created_at ASC;
$function$;

REVOKE ALL ON FUNCTION public.detect_almost_ready_drafts() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.detect_stale_drafts() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.detect_almost_ready_drafts(), public.detect_stale_drafts() TO service_role;
