-- Lot PAR1 (29/12/2026, maquette et règle validées, « ok go » de Jérémie à 14 h 02) : le parrainage
-- rattache enfin les filleuls et rapporte des points.
-- Constat : 0 ligne dans referrals. Par email, link_referral partait avant la première connexion ;
-- par Google, l'appel était placé après le départ vers Google.
-- 1. Le code voyage dans les métadonnées d'inscription, un déclencheur rattache le filleul.
-- 2. 10 points quand le profil du filleul atteint 60 % (email confirmé), 25 points inchangés ensuite.
-- 3. my_referrals : ce que la page /parrainage montre au parrain.
-- S'applique AVANT la publication du site. Rejouable. Repère : par1_parrainage.

INSERT INTO public.keys_actions (code, famille, libelle, points, points_min, points_max, cap_count, cap_period, is_fact, confirme_par, active) VALUES
  ('parrainage_profil', 'communaute', 'Membre parrainé au profil rempli à 60 %', 10, NULL, NULL, 5, 'year', false, 'système', true)
ON CONFLICT (code) DO NOTHING;

UPDATE public.keys_quests SET completion_actions = array_append(completion_actions, 'parrainage_profil')
WHERE code = 'parrainage' AND NOT ('parrainage_profil' = ANY (completion_actions));

