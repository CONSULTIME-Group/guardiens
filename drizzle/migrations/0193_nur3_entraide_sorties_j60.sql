-- Lot NUR3 (30 novembre 2026) : séquence « Entraide et sorties » et second
-- email de la réactivation. Maquette Claude Design « Emails Guardiens :
-- entraide, sorties et relance J+60, avant / après », « ok go » de Jérémie.
-- Avant : la découverte de l'entraide (discover-mutual-aid) est arrêtée
-- depuis la boucle de juillet 2026 (12 000 parcours par jour, lecture de
-- déduplication tronquée à 1 000 lignes, corrigée le 20/07 par la fonction
-- users_with_journey_for_sequence, l'index user_journeys_active_unique et le
-- parcours unique par membre) ; aucune séquence ne parle des sorties ; le
-- second email de la réactivation (J+60) renvoie le gabarit du J+30.
-- Après : séquence entraide-sorties, membres inscrits depuis 21 à 35 jours,
-- J+21 discover-entraide (coups de main ouverts à moins de 30 km), J+35
-- discover-sorties (sortie ouverte la plus proche à moins de 30 km), sortie
-- dès un coup de main déposé ou proposé, une sortie organisée ou rejointe
-- (has_local_activity) ; discover-mutual-aid reste arrêtée ; l'étape 2 de
-- reactivation-d30 envoie reactivation-d60.
-- Ordre : evaluate-journeys et send-transactional-email déployés avant
-- (l'ancienne fonction ignore has_local_activity et ne connaît pas les
-- gabarits).
-- Repère : nur3_entraide_sorties_j60.

INSERT INTO public.nurturing_sequences (key, audience, active, anchor_field, enrollment_rule, priority, description)
SELECT 'entraide-sorties', 'all', true, 'created_at',
       '{"type": "signup", "min_age_days": 21, "max_age_days": 35, "window_days": 14}'::jsonb,
       60,
       'Tous les membres : J+21 coups de main ouverts à moins de 30 km, J+35 sortie la plus proche ; sortie dès un coup de main ou une sortie (lot NUR3, nur3_entraide_sorties_j60).'
WHERE NOT EXISTS (SELECT 1 FROM public.nurturing_sequences WHERE key = 'entraide-sorties');

INSERT INTO public.nurturing_steps (sequence_id, step_order, delay_hours, template_name, exit_condition, skip_condition)
SELECT s.id, v.step_order, v.delay_hours, v.template_name, '{"type": "has_local_activity"}'::jsonb, NULL
FROM public.nurturing_sequences s
CROSS JOIN (VALUES (1, 504, 'discover-entraide'), (2, 840, 'discover-sorties')) AS v(step_order, delay_hours, template_name)
WHERE s.key = 'entraide-sorties'
  AND NOT EXISTS (
    SELECT 1 FROM public.nurturing_steps st WHERE st.sequence_id = s.id AND st.step_order = v.step_order
  );

UPDATE public.nurturing_sequences
SET active = false
WHERE key = 'discover-mutual-aid';

UPDATE public.nurturing_steps st
SET template_name = 'reactivation-d60'
FROM public.nurturing_sequences s
WHERE st.sequence_id = s.id
  AND s.key = 'reactivation-d30'
  AND st.step_order = 2;

UPDATE public.nurturing_sequences
SET description = 'Inactifs depuis 30 jours : J+30 retour sur Guardiens, J+60 une question des fondateurs (reactivation-d60) ; sortie au retour (lot NUR3).'
WHERE key = 'reactivation-d30';
