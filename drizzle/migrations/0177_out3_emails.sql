-- Lot OUT3 (23/12/2026, « ok go tout » de Jérémie) : une adresse n'est plus coupée pour toujours sans que le membre le sache.
-- Rejouable. Repères : out3_retours, out3_reessais, out3_membre, out3_vue, out3_adresse.

-- 1. Chaque nouvel essai demandé pour une adresse coupée. Aucune adresse écrite ici.
CREATE TABLE IF NOT EXISTS public.email_retries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  source text NOT NULL CHECK (source IN ('member', 'team', 'auto')),
  created_at timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.email_retries IS 'out3_reessais : nouvel essai d''une adresse coupée, demandé par le membre, l''équipe ou la tâche quotidienne';
CREATE INDEX IF NOT EXISTS email_retries_user_idx ON public.email_retries (user_id, created_at DESC);
ALTER TABLE public.email_retries ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.email_retries FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.email_retries TO service_role;

-- 2. Retours d'affilée : depuis 30 jours, après la dernière réception et après le dernier nouvel essai.
CREATE OR REPLACE FUNCTION public.email_bounce_streak(p_email text)
RETURNS integer LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $$
-- out3_retours
  WITH l AS (
    SELECT bounced_at, delivered_at FROM public.email_send_log
    WHERE recipient_email IN (p_email, lower(p_email)) AND created_at > now() - interval '45 days'
  ), start AS (
    SELECT greatest(
      now() - interval '30 days',
      (SELECT max(delivered_at) FROM l WHERE bounced_at IS NULL),
      (SELECT max(r.created_at) FROM public.email_retries r JOIN public.profiles p ON p.id = r.user_id WHERE lower(p.email) = lower(p_email))
    ) AS at
  )
  SELECT count(*)::int FROM l, start WHERE l.bounced_at > start.at;
$$;

-- 3. Le nouvel essai lui-même. Une plainte, un désabonnement ou un compte supprimé restent en place.
CREATE OR REPLACE FUNCTION public.email_retry_now(p_user_id uuid, p_source text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $$
-- out3_reessais
DECLARE v_email text; n integer;
BEGIN
  SELECT lower(email) INTO v_email FROM public.profiles WHERE id = p_user_id;
  IF coalesce(v_email, '') = '' THEN RETURN false; END IF;
  DELETE FROM public.suppressed_emails WHERE lower(email) = v_email AND reason = 'bounce';
  GET DIAGNOSTICS n = ROW_COUNT;
  IF n = 0 THEN RETURN false; END IF;
  INSERT INTO public.email_retries (user_id, source) VALUES (p_user_id, p_source);
  RETURN true;
END $$;

-- 4. Côté membre : son adresse est-elle coupée parce que nos emails reviennent ?
CREATE OR REPLACE FUNCTION public.my_email_status()
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $$
-- out3_membre
  SELECT jsonb_build_object(
    'email', p.email,
    'full', coalesce(s.metadata->>'sub_type', '') ILIKE '%full%',
    'can_retry', NOT EXISTS (SELECT 1 FROM public.email_retries r WHERE r.user_id = p.id AND r.source = 'member' AND r.created_at > now() - interval '7 days'))
  FROM public.profiles p JOIN public.suppressed_emails s ON lower(s.email) = lower(p.email)
  WHERE p.id = auth.uid() AND s.reason = 'bounce' LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.retry_my_email()
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $$
-- out3_membre
BEGIN
  IF auth.uid() IS NULL THEN RETURN false; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended('email_retry:' || auth.uid()::text, 0));
  IF EXISTS (SELECT 1 FROM public.email_retries WHERE user_id = auth.uid() AND source = 'member' AND created_at > now() - interval '7 days') THEN RETURN false; END IF;
  RETURN public.email_retry_now(auth.uid(), 'member');
END $$;

CREATE OR REPLACE FUNCTION public.admin_retry_member_email(p_user_id uuid)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $$
-- out3_reessais
DECLARE done boolean;
BEGIN
  IF NOT coalesce(public.has_role(auth.uid(), 'admin'::public.app_role), false) THEN RAISE EXCEPTION 'ADMIN_ONLY' USING ERRCODE = '42501'; END IF;
  done := public.email_retry_now(p_user_id, 'team');
  IF done THEN
    INSERT INTO public.admin_action_logs (admin_id, action, target_type, target_id, metadata) VALUES (auth.uid(), 'member_email_retry', 'user', p_user_id, '{}'::jsonb);
  END IF;
  RETURN done;