-- Rattachement, réservé à la base. Une seule fois par filleul, jamais à soi-même.
CREATE OR REPLACE FUNCTION public.referral_attach(p_referred uuid, p_code text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $$
DECLARE
  -- par1_parrainage
  v_code text := lower(btrim(coalesce(p_code, '')));
  v_referrer uuid;
  v_created timestamptz;
  v_by uuid;
  v_before text := coalesce(current_setting('app.allow_internal_profile_update', true), 'off');
BEGIN
  IF v_code = '' OR length(v_code) > 40 THEN RETURN jsonb_build_object('ok', false, 'raison', 'code_vide'); END IF;
  SELECT p.created_at, p.referred_by INTO v_created, v_by FROM public.profiles p WHERE p.id = p_referred;
  IF NOT FOUND THEN RETURN jsonb_build_object('ok', false, 'raison', 'compte_inconnu'); END IF;
  IF v_by IS NOT NULL THEN RETURN jsonb_build_object('ok', false, 'raison', 'deja_rattache'); END IF;
  -- Un membre déjà inscrit qui ouvre le lien d'un ami reste un membre déjà inscrit.
  IF v_created < now() - interval '1 day' THEN RETURN jsonb_build_object('ok', false, 'raison', 'compte_ancien'); END IF;
  SELECT p.id INTO v_referrer FROM public.profiles p
    WHERE lower(p.referral_code) = v_code AND p.account_status = 'active' LIMIT 1;
  IF v_referrer IS NULL THEN RETURN jsonb_build_object('ok', false, 'raison', 'code_inconnu'); END IF;
  IF v_referrer = p_referred THEN RETURN jsonb_build_object('ok', false, 'raison', 'auto_parrainage'); END IF;

  PERFORM set_config('app.allow_internal_profile_update', 'on', true);
  UPDATE public.profiles SET referred_by = v_referrer WHERE id = p_referred;
  PERFORM set_config('app.allow_internal_profile_update', v_before, true);

  INSERT INTO public.referrals (referrer_id, referred_id, status) VALUES (v_referrer, p_referred, 'pending')
  ON CONFLICT DO NOTHING;
  IF NOT EXISTS (SELECT 1 FROM public.badge_attributions b
                 WHERE b.badge_id = 'passe_le_mot' AND b.user_id = v_referrer AND b.sit_id IS NULL) THEN
    INSERT INTO public.badge_attributions (badge_id, user_id, giver_id, sit_id, is_manual)
    VALUES ('passe_le_mot', v_referrer, NULL, NULL, false);
  END IF;
  RETURN jsonb_build_object('ok', true);
END $$;
REVOKE ALL ON FUNCTION public.referral_attach(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.referral_attach(uuid, text) TO service_role;

-- Retour de Google : le membre connecté se rattache lui-même.
CREATE OR REPLACE FUNCTION public.link_referral(p_code text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  -- par1_parrainage
  IF auth.uid() IS NULL THEN RETURN jsonb_build_object('ok', false, 'raison', 'non_authentifie'); END IF;
  RETURN public.referral_attach(auth.uid(), p_code);
END $$;

-- Inscription par email : le code arrive avec le compte. Une erreur laisse passer l'inscription.
-- Le nom du déclencheur le place après on_auth_user_created, qui crée le profil.
CREATE OR REPLACE FUNCTION public.referral_on_signup()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $$
BEGIN
  -- par1_parrainage
  BEGIN
    PERFORM public.referral_attach(NEW.id, NEW.raw_user_meta_data ->> 'referral_code');
  EXCEPTION WHEN OTHERS THEN
    BEGIN
      PERFORM public.keys_log_error('referral_on_signup', SQLSTATE, SQLERRM, jsonb_build_object('user_id', NEW.id));
    EXCEPTION WHEN OTHERS THEN NULL;
    END;
  END;
  RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION public.referral_on_signup() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS trg_referral_on_signup ON auth.users;
CREATE TRIGGER trg_referral_on_signup AFTER INSERT ON auth.users
  FOR EACH ROW WHEN (NEW.raw_user_meta_data ->> 'referral_code' IS NOT NULL)
  EXECUTE FUNCTION public.referral_on_signup();

-- Première étape : profil à 60 % et email confirmé.
CREATE OR REPLACE FUNCTION public.keys_referrals_profile(p_origin text DEFAULT 'daily')
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $$
DECLARE
  -- par1_parrainage
  r record;
  v integer := 0;
BEGIN
  FOR r IN SELECT f.referrer_id, f.referred_id
           FROM public.referrals f
           JOIN public.profiles p ON p.id = f.referred_id AND p.account_status = 'active' AND coalesce(p.profile_completion, 0) >= 60
           JOIN auth.users u ON u.id = f.referred_id AND u.email_confirmed_at IS NOT NULL
           WHERE f.referrer_id IS NOT NULL
             AND NOT EXISTS (SELECT 1 FROM public.keys_ledger l WHERE l.user_id = f.referrer_id
                             AND l.source_id = f.referred_id AND l.action_code = 'parrainage_profil')
           ORDER BY f.created_at, f.id LOOP
    v := v + public.keys_award(r.referrer_id, 'parrainage_profil', 'referrals', r.referred_id, now(), NULL, NULL, p_origin);
  END LOOP;
  RETURN v;
END $$;
REVOKE ALL ON FUNCTION public.keys_referrals_profile(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.keys_referrals_profile(text) TO service_role;

CREATE OR REPLACE FUNCTION public.keys_daily()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  -- cle1_registre : faits sans déclencheur et filet des 35 derniers jours.
  -- par1_parrainage : les filleuls au profil rempli.
  PERFORM public.keys_referrals_profile('daily');
  RETURN public.keys_backfill(now() - interval '35 days', 'daily');
END $$;

-- La page Parrainage : le code du membre, ses filleuls (prénom et étape), les points reçus.
CREATE OR REPLACE FUNCTION public.my_referrals()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $$
DECLARE
  -- par1_parrainage
  v_me uuid := auth.uid();
BEGIN
  IF v_me IS NULL THEN RAISE EXCEPTION 'AUTH_REQUIRED'; END IF;
  RETURN jsonb_build_object(
    'code', (SELECT p.referral_code FROM public.profiles p WHERE p.id = v_me),
    'referrals', coalesce((
      SELECT jsonb_agg(jsonb_build_object('first_name', x.first_name, 'step', x.step, 'points', x.points) ORDER BY x.created_at DESC)
      FROM (
        SELECT f.created_at, nullif(btrim(p.first_name), '') AS first_name,
          coalesce((SELECT sum(l.points) FROM public.keys_ledger l WHERE l.user_id = v_me AND l.source_id = f.referred_id
                    AND l.action_code IN ('parrainage', 'parrainage_profil')), 0)::int AS points,
          CASE
            WHEN EXISTS (SELECT 1 FROM public.sits s WHERE s.user_id = f.referred_id AND s.published_at IS NOT NULL)
              OR EXISTS (SELECT 1 FROM public.applications a JOIN public.sits s ON s.id = a.sit_id
                         WHERE a.sitter_id = f.referred_id AND a.status::text = 'accepted' AND s.status::text IN ('completed', 'archived')) THEN 'actif'
            WHEN coalesce(p.profile_completion, 0) >= 60 THEN 'profil'
            ELSE 'inscrit' END AS step
        FROM public.referrals f
        JOIN public.profiles p ON p.id = f.referred_id AND p.account_status = 'active'
        WHERE f.referrer_id = v_me
        ORDER BY f.created_at DESC LIMIT 50) x), '[]'::jsonb));
END $$;
REVOKE ALL ON FUNCTION public.my_referrals() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_referrals() TO authenticated, service_role;
