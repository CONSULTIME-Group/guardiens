-- ADM22 (21/12/2026, audit claude/lots/audit-vue-ensemble-admin-21-decembre-2026.md point 1,
-- "go tout" de Jeremie) : la tache nudge-suspicious-accounts a ete retiree le 08/12
-- (lot SUSP1, migration 0199, cron.unschedule), mais admin_cron_health la suivait
-- encore (240 minutes) : le voyant "Taches planifiees" restait rouge en permanence et
-- la ligne "Verifier les taches planifiees" revenait chaque jour.
-- Le corps de la fonction part de pg_get_functiondef en production ; seule la ligne
-- de la tache retiree disparait de la liste suivie. Memes droits. Aucune donnee
-- modifiee. Rejouable (repere adm22_cron_suspects_retire en commentaire de fonction).
DO $adm22$
DECLARE
  d text := pg_get_functiondef('public.admin_cron_health()'::regprocedure);
  v_line constant text := $a$      ('nudge-suspicious-accounts', 240, 'Détection comptes suspects'),$a$;
BEGIN
  IF position('nudge-suspicious-accounts' IN d) = 0 THEN
    RETURN;
  END IF;
  IF position(v_line || E'\n' IN d) = 0 THEN
    RAISE EXCEPTION 'ADM22 : ligne de nudge-suspicious-accounts absente de la forme attendue, migration a reprendre depuis pg_get_functiondef';
  END IF;
  d := replace(d, v_line || E'\n', '');
  IF position('nudge-suspicious-accounts' IN d) > 0 THEN
    RAISE EXCEPTION 'ADM22 : nudge-suspicious-accounts figure encore dans admin_cron_health (delai de grace ?)';
  END IF;
  EXECUTE d;
END
$adm22$;