END $$;

-- 5. Boîte pleine : le site réessaie seul après 30 jours, deux fois au plus.
CREATE OR REPLACE FUNCTION public.retry_full_mailboxes()
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $$
-- out3_reessais
DECLARE r record; n integer := 0;
BEGIN
  FOR r IN
    SELECT p.id FROM public.suppressed_emails s JOIN public.profiles p ON lower(p.email) = lower(s.email)
    WHERE s.reason = 'bounce' AND s.metadata->>'sub_type' ILIKE '%full%' AND s.created_at < now() - interval '30 days'
      AND coalesce(p.account_status, 'active') = 'active'
      AND (SELECT count(*) FROM public.email_retries e WHERE e.user_id = p.id AND e.source = 'auto') < 2
  LOOP
    IF public.email_retry_now(r.id, 'auto') THEN n := n + 1; END IF;
  END LOOP;
  RETURN n;
END $$;

-- 6. Changer d'adresse : le profil suit le compte, sinon les emails partent toujours à l'ancienne.
CREATE OR REPLACE FUNCTION public.sync_profile_email()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $$
-- out3_adresse
BEGIN
  IF coalesce(NEW.email, '') <> '' AND NEW.email IS DISTINCT FROM OLD.email AND NEW.email_confirmed_at IS NOT NULL THEN
    UPDATE public.profiles SET email = NEW.email WHERE id = NEW.id AND coalesce(account_status, 'active') = 'active';
  END IF;
  RETURN NEW;
EXCEPTION WHEN others THEN
  RAISE WARNING 'sync_profile_email: %', SQLERRM;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_sync_profile_email ON auth.users;
CREATE TRIGGER trg_sync_profile_email AFTER UPDATE OF email ON auth.users FOR EACH ROW EXECUTE FUNCTION public.sync_profile_email();
-- Rattrapage : seulement un membre venu depuis son changement d'adresse.
UPDATE public.profiles p SET email = u.email FROM auth.users u
WHERE u.id = p.id AND lower(u.email) <> lower(p.email) AND u.email_confirmed_at IS NOT NULL AND p.last_seen_at IS NOT NULL
  AND coalesce(p.account_status, 'active') = 'active';

-- 7. Avant un envoi : combien de ces personnes ont déjà reçu un email cette semaine.
CREATE OR REPLACE FUNCTION public.recipients_recent_emails(p_emails text[])
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $$
-- out3_vue
  SELECT jsonb_build_object('some', count(*), 'three', count(*) FILTER (WHERE n >= 3))
  FROM (SELECT lower(recipient_email) AS e, count(*) AS n FROM public.email_send_log
        WHERE status = 'sent' AND created_at > now() - interval '7 days' GROUP BY 1) l
  WHERE l.e = ANY (SELECT lower(x) FROM unnest(p_emails) x);
$$;

