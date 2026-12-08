-- Lot CLE3b (8 décembre 2026) : attribution des quêtes.
-- Repère : cle3b_attribution.
--
-- Pourquoi : recette en compte admin du 08/12 après la migration 0207 (copie
-- Lovable 0124) : keys_my_quests rendait une liste vide et error_logs portait
-- « DELETE requires a WHERE clause » (21000). L'extension safeupdate de
-- Supabase refuse un DELETE sans WHERE, même sur une table temporaire : le
-- vidage de keys_tmp_candidates dans keys_assign_quests porte désormais
-- WHERE true. Corps identique à 0207 pour le reste.

CREATE OR REPLACE FUNCTION public.keys_assign_quests(p_user uuid, p_week date DEFAULT NULL)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  -- cle3_quetes, cle3b_attribution
  v_week date := coalesce(p_week, public.keys_week_start());
  v_rank smallint := 0;
  v_families text[] := '{}';
  v_taken text[] := '{}';
  r record;
BEGIN
  IF EXISTS (SELECT 1 FROM public.keys_member_quests WHERE user_id = p_user AND week_start = v_week) THEN
    RETURN 0;
  END IF;
  -- Deux quêtes de la situation du membre (priorité sous 60), puis une quête à
  -- créer (priorité 60 et plus : lancer, proposer son aide, soirée jeux,
  -- atelier, projet…) qui tourne d'une semaine à l'autre ; s'il manque une
  -- quête, la suivante de la situation complète. Deux quêtes d'une même
  -- famille au plus.
  CREATE TEMP TABLE IF NOT EXISTS keys_tmp_candidates (code text, context jsonb, priority integer, famille text) ON COMMIT DROP;
  DELETE FROM keys_tmp_candidates WHERE true;
  INSERT INTO keys_tmp_candidates
    SELECT c.code, c.context, c.priority, q.famille
    FROM public.keys_quest_candidates(p_user, v_week) c
    JOIN public.keys_quests q ON q.code = c.code;

  -- 1. Situation : deux quêtes au plus.
  FOR r IN SELECT * FROM keys_tmp_candidates WHERE priority < 60 ORDER BY priority LOOP
    EXIT WHEN v_rank >= 2;
    CONTINUE WHEN (SELECT count(*) FROM unnest(v_families) f WHERE f = r.famille) >= 2;
    v_families := v_families || r.famille;
    v_rank := v_rank + 1;
    INSERT INTO public.keys_member_quests (user_id, week_start, quest_code, rank, context)
    VALUES (p_user, v_week, r.code, v_rank, r.context) ON CONFLICT DO NOTHING;
    v_taken := v_taken || r.code;
  END LOOP;

  -- 2. Une quête à créer, qui tourne.
  FOR r IN SELECT * FROM keys_tmp_candidates WHERE priority >= 60
           ORDER BY md5(p_user::text || v_week::text || code) LIMIT 1 LOOP
    v_rank := v_rank + 1;
    INSERT INTO public.keys_member_quests (user_id, week_start, quest_code, rank, context)
    VALUES (p_user, v_week, r.code, v_rank, r.context) ON CONFLICT DO NOTHING;
    v_taken := v_taken || r.code;
  END LOOP;

  -- 3. Complément par la situation.
  FOR r IN SELECT * FROM keys_tmp_candidates WHERE priority < 60 AND NOT (code = ANY (v_taken)) ORDER BY priority LOOP
    EXIT WHEN v_rank >= 3;
    CONTINUE WHEN (SELECT count(*) FROM unnest(v_families) f WHERE f = r.famille) >= 2;
    v_families := v_families || r.famille;
    v_rank := v_rank + 1;
    INSERT INTO public.keys_member_quests (user_id, week_start, quest_code, rank, context)
    VALUES (p_user, v_week, r.code, v_rank, r.context) ON CONFLICT DO NOTHING;
    v_taken := v_taken || r.code;
  END LOOP;
  RETURN v_rank;
END;
$function$;

REVOKE ALL ON FUNCTION public.keys_assign_quests(uuid, date) FROM PUBLIC, anon, authenticated;
