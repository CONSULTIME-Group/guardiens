-- Lot SEO2 (5 décembre 2026) : relevé Search Console chaque lundi, et
-- has_accepted_application fermée aux visiteurs.
-- Repère : seo2_releve_lundi.
--
-- Pourquoi : conseil du 03/12/2026, décision 4 (« Ok go » de Jérémie le
-- 05/12). Le relevé Search Console (fetch-seo-data, qui écrit seo_cache et
-- le relevé hebdomadaire seo_gsc_snapshots) ne partait que du bouton de
-- l'admin : dernier relevé hebdomadaire au 26/11, cible de 550 clics du 14/12
-- illisible.
--
-- 1. Tâche pg_cron seo-gsc-weekly, le lundi à 4 h 17 UTC (minute hors des
--    multiples de 5, règle du lot JOURN2), appel de fetch-seo-data avec
--    refresh=true et la clé de service du coffre (requireAdminOrServiceRole).
--    La fonction n'est pas modifiée : aucun redéploiement. Trace du passage :
--    seo_cache.updated_at (seo_dashboard) et seo_gsc_snapshots.period_end
--    (shouldSnapshot : un relevé au plus tous les 7 jours).
--
-- 2. has_accepted_application(uuid, uuid), SECURITY DEFINER : aucun appel du
--    site ni des fonctions serveur, aucune autre fonction, vue ni tâche ne la
--    cite ; une seule règle d'accès l'utilise, « Authenticated can view
--    relevant sits » sur sits, réservée au rôle authenticated (relevé du
--    05/12/2026). Elle se ferme à PUBLIC et anon, reste ouverte à
--    authenticated et service_role. Fonctions exécutables par les visiteurs :
--    31 avant, 30 après.

REVOKE EXECUTE ON FUNCTION public.has_accepted_application(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_accepted_application(uuid, uuid) TO authenticated, service_role;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'seo-gsc-weekly') THEN
    PERFORM cron.unschedule('seo-gsc-weekly');
  END IF;
  -- seo2_releve_lundi
  PERFORM cron.schedule('seo-gsc-weekly', '17 4 * * 1', $cmd$
SELECT net.http_post(
  url := 'https://erhccyqevdyevpyctsjj.supabase.co/functions/v1/fetch-seo-data?refresh=true',
  headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'supabase_service_role_key' LIMIT 1)),
  body := '{"source":"seo-gsc-weekly"}'::jsonb,
  timeout_milliseconds := 120000
);
$cmd$);
END $$;
