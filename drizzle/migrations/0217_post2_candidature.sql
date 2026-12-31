-- Lot POST2 (31/12/2026, « Oui, coder » de Jérémie) : l'interrupteur de la candidature écrite par le gardien.
-- Créé ÉTEINT : rien ne change pour les membres tant qu'il l'est. Rejouable. Repère : post2_candidature.
-- Retour à l'ancien écran, sans publication : UPDATE public.feature_flags SET enabled = false WHERE key = 'candidature_ecrite';
INSERT INTO public.feature_flags(key, enabled, description)
  VALUES ('candidature_ecrite', false, 'Candidature : le gardien écrit son mot, touche ses réponses, Alma relit.')
  ON CONFLICT (key) DO NOTHING;
