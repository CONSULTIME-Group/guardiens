-- Lot SUSP1 (8 décembre 2026) : une candidature rapide n'est plus un compte suspect.
-- Repère : susp1_candidature_rapide.
--
-- Pourquoi : décision de Jérémie le 08/12/2026 (« c'est pas anormal comme
-- comportement, bien au contraire, c'est même encouragé »). La tâche
-- nudge-suspicious-accounts (toutes les 4 h) ne repose que sur
-- detect_suspicious_accounts, dont le seul critère est « inscription puis
-- candidature en moins de 2 heures » (fast_apply). 11 signaux ouverts au
-- 08/12, tous de ce type, aucun ne correspondait à un abus.
--
-- La tâche est retirée. La fonction et la fonction serveur restent en place
-- (aucun appel ailleurs) pour qu'un vrai critère d'abus puisse les reprendre.
-- Les 11 signaux ouverts ont été fermés le 08/12 (action_taken
-- reviewed_no_issue ou not_suspicious_fast_apply).

DO $$
BEGIN
  -- susp1_candidature_rapide
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'nudge-suspicious-accounts') THEN
    PERFORM cron.unschedule('nudge-suspicious-accounts');
  END IF;
END $$;
