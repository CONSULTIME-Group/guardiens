-- RGPD3b (24/12/2026) : l'adresse d'un compte efface disparait partout ou elle ne sert plus.
-- rgpd3b_adresses_restantes. Rejouable.
--
-- 0264 ne lisait que la colonne du destinataire. L'adresse restait dans les cles techniques
-- (email_send_log.metadata, email_deferred_queue), les signaux de l'equipe (admin_signals),
-- admin_message_logs, une cle de campagne, et pour les effacements sans compte.
-- Elle echouait aussi quand un jeton existait deja a l'adresse technique.
-- Restent volontairement : suppressed_emails (blocage) et account_deletion_requests (preuve).
CREATE OR REPLACE FUNCTION public.anonymize_account_email_logs(
  _user_id uuid, _old_email text, _new_email text
) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $fn$
-- rgpd3b_adresses_restantes
DECLARE
  _old text := lower(btrim(_old_email));
  _new text := lower(btrim(_new_email));
  _re text;
BEGIN
  IF _old IS NULL OR _new IS NULL OR _old !~ '^[^@[:space:]]+@[^@[:space:]]+$' OR _old = _new THEN
    RETURN;
  END IF;
  -- L'adresse entiere, jamais un morceau d'une autre (ana@x.fr dans mariana@x.fr ou x.fr.com).
  _re := '(?<![a-z0-9._%+])' || regexp_replace(_old, '([^a-z0-9@_-])', '\\\1', 'g') || '(?![a-z0-9]|\.[a-z0-9])';

  UPDATE public.email_send_log
     SET recipient_email = _new,
         metadata = CASE WHEN metadata::text ~* _re THEN regexp_replace(metadata::text, _re, _new, 'gi')::jsonb ELSE metadata END
   WHERE lower(recipient_email) = _old
      OR (lower(recipient_email) = _new AND metadata::text ~* _re);

  UPDATE public.mass_email_sends SET recipient_email = _new WHERE lower(recipient_email) = _old;
  UPDATE public.mass_emails SET dedupe_key = regexp_replace(dedupe_key, _re, _new, 'gi') WHERE dedupe_key ~* _re;

  -- Un email encore en attente est annule avant d'etre anonymise.
  UPDATE public.email_deferred_queue
     SET status = 'cancelled', last_error = 'compte efface (RGPD3)'
   WHERE lower(recipient_email) = _old AND status = 'pending';
  UPDATE public.email_deferred_queue
     SET recipient_email = _new,
         idempotency_key = regexp_replace(idempotency_key, _re, _new, 'gi'),
         last_error = regexp_replace(last_error, _re, _new, 'gi')
   WHERE lower(recipient_email) = _old
      OR (lower(recipient_email) = _new AND (idempotency_key ~* _re OR last_error ~* _re));

  -- Adresse unique par jeton : le jeton d'origine garde sa date d'usage, le doublon technique part.
  DELETE FROM public.email_unsubscribe_tokens t
   WHERE lower(t.email) = _new
     AND EXISTS (SELECT 1 FROM public.email_unsubscribe_tokens o WHERE lower(o.email) = _old);
  UPDATE public.email_unsubscribe_tokens SET email = _new WHERE lower(email) = _old;

  UPDATE public.error_logs SET user_email = _new WHERE lower(user_email) = _old;
  UPDATE public.email_cap_bypass_log SET recipient_email = _new WHERE lower(recipient_email) = _old;
  UPDATE public.email_idempotency_hits
     SET recipient_email = _new, idempotency_key = regexp_replace(idempotency_key, _re, _new, 'gi')
   WHERE lower(recipient_email) = _old
      OR (lower(recipient_email) = _new AND idempotency_key ~* _re);

  UPDATE public.admin_message_logs SET recipient_email = _new WHERE lower(recipient_email) = _old;
  UPDATE public.admin_signals
     SET metadata = regexp_replace(metadata::text, _re, _new, 'gi')::jsonb
   WHERE metadata::text ~* _re;
END;
$fn$;

REVOKE ALL ON FUNCTION public.anonymize_account_email_logs(uuid, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.anonymize_account_email_logs(uuid, text, text) TO service_role;

-- Rattrapage : comptes effaces, et demandes sans compte. Une adresse redevenue active est laissee.
DO $backfill$
DECLARE r record;
BEGIN
  FOR r IN
    SELECT d.user_id, d.requester_email AS old_email,
           'deleted+' || coalesce(d.user_id, d.id) || '@guardiens.invalid' AS new_email
      FROM public.account_deletion_requests d
      LEFT JOIN public.profiles p ON p.id = d.user_id
     WHERE d.status = 'completed' AND d.requester_email ~ '@'
       AND (d.user_id IS NULL OR p.account_status = 'deleted')
       AND NOT EXISTS (SELECT 1 FROM public.profiles q
                        WHERE lower(q.email) = lower(btrim(d.requester_email)) AND q.account_status IS DISTINCT FROM 'deleted')
  LOOP
    PERFORM public.anonymize_account_email_logs(r.user_id, r.old_email, r.new_email);
  END LOOP;
END
$backfill$;
