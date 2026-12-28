-- Lot ALP1 (25/12/2026, maquette https://claude.ai/artifact/PLPoTw9GjGMVhcaBraw4Nu) :
-- Alma accompagne la publication, et revient une seule fois, le jour choisi par le propriétaire.
-- Rejouable. Repère : alp1_retour_choisi.

ALTER TABLE public.draft_reminder_replies ADD COLUMN IF NOT EXISTS return_on date;
UPDATE public.draft_reminder_replies SET return_on = (answered_at AT TIME ZONE 'Europe/Paris')::date + 30
  WHERE answer = 'dates' AND return_on IS NULL;
ALTER TABLE public.draft_reminder_replies DROP CONSTRAINT IF EXISTS draft_reminder_replies_answer_check;
ALTER TABLE public.draft_reminder_replies ADD CONSTRAINT draft_reminder_replies_answer_check
  CHECK (answer IN ('dates', 'photo', 'solution') AND (answer = 'solution') = (return_on IS NULL));

-- 1. Dans le site : le propriétaire connecté choisit quand Alma revient, ou dit qu'il a trouvé une solution.
CREATE OR REPLACE FUNCTION public.draft_set_return(p_sit uuid, p_answer text, p_days integer DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $$
-- alp1_retour_choisi
DECLARE v_on date;
BEGIN
  IF auth.uid() IS NULL OR p_answer IS NULL OR p_answer NOT IN ('dates', 'photo', 'solution')
     OR (p_answer <> 'solution' AND (p_days IS NULL OR p_days NOT IN (1, 3, 7, 14, 30))) THEN
    RETURN jsonb_build_object('state', 'invalid');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.sits s WHERE s.id = p_sit AND s.user_id = auth.uid() AND s.status = 'draft') THEN
    RETURN jsonb_build_object('state', 'moved');
  END IF;
  IF p_answer <> 'solution' THEN v_on := (now() AT TIME ZONE 'Europe/Paris')::date + p_days; END IF;
  INSERT INTO public.draft_reminder_replies(sit_id, answer, return_on) VALUES (p_sit, p_answer, v_on)
    ON CONFLICT (sit_id) DO UPDATE SET answer = excluded.answer, return_on = excluded.return_on, answered_at = now();
  RETURN jsonb_build_object('state', 'saved', 'return_on', v_on,
    'emails', NOT EXISTS (SELECT 1 FROM public.email_preferences ep WHERE ep.user_id = auth.uid() AND ep.product_emails = false));
END $$;

-- 2. Depuis l'email : « Mes dates bougent encore » porte la même date de retour, un mois plus tard.
CREATE OR REPLACE FUNCTION public.draft_reminder_reply(p_token text, p_answer text DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $$
-- bro1_reponses, alp1_retour_choisi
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
    INSERT INTO public.draft_reminder_replies(sit_id, answer, return_on)
      VALUES (d.id, p_answer, CASE WHEN p_answer = 'dates' THEN (now() AT TIME ZONE 'Europe/Paris')::date + 30 END)
      ON CONFLICT (sit_id) DO UPDATE SET answer = excluded.answer, return_on = excluded.return_on, answered_at = now();
  END IF;
  RETURN jsonb_build_object('state', CASE WHEN p_answer IS NULL THEN 'open' ELSE 'saved' END,
    'sit_id', d.id, 'title', d.title, 'first_name', d.first_name);
END $$;

DO $$
BEGIN
  REVOKE ALL ON FUNCTION public.draft_set_return(uuid, text, integer) FROM PUBLIC, anon;
  GRANT EXECUTE ON FUNCTION public.draft_set_return(uuid, text, integer) TO authenticated;
  REVOKE ALL ON FUNCTION public.draft_reminder_reply(text, text) FROM PUBLIC;
  GRANT EXECUTE ON FUNCTION public.draft_reminder_reply(text, text) TO anon, authenticated, service_role;
END $$;

-- 3. Vue d'ensemble de l'admin : silence jusqu'à la date promise.
CREATE OR REPLACE FUNCTION public.detect_stale_drafts()
 RETURNS TABLE(sit_id uuid, sit_title text, city text, start_date date, owner_id uuid, owner_first_name text, owner_email text, days_since_created integer)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  -- bro1_reponses, alp1_retour_choisi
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
                    AND (r.answer = 'solution' OR r.return_on > (now() AT TIME ZONE 'Europe/Paris')::date))
  ORDER BY s.created_at ASC;
$function$;
REVOKE ALL ON FUNCTION public.detect_stale_drafts() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.detect_stale_drafts() TO service_role;

-- 4. Le drapeau, éteint : l'équipe voit le parcours avant les membres.
INSERT INTO public.feature_flags (key, enabled, description)
VALUES ('alma_publie', false, 'Alma accompagne la publication d''une annonce : une question à la fois, puis relecture (lot ALP1)')
ON CONFLICT (key) DO NOTHING;
