-- Lot BAK1 (13/12/2026, incident « base lente à la publication » du 13/12,
-- doc projet claude/tech/incident-base-publication-13-decembre-2026.md,
-- « ok fais les corrections » de Jérémie). Repère : bak1_sauvegardes_hors_public.
--
-- 1. Les 157 tables de sauvegarde public._backup_* (19 Mo au 13/12/2026)
--    passent dans le schéma backup, fermé aux visiteurs et aux membres. Aucune
--    vue, règle, fonction du schéma public ni publication temps réel ne les
--    cite (relevé du 13/12/2026). Le schéma public ne garde que les tables du
--    site : introspection, types générés et sauvegardes complètes plus légers.
--    Règle pour la suite : toute nouvelle sauvegarde se crée dans backup.
--    Retour arrière d'une donnée : lire backup._backup_<nom>.
-- 2. La purge de l'historique pg_cron (cron.job_run_details, rétention 7 jours)
--    passe de toutes les 2 minutes à toutes les 15 minutes : 720 lancements par
--    jour, chacun écrivant sa propre ligne d'historique (10 % des 7 251 lignes
--    du 12/12), pour environ 5 lignes supprimées par passage. Lot de 5 000
--    inchangé, largement au-dessus des 76 lignes produites en 15 minutes.
--
-- SQL idempotent, rejouable.

CREATE SCHEMA IF NOT EXISTS backup;
REVOKE ALL ON SCHEMA backup FROM PUBLIC;
REVOKE ALL ON SCHEMA backup FROM anon, authenticated;
GRANT USAGE ON SCHEMA backup TO service_role;
COMMENT ON SCHEMA backup IS 'bak1_sauvegardes_hors_public : sauvegardes de données avant correction, fermées au site';

DO $$
DECLARE r record;
BEGIN
  FOR r IN
    SELECT c.relname
      FROM pg_class c
      JOIN pg_namespace n ON n.oid = c.relnamespace
     WHERE n.nspname = 'public' AND c.relkind = 'r' AND c.relname LIKE '\_backup\_%'
  LOOP
    IF to_regclass(format('backup.%I', r.relname)) IS NULL THEN
      EXECUTE format('ALTER TABLE public.%I SET SCHEMA backup', r.relname);
    END IF;
  END LOOP;
END $$;

REVOKE ALL ON ALL TABLES IN SCHEMA backup FROM anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA backup TO service_role;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'purge-cron-run-details') THEN
    PERFORM cron.alter_job(
      (SELECT jobid FROM cron.job WHERE jobname = 'purge-cron-run-details'),
      schedule := '*/15 * * * *'
    );
  END IF;
END $$;
