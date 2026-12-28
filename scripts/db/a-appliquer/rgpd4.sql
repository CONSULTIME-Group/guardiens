-- Lot RGPD4 (24/12/2026) : l'adresse d'un compte effacé reste un an, puis disparaît.
-- Elle vit encore à deux endroits après un effacement : account_deletion_requests
-- (preuve de la demande) et suppressed_emails (plus aucun email envoyé). Un an
-- après le traitement, l'adresse et la note libre sont retirées ; restent la date
-- de la demande, la date de traitement et son origine. Repère : rgpd4_preuve_un_an.

CREATE OR REPLACE FUNCTION public.purge_erasure_proofs(p_retention interval DEFAULT interval '1 year')
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_count integer;
  v_limit timestamptz;
BEGIN
  -- rgpd4_preuve_un_an : jamais moins d'un an, même si l'appel le demande.
  v_limit := now() - greatest(coalesce(p_retention, interval '1 year'), interval '1 year');

  -- 1. Liste de blocage. Gardée si la personne est revenue avec cette adresse,
  --    ou si une demande plus récente ou en cours la concerne.
  DELETE FROM public.suppressed_emails s
   WHERE ((s.reason = 'account_deleted' AND s.created_at < v_limit)
          OR EXISTS (SELECT 1 FROM public.account_deletion_requests r
                      WHERE lower(btrim(r.requester_email)) = lower(btrim(s.email))
                        AND r.status = 'completed'
                        AND coalesce(r.processed_at, r.requested_at) < v_limit))
     AND NOT EXISTS (SELECT 1 FROM public.account_deletion_requests r
                      WHERE lower(btrim(r.requester_email)) = lower(btrim(s.email))
                        AND (r.status = 'pending' OR coalesce(r.processed_at, r.cancelled_at, r.requested_at) >= v_limit))
     AND NOT EXISTS (SELECT 1 FROM public.profiles p
                      WHERE lower(btrim(p.email)) = lower(btrim(s.email))
                        AND p.account_status IS DISTINCT FROM 'deleted');

  -- 2. Preuve : l'adresse et la note s'effacent, les dates restent.
  UPDATE public.account_deletion_requests r
     SET requester_email = NULL, notes = NULL
   WHERE r.status <> 'pending'
     AND coalesce(r.processed_at, r.cancelled_at, r.requested_at) < v_limit
     AND (r.requester_email IS NOT NULL OR r.notes IS NOT NULL);
  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END;
$function$;

COMMENT ON FUNCTION public.purge_erasure_proofs(interval) IS
  'rgpd4_preuve_un_an : un an après un effacement, retire l''adresse et la note de la demande et de la liste de blocage';
REVOKE ALL ON FUNCTION public.purge_erasure_proofs(interval) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.purge_erasure_proofs(interval) TO service_role;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'purge-erasure-proofs-daily') THEN
    PERFORM cron.unschedule('purge-erasure-proofs-daily');
  END IF;
  PERFORM cron.schedule(
    'purge-erasure-proofs-daily',
    '43 3 * * *',
    $cmd$SELECT public.run_logged_cron('purge-erasure-proofs-daily', 'SELECT public.purge_erasure_proofs(interval ''1 year'');', 0);$cmd$
  );
END $$;

-- Politique de confidentialité, version 9 : durée de conservation de cette preuve.
INSERT INTO public.legal_document_versions (document, version, published_on, effective_on, requires_reaccept)
VALUES ('privacy', '9', '2026-12-24', '2026-12-24', false)
ON CONFLICT DO NOTHING;
