-- Lot ENQ1b (22/12/2026, recette en ligne de ENQ1). Repère : enq1b_nombre_de_membres.
--
-- Constat : l'accueil de l'enquête affichait « membre n° 2 sur 2 144 » quand le
-- hero de l'accueil du site dit 2 102 membres inscrits. member_survey_context
-- comptait toutes les lignes de profiles, get_public_stats écarte les comptes
-- supprimés (account_status = 'deleted').
--
-- member_survey_context compte désormais comme get_public_stats, pour le rang
-- comme pour le total : même chiffre partout sur le site. Rien d'autre ne change.
-- Rejouable.

CREATE OR REPLACE FUNCTION public.member_survey_context(p_survey text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user uuid := auth.uid();
  v_created timestamptz;
  v_role text;
BEGIN
  IF v_user IS NULL THEN
    RAISE EXCEPTION 'AUTH_REQUIRED';
  END IF;
  SELECT created_at, role::text INTO v_created, v_role FROM profiles WHERE id = v_user;
  IF v_created IS NULL THEN
    RETURN jsonb_build_object('open', false);
  END IF;
  RETURN jsonb_build_object(
    'open', member_survey_is_open(p_survey),
    'role', v_role,
    'rank', (SELECT count(*) FROM profiles p
              WHERE p.created_at <= v_created
                AND (p.account_status IS NULL OR p.account_status::text <> 'deleted' OR p.id = v_user)),
    'total', (SELECT count(*) FROM profiles p
               WHERE p.account_status IS NULL OR p.account_status::text <> 'deleted'),
    'answers', COALESCE((
      SELECT jsonb_object_agg(a.question, jsonb_build_object('choice', a.choice, 'other', a.other_text))
      FROM member_survey_answers a
      WHERE a.user_id = v_user AND a.survey = p_survey
    ), '{}'::jsonb),
    'completed_at', (SELECT r.completed_at FROM member_survey_runs r WHERE r.user_id = v_user AND r.survey = p_survey)
  );
END;
$$;

REVOKE ALL ON FUNCTION public.member_survey_context(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.member_survey_context(text) TO authenticated, service_role;
