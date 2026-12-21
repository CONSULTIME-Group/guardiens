-- ADM29 (21/12/2026, audit claude/lots/audit-vue-ensemble-admin-21-decembre-2026.md point 3,
-- "oui go" de Jeremie : Essaouira est au Maroc) : la lecture admin_work_list renvoie aussi le
-- pays de chaque annonce citee, pour regrouper en une ligne les annonces hors de France.
-- Le corps part de pg_get_functiondef en production ; seule la liste des champs de 'sits'
-- gagne 'country'. Memes droits, aucune donnee modifiee. Rejouable.
DO $adm29$
DECLARE
  d text := pg_get_functiondef('public.admin_work_list()'::regprocedure);
  v_old constant text := $a$'start_date', si.start_date)), '[]'::jsonb)$a$;
  v_new constant text := $a$'start_date', si.start_date, 'country', si.country)), '[]'::jsonb)$a$;
BEGIN
  IF position($a$'country', si.country$a$ IN d) > 0 THEN
    RETURN;
  END IF;
  IF position(v_old IN d) = 0 THEN
    RAISE EXCEPTION 'ADM29 : liste des champs de sits absente de la forme attendue, migration a reprendre depuis pg_get_functiondef';
  END IF;
  d := replace(d, v_old, v_new);
  IF position($a$'country', si.country$a$ IN d) = 0 THEN
    RAISE EXCEPTION 'ADM29 : le champ country n''a pas ete ajoute';
  END IF;
  EXECUTE d;
END
$adm29$;
