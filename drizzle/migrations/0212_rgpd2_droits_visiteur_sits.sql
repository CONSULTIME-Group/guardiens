-- Lot RGPD2 (9 décembre 2026), étape 2 : droits d'un visiteur sur sits.
-- Repère : rgpd2_droits_visiteur.
--
-- Étape 1 (0211) : toutes les lectures visiteur des annonces ouvertes passent
-- par la vue public_open_sits, qui rend une période à la place des dates.
-- Étape 2 (ce fichier) : un visiteur (anon) perd les dates exactes et les
-- champs internes de la table sits. Il garde, colonne par colonne, ce qu'une
-- fiche publique montre déjà (les colonnes que get_public_sit rend à un
-- visiteur) et ce que lisent les règles et les pages visiteur : comptages de
-- /annonces et des fiches villes (id, status, city, user_id), textes des
-- cartes (title, owner_message, daily_routine, specific_expectations), règle
-- « Properties are readable via active sits » (id, property_id, status,
-- moderation_hidden_at).
-- Relevé du 09/12/2026 (lecture seule) : 23 pages visiteur parcourues sur
-- guardiens.fr, lectures de sits limitées à id, user_id, status, city, title,
-- owner_message, daily_routine, specific_expectations ; aucune fonction ni
-- vue en droits d'appelant ne lit sits pour anon.
-- Audit : claude/lots/rgpd2-audit-lectures-visiteur-08-decembre-2026.md.
--
-- Retirés à anon (24 colonnes) : start_date, end_date, absence_reason,
-- sitter_expectations, min_gardien_sits, logement_override, animaux_override,
-- cancelled_by, cancellation_reason, cancelled_at, reminder_j7_sent,
-- reminder_j48_sent, review_j1_sent, review_j5_sent, review_j10_sent,
-- review_j20_sent, availability_nudge_sent_at, last_unpublished_reason,
-- moderation_hidden_by, hidden_by, hidden_at, draft_hold_reason,
-- draft_hold_reason_at, status_before_hidden.
-- Une colonne ajoutée plus tard à sits reste fermée à anon tant qu'une
-- migration ne l'ouvre pas.
-- Les membres connectés (authenticated) et service_role ne changent pas.

-- 1. Plus aucun droit de table pour anon (lecture et écriture) : le REVOKE de
--    table retire aussi les droits par colonne, d'où le GRANT qui suit.
REVOKE ALL ON TABLE public.sits FROM anon;

GRANT SELECT (
  id,
  user_id,
  property_id,
  title,
  slug,
  status,
  city,
  country,
  departement_code,
  environments,
  open_to,
  daily_routine,
  owner_message,
  specific_expectations,
  flexible_dates,
  flexibility_notes,
  accepts_sitter_pets,
  accepts_sitter_children,
  accepting_applications,
  max_applications,
  is_urgent,
  cover_photo_url,
  created_at,
  published_at,
  unpublished_at,
  updated_at,
  moderation_hidden_at
) ON public.sits TO anon;

-- 2. Guide de la maison : la règle ne sert qu'aux membres (auth.uid(), gardien
--    accepté, administrateur) et un visiteur n'y lit aucune ligne. Elle lit
--    sits.start_date : sur le rôle public, une lecture visiteur de
--    house_guides (fiche annonce, préchargement HTML) échouerait faute de
--    droit sur start_date. Elle passe au rôle authenticated, même contenu.
ALTER POLICY sitter_view_house_guide_during_sit ON public.house_guides TO authenticated;

COMMENT ON COLUMN public.sits.start_date IS 'rgpd2_droits_visiteur : date exacte réservée aux membres connectés ; un visiteur lit la période dans public_open_sits.';
