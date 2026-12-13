-- Lot CLE12c (13/12/2026, audit claude/lots/audit-centre-recompenses-13-decembre-2026.md,
-- point B8, « Ok go » de Jérémie). Repère : cle12c_gestes_semaine.
--
-- Un seul vocabulaire dans le centre de récompenses : « geste de la semaine »
-- (lot CLE12b côté site). Trois textes vivaient encore en base avec le mot
-- « quête » : la notification de la cloche, la condition de la carte
-- « Le calendrier » et le libellé du geste quete_terminee au barème.
--
-- keys_notify_on_ledger est reprise mot pour mot de la production (relevé du
-- 13/12/2026, md5 a06ea16e8479ac42575573a837de8965), avec deux chaînes changées :
-- le titre et le texte de la notification keys_quest. Codes, types de
-- notification, droits et déclencheur inchangés. Aucune notification keys_quest
-- n'existe en base (drapeau keys_enabled fermé) : rien à reprendre.
--
-- SQL idempotent, rejouable.

CREATE OR REPLACE FUNCTION public.keys_notify_on_ledger()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  -- cle7_lancement
  -- cle12c_gestes_semaine
  v_level integer;
  v_known integer;
BEGIN
  BEGIN
    IF NEW.action_code = 'quete_terminee' THEN
      PERFORM public.keys_notify(NEW.user_id, 'keys_quest', 'Geste de la semaine réalisé : +' || NEW.points || ' points',
        'Votre geste de la semaine est fait.', '/recompenses');
    END IF;

    SELECT g.level INTO v_level FROM public.keys_grade_stats g WHERE g.user_id = NEW.user_id;
    SELECT s.notified_level INTO v_known FROM public.keys_member_settings s WHERE s.user_id = NEW.user_id;
    IF v_level IS NOT NULL AND v_level > coalesce(v_known, 1) THEN
      INSERT INTO public.keys_member_settings (user_id, notified_level) VALUES (NEW.user_id, v_level)
      ON CONFLICT (user_id) DO UPDATE SET notified_level = EXCLUDED.notified_level;
      IF v_level >= 2 THEN
        PERFORM public.keys_notify(NEW.user_id, 'keys_grade', 'Vous voilà ' || public.keys_grade_title(v_level),
          'La clé est à vous. Elle s''affiche sur votre profil.', '/recompenses');
      END IF;
    END IF;
  EXCEPTION WHEN OTHERS THEN
    PERFORM public.keys_log_error('notify_ledger', SQLSTATE, SQLERRM, jsonb_build_object('ledger_id', NEW.id));
  END;
  RETURN NULL;
END;
$function$;

UPDATE public.keys_cards
   SET condition_text = '4 semaines d''affilée avec un geste de la semaine', updated_at = now()
 WHERE code = 'calendrier' AND condition_text IS DISTINCT FROM '4 semaines d''affilée avec un geste de la semaine';

UPDATE public.keys_actions
   SET libelle = 'Geste de la semaine réalisé', updated_at = now()
 WHERE code = 'quete_terminee' AND libelle IS DISTINCT FROM 'Geste de la semaine réalisé';
