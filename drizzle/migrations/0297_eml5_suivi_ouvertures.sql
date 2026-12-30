-- Lot EML5 : chaque membre peut arrêter le suivi de ses ouvertures d'emails (politique de confidentialité, article 9).
-- Rejouable. Suivi actif par défaut : les statistiques d'envoi continuent. Le membre change sa propre ligne (règles d'accès en place).
ALTER TABLE public.email_preferences ADD COLUMN IF NOT EXISTS open_tracking boolean NOT NULL DEFAULT true;
COMMENT ON COLUMN public.email_preferences.open_tracking IS 'eml5_suivi_ouvertures : à false, track-email-pixel n''enregistre rien pour ce membre';
