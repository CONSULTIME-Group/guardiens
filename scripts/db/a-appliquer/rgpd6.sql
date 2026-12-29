-- Lot RGPD6 : la mesure du site est gardée 13 mois, et l'effacement d'un compte coupe son lien avec la mesure.
-- Repère : rgpd6_mesure. Durée validée par Jérémie le 28/12/2026. Les comptes déjà effacés se traitent à part (rgpd6-rattrapage.sql).

CREATE OR REPLACE FUNCTION public.erase_account_leftovers(_user_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  -- rgpd5_connexion, rgpd6_mesure
  _identities int := 0;
  _moderation int := 0;
  _push int := 0;
  _mesure int := 0;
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

  -- 4. rgpd6_mesure : les visites restent comptées, sans lien avec la personne.
  UPDATE public.analytics_events
     SET metadata = metadata - ARRAY['user_id', 'user_id_hint', 'signup_user_id']
   WHERE event_type IN ('onboarding_started', 'onboarding_step_completed', 'onboarding_completed', 'onboarding_dismissed', 'onboarding_abandoned',
                        'affinity_onboarding_abandoned', 'projet_composer_abandoned', 'signup_completed', 'signup_email_confirmed', 'signup_visit_linked', 'user_activated')
     AND _user_id::text IN (metadata ->> 'user_id', metadata ->> 'user_id_hint', metadata ->> 'signup_user_id');
  UPDATE public.analytics_events SET user_id = NULL WHERE user_id = _user_id;
  GET DIAGNOSTICS _mesure = ROW_COUNT;
  UPDATE public.email_campaign_events SET user_id = NULL WHERE user_id = _user_id;

  RETURN jsonb_build_object('identities', _identities, 'moderation', _moderation, 'push', _push, 'mesure', _mesure);
END;
$function$;

REVOKE ALL ON FUNCTION public.erase_account_leftovers(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.erase_account_leftovers(uuid) TO service_role;

-- Purge de nuit, par paquets. Jamais moins de 13 mois, même si l'appel le demande.
CREATE OR REPLACE FUNCTION public.purge_analytics_events(p_batch integer DEFAULT 20000, p_retention interval DEFAULT interval '13 months')
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  -- rgpd6_mesure
  v_limit timestamptz := now() - greatest(coalesce(p_retention, interval '13 months'), interval '13 months');
  v_batch integer := greatest(coalesce(p_batch, 0), 0);
  v_events integer;
  v_clicks integer;
BEGIN
  DELETE FROM public.analytics_events
   WHERE id IN (SELECT e.id FROM public.analytics_events e WHERE e.created_at < v_limit ORDER BY e.created_at LIMIT v_batch);
  GET DIAGNOSTICS v_events = ROW_COUNT;
  DELETE FROM public.email_campaign_events
   WHERE id IN (SELECT c.id FROM public.email_campaign_events c WHERE c.created_at < v_limit ORDER BY c.created_at LIMIT v_batch);
  GET DIAGNOSTICS v_clicks = ROW_COUNT;
  RETURN v_events + v_clicks;
END;
$function$;

REVOKE ALL ON FUNCTION public.purge_analytics_events(integer, interval) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.purge_analytics_events(integer, interval) TO service_role;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'purge-analytics-events-daily') THEN
    PERFORM cron.unschedule('purge-analytics-events-daily');
  END IF;
  PERFORM cron.schedule(
    'purge-analytics-events-daily',
    '49 3 * * *',
    $cmd$SELECT public.run_logged_cron('purge-analytics-events-daily', 'SELECT public.purge_analytics_events(20000, interval ''13 months'');', 0);$cmd$
  );
END $$;

-- Politique de confidentialité, version 10. Dates provisoires, à fixer le jour de la publication (30 jours de préavis).
INSERT INTO public.legal_document_versions (document, version, published_on, effective_on, requires_reaccept)
VALUES ('privacy', '10', '2027-01-04', '2027-02-03', false)
ON CONFLICT DO NOTHING;
