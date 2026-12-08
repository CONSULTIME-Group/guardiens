-- Lot VAC1 (8 décembre 2026) : nettoyage automatique plus fréquent des
-- tables qui reçoivent surtout des ajouts.
-- Repère : vac1_autovacuum_insertion.
--
-- Pourquoi : 5 dossiers d'erreurs du 30/11 au 08/12/2026, dont 4 en 500
-- avec le code 57014 (délai de 8 s du rôle authenticated dépassé) :
-- admin_work_list, get_dashboard_movement, notifications,
-- admin_analytics_event_counts. pg_stat_statements au 08/12 :
-- admin_site_health 3,4 à 4,5 s en moyenne, 7,6 s au plus ; admin_work_list
-- 7,2 s au plus. Cause : tables d'événements jamais nettoyées par
-- l'autovacuum (analytics_events, 508 000 lignes, dernier passage le 12/10 ;
-- user_journeys le 20/07 ; journey_step_log le 26/09). Visibility map
-- périmée : les parcours d'index vont lire le tas sur disque. Mesure du
-- 08/12 sur le comptage des pages vues de 9 jours : 720 ms avant un VACUUM
-- manuel, 2,4 ms après ; admin_work_list 442 ms dans le navigateur.
--
-- Le VACUUM manuel du 08/12 ne règle pas la cause. Réglage par table :
-- passage après 2 % de lignes ajoutées (au lieu de 20 %) et analyse après
-- 2 % de lignes modifiées (au lieu de 10 %). Aucune donnée modifiée, aucun
-- verrou long (ALTER TABLE SET ne réécrit pas la table).

DO $$
DECLARE
  t text;
BEGIN
  -- vac1_autovacuum_insertion
  FOREACH t IN ARRAY ARRAY[
    'analytics_events', 'user_journeys', 'journey_step_log',
    'prerender_recache_log', 'prerender_mark_decisions', 'cron_run_log',
    'email_send_log', 'email_deferred_queue', 'indexnow_submissions'
  ] LOOP
    IF to_regclass('public.' || t) IS NOT NULL THEN
      EXECUTE format(
        'ALTER TABLE public.%I SET (autovacuum_vacuum_insert_scale_factor = 0.02, autovacuum_analyze_scale_factor = 0.02)',
        t
      );
    END IF;
  END LOOP;
END $$;
