-- Lot NUR2 (30 novembre 2026) : séquence d'accueil du gardien.
-- Audit claude/audit-nurturing-30-novembre-2026.md, « ok fait les correction
-- go » de Jérémie.
-- Avant : « profil à 60 % » à l'étape 1 sortait le gardien de toute la
-- séquence. Depuis le 14/10/2026, 108 gardiens qui avaient complété leur
-- profil vite n'ont reçu aucun email d'accueil, ni l'invitation à candidater
-- du J+7. Les emails disent 40 % (seuil de candidature), la séquence sortait
-- à 60 % puis 80 %.
-- Après : J+1 (bienvenue) et J+3 (profil) sont sautés dès 40 %, le J+7
-- (gardes ouvertes les plus proches) part à tous, et la séquence se termine
-- à la première candidature.
-- Repère : nur2_nurturing_juste.

UPDATE public.nurturing_steps st
SET exit_condition = '{"type": "has_application"}'::jsonb,
    skip_condition = '{"type": "profile_complete", "threshold": 40}'::jsonb
FROM public.nurturing_sequences s
WHERE st.sequence_id = s.id
  AND s.key = 'onboarding-sitter'
  AND st.step_order IN (1, 2);

UPDATE public.nurturing_steps st
SET exit_condition = '{"type": "has_application"}'::jsonb,
    skip_condition = NULL
FROM public.nurturing_sequences s
WHERE st.sequence_id = s.id
  AND s.key = 'onboarding-sitter'
  AND st.step_order = 3;

UPDATE public.nurturing_sequences
SET description = 'Gardien : J+1 bienvenue et J+3 profil, sautés dès 40 %, J+7 gardes ouvertes les plus proches ; sortie à la première candidature (lot NUR2, nur2_nurturing_juste).'
WHERE key = 'onboarding-sitter';

-- La description affichée dans l'admin citait encore le J+10, retiré le 08/11/2026.
UPDATE public.nurturing_sequences
SET description = 'Propriétaire jamais publié : J+1 bienvenue, J+3 et J+21 relances owner-no-sit, sortie à la publication (lots W0 et NUR2).'
WHERE key = 'onboarding-owner';