-- 8. La page Emails de l'admin.
CREATE OR REPLACE FUNCTION public.admin_emails_overview()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $$
-- out3_vue
BEGIN
  IF NOT coalesce(public.has_role(auth.uid(), 'admin'::public.app_role), false) THEN RAISE EXCEPTION 'ADMIN_ONLY' USING ERRCODE = '42501'; END IF;
  RETURN jsonb_build_object(
    'health', (SELECT jsonb_build_object('late', h.deferred_pending_over_2h, 'stuck', h.stuck_rate_limit, 'lost', h.dlq_last_hour, 'tries', h.attempts_1h, 'fail_rate', h.failure_rate_1h, 'waiting_seconds', h.oldest_pending_age_seconds)
               FROM public.get_email_pipeline_health() h),
    'cut', (SELECT coalesce(jsonb_agg(c ORDER BY c->>'since' DESC), '[]'::jsonb) FROM (
        SELECT jsonb_build_object('id', p.id, 'name', p.first_name, 'since', s.created_at, 'seen', p.last_seen_at,
          'full', coalesce(s.metadata->>'sub_type', '') ILIKE '%full%',
          'received', (SELECT count(*) FROM public.email_send_log l WHERE l.recipient_email IN (p.email, lower(p.email)) AND l.delivered_at IS NOT NULL AND l.bounced_at IS NULL),
          'missed', (SELECT count(DISTINCT coalesce(l.message_id, l.id::text)) FROM public.email_send_log l WHERE l.recipient_email IN (p.email, lower(p.email)) AND l.status = 'suppressed' AND l.template_name = 'new-message' AND l.created_at > s.created_at)) AS c
        FROM public.suppressed_emails s JOIN public.profiles p ON lower(p.email) = lower(s.email)
        WHERE s.reason = 'bounce' AND coalesce(p.account_status, 'active') = 'active'
          AND p.last_seen_at > s.created_at AND p.last_seen_at > now() - interval '30 days') x),
    'templates', (SELECT coalesce(jsonb_agg(jsonb_build_object('name', t.template_name, 'sent', t.sent, 'people', t.people, 'clicked', t.clicked, 'group', t.template_name IN (SELECT m.filters->>'template_name' FROM public.mass_emails m WHERE m.filters->>'template_name' IS NOT NULL))), '[]'::jsonb)
        FROM (SELECT template_name, count(*) AS sent, count(DISTINCT lower(recipient_email)) AS people, count(*) FILTER (WHERE first_clicked_at IS NOT NULL) AS clicked
              FROM public.email_send_log WHERE status = 'sent' AND created_at > now() - interval '30 days' GROUP BY 1) t),
    'draft_published', (SELECT count(DISTINCT p.id) FROM public.email_send_log l JOIN public.profiles p ON lower(p.email) = lower(l.recipient_email) JOIN public.sits s ON s.user_id = p.id
        WHERE l.template_name = 'sit-draft-reminder' AND l.status = 'sent' AND l.created_at > now() - interval '30 days' AND s.published_at BETWEEN l.created_at AND l.created_at + interval '7 days'),
    'paused', (SELECT coalesce(jsonb_agg(jsonb_build_object('id', id, 'subject', subject, 'at', created_at) ORDER BY created_at), '[]'::jsonb) FROM public.mass_emails WHERE status = 'paused'),
    'big', (SELECT coalesce(jsonb_agg(to_jsonb(b) ORDER BY b.at DESC), '[]'::jsonb) FROM (
        SELECT m.subject, min(m.filters->>'template_name') AS template, max(m.created_at) AS at, sum(c.sent) AS sent, sum(c.clicked) AS clicked
        FROM public.mass_emails m CROSS JOIN LATERAL (SELECT count(*) FILTER (WHERE s.status NOT IN ('skipped', 'failed')) AS sent, count(*) FILTER (WHERE s.first_clicked_at IS NOT NULL) AS clicked FROM public.mass_email_sends s WHERE s.mass_email_id = m.id) c
        WHERE m.segment = 'tous' AND m.created_at > now() - interval '120 days'
        GROUP BY m.subject HAVING sum(c.sent) >= 300 ORDER BY max(m.created_at) DESC LIMIT 3) b),
    'survey_done', (SELECT count(*) FROM public.member_survey_runs WHERE completed_at IS NOT NULL),
    'journeys', (SELECT count(*) FROM public.nurturing_sequences WHERE active),
    'blocked', (SELECT jsonb_build_object('total', count(*), 'deleted', count(*) FILTER (WHERE reason = 'account_deleted')) FROM public.suppressed_emails)
  );
END $$;

DO $$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['email_bounce_streak(text)', 'email_retry_now(uuid,text)', 'retry_full_mailboxes()', 'recipients_recent_emails(text[])', 'sync_profile_email()'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon, authenticated', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO service_role', f);
  END LOOP;
  FOREACH f IN ARRAY ARRAY['my_email_status()', 'retry_my_email()', 'admin_retry_member_email(uuid)', 'admin_emails_overview()'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
  IF EXISTS (SELECT 1 FROM pg_namespace WHERE nspname = 'cron') THEN
    PERFORM cron.schedule('retry-full-mailboxes', '27 3 * * *', 'SELECT public.retry_full_mailboxes()');
  END IF;
END $$;
