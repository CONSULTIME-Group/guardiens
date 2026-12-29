-- Lot ACC1 (29/12/2026, maquettes https://claude.ai/artifact/JaTJD73wvQ1fkhzKRBZgtH, « ok go tout » de Jérémie) :
-- le nouvel accueil des membres et le seuil de candidature à 30 %. Rejouable. Repère : acc1_accueil.
-- L'interrupteur arrival_v3 est créé ÉTEINT : rien ne change pour les membres tant qu'il l'est,
-- sauf le seuil de candidature (partie 4), qui prend effet dès l'application.

-- 1. L'interrupteur du nouvel accueil.
INSERT INTO public.feature_flags(key, enabled, description)
  VALUES ('arrival_v3', false, 'Nouvel accueil : le compte d''abord, un seul parcours, puis une proposition tirée des goûts.')
  ON CONFLICT (key) DO NOTHING;

-- 2. Les réponses de l'accueil. Une ligne par membre, lue et écrite par lui seul.
--    answered_at garde la date de chaque réponse : une réponse choisie se distingue d'une valeur par défaut.
CREATE TABLE IF NOT EXISTS public.member_welcome (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  wishes text[] NOT NULL DEFAULT '{}',
  travel_mode text,
  outing_km integer,
  dream_place text,
  tastes jsonb NOT NULL DEFAULT '{}'::jsonb,
  home_when_away text,
  proposals boolean NOT NULL DEFAULT true,
  answered_at jsonb NOT NULL DEFAULT '{}'::jsonb,
  finished_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT member_welcome_wishes CHECK (wishes <@ ARRAY['garder', 'confier', 'sortir', 'service', 'aventure']),
  CONSTRAINT member_welcome_travel CHECK (travel_mode IS NULL OR travel_mode IN ('voiture', 'transports', 'velo', 'pied')),
  CONSTRAINT member_welcome_km CHECK (outing_km IS NULL OR outing_km BETWEEN 1 AND 200),
  CONSTRAINT member_welcome_dream CHECK (dream_place IS NULL OR dream_place IN ('region:FR-ARA','region:FR-BFC','region:FR-BRE','region:FR-CVL','region:FR-COR','region:FR-GES','region:FR-HDF','region:FR-IDF','region:FR-NOR','region:FR-NAQ','region:FR-OCC','region:FR-PDL','region:FR-PAC','outremer','europe','monde')),
  CONSTRAINT member_welcome_home CHECK (home_when_away IS NULL OR home_when_away IN ('vide', 'quelquun', 'depend')),
  CONSTRAINT member_welcome_json CHECK (jsonb_typeof(tastes) = 'object' AND jsonb_typeof(answered_at) = 'object' AND length(tastes::text) <= 6000 AND length(answered_at::text) <= 2000)
);
ALTER TABLE public.member_welcome ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.member_welcome FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.member_welcome TO authenticated;
GRANT ALL ON public.member_welcome TO service_role;
DROP POLICY IF EXISTS member_welcome_own_read ON public.member_welcome;
CREATE POLICY member_welcome_own_read ON public.member_welcome FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS member_welcome_own_insert ON public.member_welcome;
CREATE POLICY member_welcome_own_insert ON public.member_welcome FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS member_welcome_own_update ON public.member_welcome;
CREATE POLICY member_welcome_own_update ON public.member_welcome FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 2 bis. Ce qui se voit sur la fiche (Jérémie, 29/12/2026, 20 h 54) : ce qui tente, le transport, la région rêvée.
--    Trois réponses et rien d'autre : la distance, le détail des goûts et « personne ne reste chez moi » ne sortent jamais.
CREATE OR REPLACE FUNCTION public.public_member_wishes(p_user_id uuid)
RETURNS TABLE(wishes text[], travel_mode text, dream_place text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $$
  -- acc1_accueil
  SELECT w.wishes, w.travel_mode, w.dream_place FROM public.member_welcome w
    JOIN public.profiles p ON p.id = w.user_id
   WHERE w.user_id = p_user_id AND coalesce(p.account_status, 'active') = 'active'
$$;
DO $$
BEGIN
  REVOKE ALL ON FUNCTION public.public_member_wishes(uuid) FROM PUBLIC;
  GRANT EXECUTE ON FUNCTION public.public_member_wishes(uuid) TO anon, authenticated, service_role;
END $$;

-- 3. Combien de membres aiment la même chose à 30 km. Un nombre seulement, et jamais sous dix.
CREATE OR REPLACE FUNCTION public.members_sharing_taste(p_tastes text[], p_km integer DEFAULT 30)
RETURNS integer LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $$
-- acc1_accueil
DECLARE m record; n integer; k integer := least(greatest(coalesce(p_km, 30), 30), 50);
BEGIN
  IF auth.uid() IS NULL OR coalesce(cardinality(p_tastes), 0) = 0 OR cardinality(p_tastes) > 12 THEN RETURN NULL; END IF;
  SELECT latitude, longitude INTO m FROM public.profiles WHERE id = auth.uid();
  IF m.latitude IS NULL OR m.longitude IS NULL THEN RETURN NULL; END IF;
  SELECT count(*) INTO n FROM public.profiles p
    LEFT JOIN public.sitter_profiles s ON s.user_id = p.id
    LEFT JOIN public.owner_profiles o ON o.user_id = p.id
   WHERE p.id <> auth.uid() AND coalesce(p.account_status, 'active') = 'active'
     AND p.latitude BETWEEN m.latitude - 0.6 AND m.latitude + 0.6 AND p.longitude IS NOT NULL
     AND (s.interests && p_tastes OR o.interests && p_tastes)
     AND public.outing_distance_km(p.latitude::numeric, p.longitude::numeric, m.latitude::numeric, m.longitude::numeric) <= k
     AND NOT public.has_role(p.id, 'admin'::public.app_role);
  RETURN CASE WHEN n >= 10 THEN n END;
END $$;
DO $$
BEGIN
  REVOKE ALL ON FUNCTION public.members_sharing_taste(text[], integer) FROM PUBLIC, anon;
  GRANT EXECUTE ON FUNCTION public.members_sharing_taste(text[], integer) TO authenticated, service_role;
END $$;

-- 4. Candidater à partir de 30 % (« ok, à 30 % », 29/12/2026), au lieu de 40.
CREATE OR REPLACE FUNCTION public.application_completion_allowed(p_completion integer)
RETURNS boolean LANGUAGE sql IMMUTABLE SET search_path TO 'public' AS $function$
  -- acc1_accueil
  SELECT coalesce(p_completion, 0) >= 30
$function$;

CREATE OR REPLACE FUNCTION public.guard_application_min_completion()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
-- acc1_accueil
DECLARE v_completion integer;
BEGIN
  SELECT profile_completion INTO v_completion FROM public.profiles WHERE id = NEW.sitter_id;
  IF NOT public.application_completion_allowed(v_completion) THEN
    RAISE EXCEPTION 'PROFILE_INCOMPLETE: complétez votre profil (30 %% minimum) pour candidater'
      USING ERRCODE = 'P0001';
  END IF;
  RETURN NEW;
END $function$;

-- Les animaux déjà gardés se lisent dès que le gardien peut candidater.
ALTER POLICY "Past animals readable for public sitter profiles" ON public.past_animals
  USING (EXISTS (SELECT 1 FROM public.sitter_profiles s JOIN public.profiles p ON p.id = s.user_id
    WHERE s.id = past_animals.sitter_profile_id AND (s.user_id = auth.uid() OR p.profile_completion >= 30)));

-- 5. L'effacement d'un compte emporte ses réponses (corps de env1, complété).
CREATE OR REPLACE FUNCTION public.erase_account_leftovers(_user_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  -- rgpd5_connexion, rgpd6_mesure, env1_envies, acc1_accueil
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

  -- 6. acc1_accueil : les réponses données à l'accueil.
  DELETE FROM public.member_welcome WHERE user_id = _user_id;

  RETURN jsonb_build_object('identities', _identities, 'moderation', _moderation, 'push', _push, 'mesure', _mesure);
END;
$function$;
