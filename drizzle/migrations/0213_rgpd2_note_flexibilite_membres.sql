-- Lot RGPD2 (9 décembre 2026), suite : la note de flexibilité d'une annonce
-- ouverte est réservée aux membres connectés, comme les dates exactes.
-- Repère : rgpd2_note_flexibilite.
--
-- Pourquoi : un propriétaire y écrit souvent ses dates (« je peux décaler au
-- 3 mai »). Relevé du 09/12/2026 : 4 annonces publiées ont une note, 2 d'entre
-- elles citent une date. get_public_sit la rendait à un visiteur et la
-- migration 0212 laissait la colonne lisible par anon. Validation de Jérémie
-- le 09/12 (« OK go »).
--
-- 1. get_public_sit : même définition qu'en production le 09/12 (md5
--    abb5c7f12b0b48021eb275f8d02e8cde), un seul changement :
--    flexibility_notes passe à NULL pour un visiteur non connecté sur une
--    annonce publiée (members_only), comme start_date et end_date.
-- 2. anon perd la lecture de sits.flexibility_notes (26 colonnes ouvertes).
-- Les membres connectés, l'auteur et le gardien accepté ne changent pas.

CREATE OR REPLACE FUNCTION public.get_public_sit(p_param text)
 RETURNS TABLE(id uuid, slug text, user_id uuid, property_id uuid, status text, title text, city text, country text, start_date date, end_date date, environments text[], daily_routine text, open_to text[], accepting_applications boolean, max_applications integer, specific_expectations text, owner_message text, flexible_dates boolean, flexibility_notes text, accepts_sitter_pets text, accepts_sitter_children text, published_at timestamp with time zone, cover_photo_url text, dates_hidden boolean, period_label text, duration_days integer, dates_members_only boolean)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  WITH s AS (
    SELECT *
    FROM public.sits
    WHERE (
      CASE
        WHEN p_param ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
          THEN sits.id = p_param::uuid
        ELSE sits.slug = p_param
      END
    )
      AND (
        sits.status::text = ANY (ARRAY['published','confirmed','in_progress','completed','archived'])
        -- Lot X3a (A-04) : l'auteur lit sa propre annonce quel que soit son statut.
        OR (auth.uid() IS NOT NULL AND auth.uid() = sits.user_id)
      )
    LIMIT 1
  ), h AS (
    SELECT s.*,
      (
        s.status::text = ANY (ARRAY['confirmed','in_progress','completed','archived'])
        AND (s.end_date IS NULL OR s.end_date >= current_date)
        -- CORRECTIF 02/08/2026 : coalesce obligatoire (auth.uid() NULL pour un visiteur).
        AND NOT COALESCE(
          auth.uid() = s.user_id
          OR EXISTS (
            SELECT 1 FROM public.applications a
            WHERE a.sit_id = s.id AND a.sitter_id = auth.uid() AND a.status = 'accepted'
          ),
          false
        )
      ) AS hide,
      -- rgpd1_visibilite : un visiteur non connecté ne reçoit que la période.
      (auth.uid() IS NULL AND s.status::text = 'published') AS members_only
    FROM s
  )
  SELECT
    h.id, h.slug, h.user_id, h.property_id, h.status::text, h.title, h.city, h.country,
    CASE WHEN h.hide OR h.members_only THEN NULL ELSE h.start_date END,
    CASE WHEN h.hide OR h.members_only THEN NULL ELSE h.end_date END,
    h.environments::text[],
    CASE WHEN h.hide THEN NULL ELSE h.daily_routine END,
    h.open_to::text[], h.accepting_applications, h.max_applications,
    CASE WHEN h.hide THEN NULL ELSE h.specific_expectations END,
    CASE WHEN h.hide THEN NULL ELSE h.owner_message END,
    h.flexible_dates,
    -- rgpd2_note_flexibilite : la note cite souvent des dates, réservée aux membres connectés.
    CASE WHEN h.hide OR h.members_only THEN NULL ELSE h.flexibility_notes END,
    h.accepts_sitter_pets, h.accepts_sitter_children, h.published_at, h.cover_photo_url,
    h.hide,
    CASE WHEN h.members_only AND h.start_date IS NOT NULL THEN
      (CASE WHEN extract(day FROM h.start_date) <= 10 THEN 'début '
            WHEN extract(day FROM h.start_date) <= 20 THEN 'mi-'
            ELSE 'fin ' END)
      || (ARRAY['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'])[extract(month FROM h.start_date)::int]
      || ' ' || extract(year FROM h.start_date)::int::text
    END,
    CASE WHEN h.members_only AND h.start_date IS NOT NULL AND h.end_date IS NOT NULL
      THEN (h.end_date - h.start_date) + 1 END,
    h.members_only
  FROM h;
$function$;

REVOKE EXECUTE ON FUNCTION public.get_public_sit(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_sit(text) TO anon, authenticated, service_role;

REVOKE SELECT (flexibility_notes) ON public.sits FROM anon;

COMMENT ON COLUMN public.sits.flexibility_notes IS 'rgpd2_note_flexibilite : réservée aux membres connectés pour une annonce publiée ; un visiteur lit la période.';
