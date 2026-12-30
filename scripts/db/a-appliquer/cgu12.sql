-- Lot CGU12 : CGU 12 (article 7 ter, groupes de sortie) et politique de confidentialité 15 (article 3.15), effet le
-- jour de leur publication, sur accord exprès des membres. Et les deux tâches qui font vivre les groupes.
-- Le drapeau « perrons » s'allume à part, une fois les textes en ligne : tant qu'il est éteint, perrons_tick s'arrête aussitôt.
-- Mêmes dates que src/config/legalVersions.ts. Rejouable. Marqueur : cgu12_groupes.
INSERT INTO public.legal_document_versions (document, version, published_on, effective_on, requires_reaccept) VALUES
  ('cgu', '12', DATE '2026-12-30', DATE '2026-12-30', true),
  ('privacy', '15', DATE '2026-12-30', DATE '2026-12-30', false)
ON CONFLICT (document, version) DO UPDATE
  SET published_on = EXCLUDED.published_on, effective_on = EXCLUDED.effective_on, requires_reaccept = EXCLUDED.requires_reaccept;

-- Chaque heure : rappels, brassard, fermeture, résumé des messages. Chaque nuit : effacement 30 jours après la fermeture.
SELECT cron.schedule('perrons-tick', '22 * * * *', $cron$SELECT public.run_logged_cron('perrons-tick', 'SELECT public.perrons_tick()', 0);$cron$);
SELECT cron.schedule('perrons-purge', '47 2 * * *', $cron$SELECT public.run_logged_cron('perrons-purge', 'SELECT public.perrons_purge()', 0);$cron$);
