-- Lot RGPD5 : l'effacement d'un compte vide aussi le compte de connexion et les restes en base.
-- Repère : rgpd5_connexion. Les comptes déjà effacés se traitent à part (rgpd5-rattrapage.sql).

CREATE OR REPLACE FUNCTION public.erase_account_leftovers(_user_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  -- rgpd5_connexion
  _identities int := 0;
  _moderation int := 0;
  _push int := 0;
BEGIN
  -- Seul un compte déjà anonymisé passe : un membre actif garde tout.
  IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = _user_id AND account_status = 'deleted') THEN
    RAISE EXCEPTION 'erase_account_leftovers: compte actif ou inconnu';
  END IF;

  -- 1. Compte de connexion : adresse, nom, photo et mot de passe. La date d'effacement reste.
  UPDATE auth.users
     SET raw_user_meta_data = jsonb_build_object('deleted', true,
           'deleted_at', coalesce(raw_user_meta_data ->> 'deleted_at', to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'))),
         raw_app_meta_data = jsonb_build_object('provider', 'email', 'providers', jsonb_build_array('email')),
         encrypted_password = '',
         phone = NULL
   WHERE id = _user_id;

  -- 2. Lien avec Google : le retirer permet aussi une nouvelle inscription par Google.
  DELETE FROM auth.identities WHERE user_id = _user_id AND provider <> 'email';
  GET DIAGNOSTICS _identities = ROW_COUNT;
  UPDATE auth.identities i
     SET identity_data = jsonb_build_object('sub', _user_id::text, 'email', 'deleted+' || _user_id::text || '@guardiens.invalid')
   WHERE i.user_id = _user_id AND i.provider = 'email';

  -- 3. Restes en base : extraits de textes modérés, appareils notifiés, disponibilités, savoir-faire, lieu et photos des besoins.
  DELETE FROM public.moderation_logs WHERE user_id = _user_id;
  GET DIAGNOSTICS _moderation = ROW_COUNT;
  DELETE FROM public.push_subscriptions WHERE user_id = _user_id;
  GET DIAGNOSTICS _push = ROW_COUNT;
  DELETE FROM public.volunteer_availability WHERE user_id = _user_id;
  UPDATE public.profiles SET helps_with = NULL, certifications = NULL WHERE id = _user_id;
  UPDATE public.small_missions SET latitude = NULL, longitude = NULL, photos = '{}' WHERE user_id = _user_id;

  RETURN jsonb_build_object('identities', _identities, 'moderation', _moderation, 'push', _push);
END;
$function$;

REVOKE ALL ON FUNCTION public.erase_account_leftovers(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.erase_account_leftovers(uuid) TO service_role;

-- Purge de nuit existante (RGPD4), complétée par les connexions des comptes effacés.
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

  -- 3. rgpd5_connexion : les connexions d'un compte effacé (adresse IP, appareil) gardées un an, puis retirées.
  DELETE FROM auth.sessions x
   USING auth.users u
   WHERE x.user_id = u.id
     AND u.raw_user_meta_data ->> 'deleted' = 'true'
     AND (u.raw_user_meta_data ->> 'deleted_at')::timestamptz < v_limit
     AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = u.id AND p.account_status = 'deleted');
  RETURN v_count;
END;
$function$;

