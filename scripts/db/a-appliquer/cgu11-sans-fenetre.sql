-- CGU 11 : plus de fenêtre d'acceptation à la connexion pour cette version.
-- Décision de Jérémie du 29/12/2026 à 13 h 30, après son email d'information aux membres. Appliquée en base le même jour.
-- member_can_be_highlighted exige toujours une acceptation enregistrée : un membre inscrit avant la version 11 reste anonyme.
-- Retour arrière : remettre requires_reaccept à true. Après cgu11-effet-immediat.sql. Rejouable. Marqueur : cgu11_sans_fenetre.
UPDATE public.legal_document_versions SET requires_reaccept = false WHERE document = 'cgu' AND version = '11';
