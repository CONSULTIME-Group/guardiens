CREATE OR REPLACE FUNCTION public.admin_cron_health()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE result jsonb;
BEGIN
  IF NOT (public.has_role(auth.uid(), 'admin') OR coalesce(auth.jwt()->>'role', '') = 'service_role') THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  WITH crons(edge_name, expected_interval_min, label) AS (
    VALUES
      ('detect-deploy-and-mark-dirty', 10, 'Détection des déploiements SEO'),
      ('consume-seo-dirty', 15, 'Consommation du flag SEO'),
      ('notify-sitters-on-publish', 15, 'Alerte gardiens à la publication'),
      ('dispatch-web-push', 15, 'Distribution des notifications push'),
      ('evaluate-journeys', 60, 'Évaluation des parcours'),
      ('auto-transition-sits', 60, 'Transitions de statut de garde'),
      ('send-mission-nudges', 60, 'Relances missions d''entraide'),
      ('close-orphan-applications', 1440, 'Clôture des candidatures orphelines'),
      ('publish-stale-reviews', 1440, 'Publication des avis en attente'),
      ('auto-close-small-missions', 1440, 'Clôture des missions d''entraide'),
      ('purge-identity-documents', 1440, 'Purge des pièces d''identité'),
      ('nudge-stale-draft', 1440, 'Relance brouillons dormants'),
      ('send-sitter-daily-digest', 1440, 'Digest quotidien gardiens'),
      ('nudge-affinity-onboarding', 1440, 'Relance onboarding affinité'),
      ('nudge-owner-no-applications', 1440, 'Relance annonces sans candidature'),
      ('nudge-owner-pending-application', 960, 'Relance candidatures en attente'),
      ('nudge-owner-unconfirmed-sit', 1440, 'Relance annonces non confirmées'),
      ('nudge-sitter-dormant', 10080, 'Relance gardiens dormants'),
      ('nudge-verification-stale', 10080, 'Relance vérifications d''identité'),
      ('send-sit-reminders', 1440, 'Rappels in-app avant/après garde'),
      ('send-rappel-j7', 1440, 'Email rappel J-7 avant garde'),
      ('send-rappel-j48', 1440, 'Email rappel J-48h avant garde'),
      ('send-avis-j1', 1440, 'Email relance avis J+1'),
      ('send-avis-j5', 1440, 'Email relance avis J+5'),
      ('send-avis-j10', 1440, 'Email relance avis J+10'),
      ('send-avis-j20', 1440, 'Email relance avis J+20'),
      ('remind-unread-messages', 1440, 'Relance messages non lus (24h)'),
      ('check-content-quality', 10080, 'Détecteur de défauts de contenu'),
      ('send-weekly-nearby-digest', 10080, 'Digest hebdo à proximité'),
      ('send-mutual-aid-weekly-digest', 10080, 'Digest hebdo entraide'),
      ('nudge-untapped-cities', 10080, 'Relance villes sans activité'),
      ('nudge-dormant-top-sitters', 10080, 'Relance meilleurs gardiens dormants'),
      ('nudge-repeated-cancellations', 10080, 'Détection annulations répétées'),
      ('nudge-repeated-republished-sits', 10080, 'Détection republications répétées'),
      ('alert-admin-signals', 1440, 'Email admin du matin'),
      ('send-sit-draft-reminder', 1440, 'Relance des brouillons d''annonce'),
      ('send-message-reminders', 1440, 'Rappels de messages'),
      ('relance-cp-manquant', 10080, 'Relance code postal manquant'),
      ('nudge-missing-photo', 10080, 'Relance photo manquante'),
      ('nudge-sitter-gallery-photo', 10080, 'Relance galerie gardien'),
      ('admin-activity-analysis', 1440, 'Analyse IA quotidienne'),
      ('send-alert-digest', 480, 'Récapitulatif des alertes d''annonces'),
      ('send-nearby-daily-digest', 1440, 'Récapitulatif quotidien des annonces à proximité'),
      -- journ1_tuyaux_suivis : un battement par heure, chaque echec ecrit.
      ('flush-deferred-emails', 60, 'Envoi des emails différés'),
      ('process-mass-email-queue', 60, 'File des envois groupés'),
      ('email-pipeline-watchdog', 60, 'Veilleur de la chaîne emails'),
      ('mass-email-watchdog', 60, 'Veilleur des envois groupés'),
      -- journ2_taches_journalisees : passages ecrits depuis le 16/11/2026.
      ('alert-content-quality', 10080, 'Alerte hebdomadaire de qualité du contenu'),
      ('send-analysis-requests-digest', 1440, 'Récapitulatif des demandes d''analyse'),
      ('email-delivery-daily', 1440, 'Rapport quotidien de délivrabilité'),
      ('send-mission-meetup-prompt', 60, 'Question de rencontre après un coup de main'),
      ('geocode-city-pages', 60, 'Géocodage des pages villes'),
      ('source-guide-places', 60, 'Génération des guides locaux')
  ),
  grace(edge_name, since) AS (
    VALUES
      ('alert-admin-signals', timestamptz '2026-10-18 10:00:00+00'),
      ('send-sit-draft-reminder', timestamptz '2026-10-18 16:00:00+00'),
      ('send-message-reminders', timestamptz '2026-10-18 16:00:00+00'),
      ('relance-cp-manquant', timestamptz '2026-10-18 16:00:00+00'),
      ('nudge-missing-photo', timestamptz '2026-10-18 16:00:00+00'),
      ('nudge-sitter-gallery-photo', timestamptz '2026-10-18 16:00:00+00'),
      ('admin-activity-analysis', timestamptz '2026-10-18 16:00:00+00'),
      ('flush-deferred-emails', timestamptz '2026-11-12 08:00:00+00'),
      ('process-mass-email-queue', timestamptz '2026-11-12 08:00:00+00'),
      ('email-pipeline-watchdog', timestamptz '2026-11-12 08:00:00+00'),
      ('mass-email-watchdog', timestamptz '2026-11-12 08:00:00+00'),
      ('alert-content-quality', timestamptz '2026-11-24 08:00:00+00'),
      ('send-analysis-requests-digest', timestamptz '2026-11-17 08:00:00+00'),
      ('email-delivery-daily', timestamptz '2026-11-17 08:00:00+00'),
      ('send-mission-meetup-prompt', timestamptz '2026-11-17 08:00:00+00'),
      ('geocode-city-pages', timestamptz '2026-11-17 08:00:00+00'),
      ('source-guide-places', timestamptz '2026-11-17 08:00:00+00')
  ),
  push_backlog AS (
    SELECT count(*) AS waiting
    FROM public.push_delivery_jobs
    WHERE status = 'pending' AND available_at <= now() - interval '15 minutes'
      AND expires_at > now()
  ),
  -- perf_adm_lectures_bornees : une lecture d'index bornée par tâche suivie.
  last_runs AS (
    SELECT c.edge_name, l.started_at, l.finished_at, l.status, l.error_message
    FROM crons c
    CROSS JOIN LATERAL (
      SELECT r.started_at, r.finished_at, r.status, r.error_message
      FROM public.cron_run_log r
      WHERE r.edge_name = c.edge_name
      ORDER BY r.started_at DESC LIMIT 1
    ) l
  ),
  recent_stats AS (
    SELECT c.edge_name, s.runs_7d, s.failed_7d, s.partial_7d
    FROM crons c
    CROSS JOIN LATERAL (
      SELECT COUNT(*) AS runs_7d,
        COUNT(*) FILTER (WHERE r.status = 'failed') AS failed_7d,
        COUNT(*) FILTER (WHERE r.status = 'partial') AS partial_7d
      FROM public.cron_run_log r
      WHERE r.edge_name = c.edge_name AND r.started_at >= now() - interval '7 days'
    ) s
  ),
  last_3 AS (
    SELECT c.edge_name, t.failed_in_last_3
    FROM crons c
    CROSS JOIN LATERAL (
      SELECT COUNT(*) FILTER (WHERE x.status = 'failed') AS failed_in_last_3
      FROM (
        SELECT r.status FROM public.cron_run_log r
        WHERE r.edge_name = c.edge_name AND r.finished_at IS NOT NULL
        ORDER BY r.started_at DESC LIMIT 3
      ) x
    ) t
  ),
  evaluated AS (
    SELECT c.edge_name, c.label, c.expected_interval_min,
      lr.started_at, lr.finished_at, lr.status AS last_status, lr.error_message,
      rs.runs_7d, rs.failed_7d, rs.partial_7d, l3.failed_in_last_3,
      CASE
        WHEN c.edge_name = 'dispatch-web-push' THEN
          CASE
            WHEN (SELECT waiting FROM push_backlog) > 0
                 AND (lr.started_at IS NULL
                      OR lr.started_at < now() - (c.expected_interval_min * 2 || ' minutes')::interval)
              THEN 'critical'
            WHEN COALESCE(rs.failed_7d, 0) >= 1 THEN 'degraded'
            ELSE 'ok'
          END
        WHEN lr.started_at IS NULL AND g.since IS NOT NULL
             AND now() < g.since + (c.expected_interval_min * 2 || ' minutes')::interval
          THEN 'ok'
        WHEN lr.started_at IS NULL
             OR lr.started_at < now() - (c.expected_interval_min * 2 || ' minutes')::interval
          THEN 'critical'
        WHEN COALESCE(rs.failed_7d, 0) >= 1 THEN 'degraded'
        ELSE 'ok'
      END AS state
    FROM crons c
    LEFT JOIN grace g ON g.edge_name = c.edge_name
    LEFT JOIN last_runs lr ON lr.edge_name = c.edge_name
    LEFT JOIN recent_stats rs ON rs.edge_name = c.edge_name
    LEFT JOIN last_3 l3 ON l3.edge_name = c.edge_name
    WHERE NOT (
      EXISTS (SELECT 1 FROM cron.job j WHERE j.command LIKE '%/functions/v1/' || c.edge_name || '''%')
      AND NOT EXISTS (SELECT 1 FROM cron.job j WHERE j.active AND j.command LIKE '%/functions/v1/' || c.edge_name || '''%')
    )
  )
  SELECT jsonb_agg(jsonb_build_object(
    'edge_name', e.edge_name, 'label', e.label,
    'expected_interval_min', e.expected_interval_min,
    'last_started_at', e.started_at, 'last_finished_at', e.finished_at,
    'last_status', e.last_status, 'last_error', e.error_message,
    'age_minutes', CASE WHEN e.started_at IS NULL THEN NULL
                        ELSE GREATEST(0, EXTRACT(EPOCH FROM (now() - e.started_at)) / 60)::int END,
    'runs_7d', COALESCE(e.runs_7d, 0), 'failed_7d', COALESCE(e.failed_7d, 0),
    'partial_7d', COALESCE(e.partial_7d, 0),
    'failed_in_last_3', COALESCE(e.failed_in_last_3, 0),
    'state', e.state
  ) ORDER BY CASE e.state WHEN 'critical' THEN 0 WHEN 'degraded' THEN 1 ELSE 2 END, e.label)
  INTO result FROM evaluated e;

  RETURN COALESCE(result, '[]'::jsonb);
END;
$function$
;
