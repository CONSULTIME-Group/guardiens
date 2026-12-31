-- Lot VAC2 (31/12/2026) : la table des réponses de pg_net se nettoie chaque heure.
-- Repère : vac2_nettoyage_reponses_pg_net. Rejouable. Aucune donnée du site modifiée.
--
-- Pourquoi : net._http_response pesait 890 Mo le 13/12 (panne de la base), 1 Mo après un
-- VACUUM FULL, 149 Mo le 31/12, pour 1 505 lignes. pg_net 0.20.0 y écrit et y efface depuis un
-- processus de fond qui ne transmet pas ses compteurs : l'autovacuum voit une table sans
-- mouvement et n'y passe jamais (0 passage, 0 ligne comptée depuis le 13/12). Les lignes effacées
-- ne sont donc jamais réutilisées. Corrigé en amont dans pg_net 0.20.3 (supabase/pg_net #254),
-- version que l'instance ne propose pas encore. Tâche à retirer une fois cette version en place.
--
-- VACUUM simple, jamais FULL : lectures et écritures continuent pendant le passage.
-- Pas de run_logged_cron : VACUUM refuse de tourner dans une fonction. Le résultat de chaque
-- passage se lit dans cron.job_run_details.
-- Retour arrière : SELECT cron.unschedule('vacuum-pg-net-reponses');

DO $$
BEGIN
  -- vac2_nettoyage_reponses_pg_net
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'vacuum-pg-net-reponses') THEN
    PERFORM cron.unschedule('vacuum-pg-net-reponses');
  END IF;
  PERFORM cron.schedule('vacuum-pg-net-reponses', '51 * * * *', 'VACUUM net._http_response');
END $$;
