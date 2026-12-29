-- Lot ENV1 (29/12/2026, maquettes https://claude.ai/artifact/RTWq8PfcRAumzvxupD4jHp, « ok go » de Jérémie) :
-- la lettre du troisième jour demande au propriétaire ce qui lui ferait envie. Réponse sans connexion.
-- Séquence onboarding-owner : J+1 bienvenue, J+3 lettre, J+7 gardiens à proximité. Le J+21 s'arrête.
-- S'applique APRÈS le déploiement de send-transactional-email et evaluate-journeys, et après la
-- publication du site (page /envies et aquarelles de l'email). Rejouable. Repère : env1_envies.

CREATE TABLE IF NOT EXISTS public.member_envies (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  envies text[] NOT NULL,
  word text,
  answered_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT member_envies_choix CHECK (cardinality(envies) BETWEEN 1 AND 4 AND envies <@ ARRAY['coup', 'sortie', 'projet', 'garde']),
  CONSTRAINT member_envies_mot CHECK (word IS NULL OR char_length(word) <= 300)
);
-- Le jeton lui-même n'est jamais gardé : seule son empreinte l'est.
CREATE TABLE IF NOT EXISTS public.envies_tokens (
  token_hash text PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS envies_tokens_user_idx ON public.envies_tokens(user_id);

ALTER TABLE public.member_envies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.envies_tokens ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.member_envies, public.envies_tokens FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.member_envies TO authenticated;
GRANT ALL ON public.member_envies, public.envies_tokens TO service_role;
DROP POLICY IF EXISTS member_envies_team ON public.member_envies;
CREATE POLICY member_envies_team ON public.member_envies FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role));

-- 1. Le jeton d'une lettre, créé au moment de l'envoi. Valable 60 jours.
CREATE OR REPLACE FUNCTION public.envies_token(p_user uuid)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $$
-- env1_envies
DECLARE t text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
BEGIN
  DELETE FROM public.envies_tokens WHERE created_at < now() - interval '60 days';
  INSERT INTO public.envies_tokens(token_hash, user_id) VALUES (encode(sha256(convert_to(t, 'UTF8')), 'hex'), p_user);
  RETURN t;
END $$;

-- 2. La page de réponse : sans choix, elle lit ; avec un choix, elle enregistre. Une ligne par membre.
CREATE OR REPLACE FUNCTION public.mes_envies(p_token text, p_envies text[] DEFAULT NULL, p_word text DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $$
-- env1_envies
DECLARE
  m record;
  r record;
  v_envies text[];
BEGIN
  IF p_token IS NULL OR p_token !~ '^[0-9a-f]{64}$' THEN RETURN jsonb_build_object('state', 'invalid'); END IF;
  SELECT p.id, p.first_name, p.city, p.latitude, p.longitude INTO m
    FROM public.envies_tokens t JOIN public.profiles p ON p.id = t.user_id
    WHERE t.token_hash = encode(sha256(convert_to(p_token, 'UTF8')), 'hex')
      AND t.created_at > now() - interval '60 days' AND coalesce(p.account_status, 'active') = 'active';
  IF m.id IS NULL THEN RETURN jsonb_build_object('state', 'invalid'); END IF;

  IF p_envies IS NOT NULL THEN
    SELECT array_agg(DISTINCT e ORDER BY e) INTO v_envies FROM unnest(p_envies) e
      WHERE e IN ('coup', 'sortie', 'projet', 'garde');
    IF v_envies IS NULL THEN RETURN jsonb_build_object('state', 'empty'); END IF;
    INSERT INTO public.member_envies(user_id, envies, word)
      VALUES (m.id, v_envies, NULLIF(btrim(left(coalesce(p_word, ''), 300)), ''))
      ON CONFLICT (user_id) DO UPDATE SET envies = excluded.envies, word = excluded.word, answered_at = now();
  END IF;

  SELECT e.envies, e.word INTO r FROM public.member_envies e WHERE e.user_id = m.id;
  RETURN jsonb_build_object(
    'state', CASE WHEN p_envies IS NULL THEN 'open' ELSE 'saved' END,
    'first_name', m.first_name,
    'city', m.city,
    'envies', coalesce(to_jsonb(r.envies), '[]'::jsonb),
    'word', r.word,
    -- Une sortie ouverte à moins de 30 km, et l'alerte « nouvelle sortie » du membre.
    'outing_near', EXISTS (SELECT 1 FROM public.outings o
      WHERE o.status = 'open' AND o.hidden_at IS NULL AND o.starts_at > now() AND o.place_kind <> 'online'
        AND o.latitude IS NOT NULL AND m.latitude IS NOT NULL
        AND public.outing_distance_km(o.latitude, o.longitude, m.latitude::numeric, m.longitude::numeric) <= 30),
    'outing_alert', coalesce((SELECT a.enabled FROM public.outing_alert_preferences a WHERE a.user_id = m.id), true)
  );
END $$;

-- 3. L'écran de l'équipe : une ligne par réponse, comptes de l'équipe et comptes fermés à part.
CREATE OR REPLACE FUNCTION public.admin_member_envies(p_days integer DEFAULT 30)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $$
-- env1_envies
DECLARE v_since timestamptz := now() - make_interval(days => greatest(1, least(coalesce(p_days, 30), 365)));
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'ADMIN_ONLY' USING ERRCODE = '42501';
  END IF;
  RETURN jsonb_build_object(
    'sent', (SELECT count(DISTINCT lower(l.recipient_email)) FROM public.email_send_log l
      WHERE l.template_name = 'owner-envies-j3' AND l.status = 'sent' AND l.created_at >= v_since),
    'rows', coalesce((SELECT jsonb_agg(jsonb_build_object(
        'id', p.id, 'first_name', p.first_name, 'city', p.city,
        'lat', round(p.latitude::numeric, 2), 'lng', round(p.longitude::numeric, 2),
        'envies', to_jsonb(e.envies), 'word', e.word, 'answered_at', e.answered_at) ORDER BY e.answered_at DESC)
      FROM public.member_envies e JOIN public.profiles p ON p.id = e.user_id
      WHERE e.answered_at >= v_since AND coalesce(p.account_status, 'active') = 'active'
        AND NOT public.has_role(p.id, 'admin'::public.app_role)), '[]'::jsonb),
    'outings', coalesce((SELECT jsonb_agg(jsonb_build_object('lat', round(o.latitude::numeric, 2), 'lng', round(o.longitude::numeric, 2)))
      FROM public.outings o WHERE o.status = 'open' AND o.hidden_at IS NULL AND o.starts_at > now() AND o.latitude IS NOT NULL), '[]'::jsonb)
  );
END $$;

DO $$
BEGIN
  REVOKE ALL ON FUNCTION public.envies_token(uuid) FROM PUBLIC, anon, authenticated;
  GRANT EXECUTE ON FUNCTION public.envies_token(uuid) TO service_role;
  -- Ouverte aux visiteurs : la réponse se donne depuis l'email, sans connexion, avec un jeton.
  REVOKE ALL ON FUNCTION public.mes_envies(text, text[], text) FROM PUBLIC;
  GRANT EXECUTE ON FUNCTION public.mes_envies(text, text[], text) TO anon, authenticated, service_role;
  REVOKE ALL ON FUNCTION public.admin_member_envies(integer) FROM PUBLIC, anon;
  GRANT EXECUTE ON FUNCTION public.admin_member_envies(integer) TO authenticated, service_role;
END $$;

-- 4. L'effacement d'un compte emporte sa réponse (corps de 0278 rgpd6, complété).
CREATE OR REPLACE FUNCTION public.erase_account_leftovers(_user_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  -- rgpd5_connexion, rgpd6_mesure, env1_envies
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

  -- 5. env1_envies : la réponse à la lettre du troisième jour et ses liens.
  DELETE FROM public.member_envies WHERE user_id = _user_id;
  DELETE FROM public.envies_tokens WHERE user_id = _user_id;

  RETURN jsonb_build_object('identities', _identities, 'moderation', _moderation, 'push', _push, 'mesure', _mesure);
END;
$function$;

REVOKE ALL ON FUNCTION public.erase_account_leftovers(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.erase_account_leftovers(uuid) TO service_role;

-- 5. La séquence du propriétaire. Un parcours qui attendait le J+21 a déjà reçu « gardiens à
-- proximité » : le moteur saute l'étape (déjà envoyé) et le parcours se termine, sans email.
UPDATE public.nurturing_steps st
   SET template_name = v.template_name, delay_hours = v.delay_hours
  FROM public.nurturing_sequences s, (VALUES (2, 72, 'owner-envies-j3'), (3, 168, 'owner-no-sit-j3')) AS v(step_order, delay_hours, template_name)
 WHERE s.key = 'onboarding-owner' AND st.sequence_id = s.id AND st.step_order = v.step_order
   AND (st.template_name, st.delay_hours) IS DISTINCT FROM (v.template_name, v.delay_hours);
