-- Lot BAK2 (13/12/2026, suite de l'incident « base lente à la publication »,
-- doc projet claude/tech/incident-base-publication-13-decembre-2026.md,
-- « oui ok » de Jérémie à la purge à 90 jours). Repère : bak2_purge_journal_taches.
--
-- public.cron_run_log gardait tout depuis le 12/07/2026 : 71 780 lignes, 52 Mo,
-- environ 750 lignes par jour, aucune purge (relevé du 13/12/2026, 19 993 lignes
-- de plus de 90 jours). Lecteurs relevés : admin_cron_health (7 jours au plus),
-- admin_site_health (1 mois au plus), auto_resolve_admin_signals (7 jours),
-- check_content_quality (14 jours), auto_create_city_guides (7 jours), et les
-- lectures « dernier passage » du site et des fonctions serveur (tri par
-- started_at décroissant). Aucun ne remonte au-delà d'un mois.
--
-- purge_cron_run_log supprime les lignes de plus de 90 jours, par lots, en
-- gardant toujours la dernière ligne de chaque tâche, même ancienne : une tâche
-- rare ou arrêtée garde sa date de dernier passage (3 tâches sur 81 n'ont plus
-- tourné depuis 90 jours au 13/12). Fonction SECURITY DEFINER fermée à tous les
-- rôles du site, lancée chaque nuit à 3 h 37 UTC par run_logged_cron.
--
-- SQL idempotent, rejouable.

CREATE OR REPLACE FUNCTION public.purge_cron_run_log(
  p_batch integer DEFAULT 20000,
  p_retention interval DEFAULT interval '90 days'
)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE v_deleted integer;
BEGIN
  DELETE FROM public.cron_run_log
   WHERE id IN (
     SELECT l.id
       FROM public.cron_run_log l
      WHERE l.started_at < now() - p_retention
        AND EXISTS (
          SELECT 1 FROM public.cron_run_log r
           WHERE r.edge_name = l.edge_name AND r.started_at > l.started_at
        )
      ORDER BY l.started_at
      LIMIT greatest(coalesce(p_batch, 0), 0)
   );
  GET DIAGNOSTICS v_deleted = ROW_COUNT;
  RETURN v_deleted;
END;
$function$;

COMMENT ON FUNCTION public.purge_cron_run_log(integer, interval) IS
  'bak2_purge_journal_taches : purge de cron_run_log au-delà de 90 jours, dernière ligne de chaque tâche gardée';

REVOKE ALL ON FUNCTION public.purge_cron_run_log(integer, interval) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.purge_cron_run_log(integer, interval) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.purge_cron_run_log(integer, interval) TO service_role;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'purge-cron-run-log-daily') THEN
    PERFORM cron.unschedule('purge-cron-run-log-daily');
  END IF;
  PERFORM cron.schedule(
    'purge-cron-run-log-daily',
    '37 3 * * *',
    $cmd$SELECT public.run_logged_cron('purge-cron-run-log-daily', 'SELECT public.purge_cron_run_log(20000, interval ''90 days'');', 0);$cmd$
  );
END $$;
