-- ADM30 (21/12/2026, audit claude/lots/audit-vue-ensemble-admin-21-decembre-2026.md point 5,
-- "ok go" de Jeremie) : un brouillon dont la date de depart est passee n'est plus actionnable
-- (le proprietaire est parti, regle ADM1 : garde commencee, plus aucune action). Jusqu'ici,
-- detect_stale_drafts et auto_resolve_admin_signals attendaient la date de FIN : en base le
-- 21/12, 3 signaux critiques (departs 15/12 et 19/12, fins 03/01 et 05/01) restaient ouverts.
-- Correctif : la date de depart fait foi dans les deux fonctions. Corps partis de
-- pg_get_functiondef en production, memes droits, aucune donnee modifiee directement (la tache
-- horaire admin-signals-auto-resolve-hourly ferme les 3 signaux a son passage). Rejouable.
DO $adm30$
DECLARE
  d text;
  v_old_detect constant text := $a$AND (s.start_date IS NULL OR COALESCE(s.end_date::date, s.start_date::date) >= current_date)$a$;
  v_new_detect constant text := $a$AND (s.start_date IS NULL OR s.start_date::date >= current_date)$a$;
  v_old_resolve constant text := $a$AND si.status = 'draft'
            AND ((si.start_date IS NOT NULL
                  AND COALESCE(si.end_date::date, si.start_date::date) < current_date)$a$;
  v_new_resolve constant text := $a$AND si.status = 'draft'
            AND ((si.start_date IS NOT NULL
                  AND si.start_date::date < current_date)$a$;
BEGIN
  d := pg_get_functiondef('public.detect_stale_drafts()'::regprocedure);
  IF position(v_new_detect IN d) = 0 THEN
    IF position(v_old_detect IN d) = 0 THEN
      RAISE EXCEPTION 'ADM30 : condition de date absente de detect_stale_drafts, migration a reprendre depuis pg_get_functiondef';
    END IF;
    EXECUTE replace(d, v_old_detect, v_new_detect);
  END IF;

  d := pg_get_functiondef('public.auto_resolve_admin_signals()'::regprocedure);
  IF position(v_new_resolve IN d) = 0 THEN
    IF position(v_old_resolve IN d) = 0 THEN
      RAISE EXCEPTION 'ADM30 : regle stale_draft_obsolete absente de auto_resolve_admin_signals, migration a reprendre depuis pg_get_functiondef';
    END IF;
    EXECUTE replace(d, v_old_resolve, v_new_resolve);
  END IF;
END
$adm30$;
