-- Lot CRON3 (31/12/2026) : une tâche ne reste plus « Dégradé » une semaine pour un échec rattrapé,
-- et un appel refusé (sans clé valable, repoussé par le garde) n'est plus compté comme un passage raté.
-- Marqueur : cron3_degrade_juste. Rejouable. Aucune donnée modifiée, mêmes droits (CREATE OR REPLACE).
--   Dégradé = dernier vrai passage en échec, ou deux vrais échecs en 24 heures,
--             ou, pour une tâche quotidienne ou hebdomadaire, passage manqué pendant que des appels sont refusés.
--   Critique = aucun vrai passage dans deux périodes (un appel refusé ne masque plus un arrêt).
-- Retour arrière : rejouer scripts/db/retour/cron3.sql.
DO $cron3$
DECLARE
  d text := pg_get_functiondef('public.admin_cron_health()'::regprocedure);
  vrai constant text := $v$coalesce(r.error_message, '') NOT LIKE 'auth refusee%'$v$;
  p text[];
  paires constant text[][] := ARRAY[
    -- Dernier vrai passage.
    [$a$      WHERE r.edge_name = c.edge_name
      ORDER BY r.started_at DESC LIMIT 1$a$,
     $b$      WHERE r.edge_name = c.edge_name AND @vrai@ -- cron3_degrade_juste
      ORDER BY r.started_at DESC LIMIT 1$b$],
    -- Compteurs.
    [$a$s.runs_7d, s.failed_7d, s.partial_7d
    FROM crons c$a$,
     $b$s.runs_7d, s.failed_7d, s.partial_7d, s.refused_7d, s.failed_24h
    FROM crons c$b$],
    [$a$      SELECT COUNT(*) AS runs_7d,
        COUNT(*) FILTER (WHERE r.status = 'failed') AS failed_7d,$a$,
     $b$      SELECT COUNT(*) FILTER (WHERE @vrai@) AS runs_7d,
        COUNT(*) FILTER (WHERE r.status = 'failed' AND @vrai@) AS failed_7d,
        COUNT(*) FILTER (WHERE NOT (@vrai@)) AS refused_7d,
        COUNT(*) FILTER (WHERE r.status = 'failed' AND @vrai@
                           AND r.started_at >= now() - interval '24 hours') AS failed_24h,$b$],
    [$a$        WHERE r.edge_name = c.edge_name AND r.finished_at IS NOT NULL
$a$,
     $b$        WHERE r.edge_name = c.edge_name AND r.finished_at IS NOT NULL AND @vrai@
$b$],
    [$a$rs.partial_7d, l3.failed_in_last_3,$a$, $b$rs.partial_7d, rs.refused_7d, l3.failed_in_last_3,$b$],
    -- État : tâche des notifications (sur événement), puis toutes les autres.
    [$a$
            WHEN COALESCE(rs.failed_7d, 0) >= 1 THEN 'degraded'$a$,
     $b$
            WHEN lr.status = 'failed' OR COALESCE(rs.failed_24h, 0) >= 2 THEN 'degraded'$b$],
    [$a$
        WHEN COALESCE(rs.failed_7d, 0) >= 1 THEN 'degraded'$a$,
     $b$
        WHEN lr.status = 'failed' OR COALESCE(rs.failed_24h, 0) >= 2
             OR (COALESCE(rs.refused_7d, 0) > 0 AND c.expected_interval_min >= 1440
                 AND lr.started_at < now() - (c.expected_interval_min * 1.25 || ' minutes')::interval)
          THEN 'degraded'$b$],
    [$a$    'partial_7d', COALESCE(e.partial_7d, 0),$a$,
     $b$    'partial_7d', COALESCE(e.partial_7d, 0), 'refused_7d', COALESCE(e.refused_7d, 0),$b$]
  ];
BEGIN
  IF position('cron3_degrade_juste' IN d) > 0 THEN RETURN; END IF;
  FOREACH p SLICE 1 IN ARRAY paires LOOP
    IF (length(d) - length(replace(d, p[1], ''))) <> length(p[1]) THEN
      RAISE EXCEPTION 'CRON3 : ancre absente ou répétée dans admin_cron_health : %', p[1];
    END IF;
    d := replace(d, p[1], replace(p[2], '@vrai@', vrai));
  END LOOP;
  EXECUTE d;
END
$cron3$;
