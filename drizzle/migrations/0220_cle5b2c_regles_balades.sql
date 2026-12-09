-- Lot CLE5b2c (09/12/2026, « oui c'est mieux à la publication », règles de
-- publication, « ok go enchaîne » de Jérémie).
-- 1. Règles d'une balade de membre, à l'envoi comme à la publication
--    (déclencheur walks_member_rules) : nom de 6 signes, texte de 150 signes
--    et 25 mots de deux lettres au moins, distance et parcours renseignés.
-- 2. Quête « Partagez votre balade » faite à la publication : relevé sur une
--    balade publiée dans la semaine, et déclencheur qui valide la quête de la
--    semaine d'envoi quand la relecture passe la semaine suivante.

CREATE OR REPLACE FUNCTION public.walks_member_rules()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $function$
BEGIN
  -- cle5b2c_regles_balades
  -- Un merci ou un retrait ne relit pas les règles : seuls l'envoi, la
  -- publication et une modification du contenu les appliquent.
  IF NEW.kind = 'membre' AND NEW.status IN ('en_relecture', 'publiee')
     AND (TG_OP = 'INSERT' OR NEW.status IS DISTINCT FROM OLD.status OR NEW.name IS DISTINCT FROM OLD.name
          OR NEW.body IS DISTINCT FROM OLD.body OR NEW.distance_band IS DISTINCT FROM OLD.distance_band
          OR NEW.shape IS DISTINCT FROM OLD.shape) THEN
    IF char_length(btrim(coalesce(NEW.name, ''))) < 6 THEN
      RAISE EXCEPTION 'WALK_NAME_REQUIRED' USING ERRCODE = 'P0001';
    END IF;
    IF NEW.distance_band IS NULL OR NEW.shape IS NULL THEN
      RAISE EXCEPTION 'WALK_DETAILS_REQUIRED' USING ERRCODE = 'P0001';
    END IF;
    IF char_length(btrim(NEW.body)) < 150
       OR (SELECT count(*) FROM regexp_matches(NEW.body, '[[:alpha:]]{2,}', 'g')) < 25 THEN
      RAISE EXCEPTION 'WALK_MEMBER_BODY_SHORT' USING ERRCODE = 'P0001';
    END IF;
  END IF;
  RETURN NEW;
END;
$function$;
COMMENT ON FUNCTION public.walks_member_rules() IS 'cle5b2c_regles_balades : règles d''une balade de membre à l''envoi et à la publication';
REVOKE ALL ON FUNCTION public.walks_member_rules() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS walks_member_rules ON public.walks;
CREATE TRIGGER walks_member_rules BEFORE INSERT OR UPDATE ON public.walks
  FOR EACH ROW EXECUTE FUNCTION public.walks_member_rules();

CREATE OR REPLACE FUNCTION public.keys_quest_profile_done(p_user uuid, p_code text, p_week date)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  -- cle5b2b_balades_suite, cle5b2c_regles_balades
  SELECT CASE WHEN p_code = 'partager_balade' THEN EXISTS (
    SELECT 1 FROM public.walks w
    WHERE w.author_id = p_user AND w.kind = 'membre' AND w.status = 'publiee'
      AND w.reviewed_at >= (p_week::timestamp AT TIME ZONE 'Europe/Paris')
      AND w.reviewed_at < ((p_week + 7)::timestamp AT TIME ZONE 'Europe/Paris'))
  ELSE public.keys_quest_profile_done_base(p_user, p_code, p_week) END;
$function$;
REVOKE ALL ON FUNCTION public.keys_quest_profile_done(uuid, text, date) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.keys_walk_quest_on_publish()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  -- cle5b2c_regles_balades
  r record;
BEGIN
  BEGIN
    IF NEW.kind = 'membre' AND NEW.status = 'publiee' AND OLD.status IS DISTINCT FROM 'publiee' THEN
      FOR r IN SELECT mq.id FROM public.keys_member_quests mq
               WHERE mq.user_id = NEW.author_id AND mq.quest_code = 'partager_balade' AND mq.status = 'open'
                 AND mq.week_start >= public.keys_week_start(NEW.created_at) LOOP
        PERFORM public.keys_complete_quest(r.id);
      END LOOP;
    END IF;
  EXCEPTION WHEN OTHERS THEN
    PERFORM public.keys_log_error('keys_walk_quest_on_publish', SQLSTATE, SQLERRM, jsonb_build_object('walk_id', NEW.id));
  END;
  RETURN NULL;
END;
$function$;
REVOKE ALL ON FUNCTION public.keys_walk_quest_on_publish() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS trg_keys_walk_quest ON public.walks;
CREATE TRIGGER trg_keys_walk_quest AFTER UPDATE OF status ON public.walks
  FOR EACH ROW EXECUTE FUNCTION public.keys_walk_quest_on_publish();

UPDATE public.keys_quests
SET why = 'Le parcours que vous aimez faire avec un chien rejoint le guide de votre ville. La quête compte à sa publication.'
WHERE code = 'partager_balade';
