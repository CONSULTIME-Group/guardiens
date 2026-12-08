-- Lot RGPD1 (8 décembre 2026) : visibilité du profil, dates d'annonce et
-- minimisation pour les visiteurs non connectés.
-- Repère : rgpd1_visibilite.
--
-- Pourquoi : question d'un freelance sur FI (profil visible sans connexion,
-- indexé ?) traitée pour Guardiens le 08/12/2026 ; relevé des plateformes de
-- mise en relation (claude/rgpd/visibilite-profils-08-decembre-2026.md) ;
-- « fais tout comme tu as proposé, les dates exactes on les voit une fois
-- connecté » (Jérémie, 08/12).
--
-- 1. profile_visible_to_viewer : règle unique de visibilité d'un profil.
--    'all' (défaut) : tout le monde, y compris les moteurs ; 'members' : les
--    membres connectés ; 'verified' : règle existante can_view_restricted_profile.
-- 2. Les cinq vues de profil (public_profiles, public_sitter_profiles,
--    public_owner_profiles, public_helpers, sitter_profiles_affinity) passent
--    par cette règle. Colonnes inchangées.
-- 3. public_profiles : last_seen_at et cancellation_count nuls pour un
--    visiteur non connecté (minimisation). postal_code et coordonnées
--    arrondies (environ 1 km) restent : ils servent l'affichage « gardiens à
--    proximité » des pages publiques.
-- 4. owner_gallery : la lecture publique respecte le réglage du propriétaire.
-- 5. get_public_sit : pour un visiteur non connecté, une annonce ouverte ne
--    transmet plus ses dates exactes ; elle transmet la période
--    (« fin décembre 2026 ») et la durée en jours. Membres connectés :
--    inchangé. Trois colonnes ajoutées en fin de résultat.
-- 6. notification_preferences.profile_visibility_seen_at : trace de
--    l'affichage du choix de visibilité (RGPD art. 25.2).

CREATE OR REPLACE FUNCTION public.profile_visible_to_viewer(_subject uuid, _visibility text)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $fn$
  -- rgpd1_visibilite
  SELECT CASE coalesce(_visibility, 'all')
    WHEN 'verified' THEN public.can_view_restricted_profile(_subject)
    WHEN 'members' THEN auth.uid() IS NOT NULL
    ELSE true
  END;
$fn$;
REVOKE EXECUTE ON FUNCTION public.profile_visible_to_viewer(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.profile_visible_to_viewer(uuid, text) TO anon, authenticated, service_role;

CREATE OR REPLACE VIEW public.public_profiles AS
 SELECT p.id,
    p.first_name,
    p.city,
    p.avatar_url,
    p.bio,
    p.completed_sits_count,
    p.identity_verified,
    p.is_founder,
    p.postal_code,
    p.created_at,
    p.profile_completion,
    (round((p.latitude)::numeric, 2))::double precision AS latitude_approx,
    (round((p.longitude)::numeric, 2))::double precision AS longitude_approx,
    p.available_for_help,
    p.skill_categories,
    p.custom_skills,
    p.role,
        CASE
            WHEN auth.uid() IS NULL THEN NULL::timestamp with time zone
            WHEN COALESCE(np.show_last_seen, true) THEN p.last_seen_at
            ELSE NULL::timestamp with time zone
        END AS last_seen_at,
    p.departement_code,
    p.certifications,
    NULLIF(upper(TRIM(BOTH FROM p.country)), ''::text) AS country,
        CASE
            WHEN auth.uid() IS NULL THEN NULL::integer
            ELSE p.cancellation_count
        END AS cancellation_count,
    p.hero_image_index
   FROM (profiles p
     LEFT JOIN notification_preferences np ON ((np.user_id = p.id)))
  WHERE ((p.account_status = 'active'::text) AND (p.first_name IS NOT NULL)
    AND public.profile_visible_to_viewer(p.id, np.profile_visibility));

CREATE OR REPLACE VIEW public.public_sitter_profiles AS
 SELECT s.user_id,
    s.motivation,
    s.sitter_type,
    s.accompanied_by,
    s.lifestyle,
    s.animal_types,
    s.has_vehicle,
    s.has_license,
    s.geographic_radius,
    s.min_stay_duration,
    s.is_available,
    s.competences,
    s.special_animal_skills,
    s.preferred_frequency,
    s.min_notice,
    s.preferred_environments,
    s.farm_animals_ok,
    s.own_animals,
    s.reply_median_minutes,
    s.travels_with_children,
    s.travels_with_own_animals,
    s.work_during_sit,
    s.availability_during,
    s.experience_years,
    s.languages,
    s.interests,
    s.life_pace,
    s.meeting_preference,
    s.travel_zones,
    s.guard_experience,
    s.other_passions
   FROM ((sitter_profiles s
     JOIN profiles p ON ((p.id = s.user_id)))
     LEFT JOIN notification_preferences np ON ((np.user_id = s.user_id)))
  WHERE ((p.account_status = 'active'::text) AND (p.first_name IS NOT NULL)
    AND public.profile_visible_to_viewer(s.user_id, np.profile_visibility));

CREATE OR REPLACE VIEW public.public_helpers AS
 SELECT p.id,
    p.first_name,
    p.avatar_url,
    p.city,
    (round((p.latitude)::numeric, 2))::double precision AS latitude_approx,
    (round((p.longitude)::numeric, 2))::double precision AS longitude_approx,
    p.helps_with,
    (array_cat(COALESCE(op.competences, '{}'::text[]), COALESCE(sp.competences, '{}'::text[])))[1:8] AS competences,
        CASE
            WHEN COALESCE(np.show_last_seen, true) THEN ((p.last_seen_at AT TIME ZONE 'Europe/Paris'::text))::date
            ELSE NULL::date
        END AS last_active_on
   FROM (((profiles p
     LEFT JOIN sitter_profiles sp ON ((sp.user_id = p.id)))
     LEFT JOIN owner_profiles op ON ((op.user_id = p.id)))
     LEFT JOIN notification_preferences np ON ((np.user_id = p.id)))
  WHERE ((p.account_status = 'active'::text) AND (p.available_for_help = true) AND (p.first_name IS NOT NULL) AND (btrim(p.first_name) <> ''::text) AND (p.latitude IS NOT NULL) AND (p.longitude IS NOT NULL)
    AND public.profile_visible_to_viewer(p.id, np.profile_visibility));

CREATE OR REPLACE VIEW public.public_owner_profiles AS
 SELECT o.user_id,
    o.welcome_notes,
    o.environments,
    o.competences,
    o.competences_disponible,
    o.preferred_sitter_types,
    o.home_ambiance,
    o.languages,
    o.interests,
    o.life_pace,
    o.presence_expected,
    o.created_at,
    o.other_passions
   FROM ((owner_profiles o
     JOIN profiles p ON ((p.id = o.user_id)))
     LEFT JOIN notification_preferences np ON ((np.user_id = o.user_id)))
  WHERE ((o.user_id = auth.uid()) OR ((p.account_status = 'active'::text)
    AND public.profile_visible_to_viewer(o.user_id, np.profile_visibility)));

CREATE OR REPLACE VIEW public.sitter_profiles_affinity WITH (security_barrier = true) AS
 SELECT s.user_id,
    s.experience_years,
    s.life_pace,
    s.languages,
    s.interests,
    s.work_during_sit,
        CASE
            WHEN sitter_health_visible(s.user_id) THEN s.sensitivities
            ELSE array_replace(array_replace(s.sensitivities, 'Allergie aux chats'::text, 'Pas de chats'::text), 'Allergie aux chiens'::text, 'Pas de chiens'::text)
        END AS sensitivities,
    s.animal_types,
    s.sitter_type,
    s.travels_with_children,
    s.travels_with_own_animals,
    s.lifestyle,
    s.availability_during,
    s.has_vehicle,
    s.has_license,
    s.special_animal_skills,
    s.farm_animals_ok
   FROM ((sitter_profiles s
     JOIN profiles p ON ((p.id = s.user_id)))
     LEFT JOIN notification_preferences np ON ((np.user_id = s.user_id)))
  WHERE ((s.user_id = auth.uid()) OR ((p.account_status = 'active'::text)
    AND public.profile_visible_to_viewer(s.user_id, np.profile_visibility)));

-- Verrou SEC : les vues restent en lecture seule côté client.
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.public_profiles FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.public_sitter_profiles FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.public_helpers FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.public_owner_profiles FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.sitter_profiles_affinity FROM anon, authenticated;

DROP POLICY IF EXISTS "Owner gallery photos are publicly readable" ON public.owner_gallery;
CREATE POLICY "Owner gallery photos are publicly readable" ON public.owner_gallery
  FOR SELECT TO anon, authenticated
  USING (public.profile_visible_to_viewer(
    user_id,
    (SELECT np.profile_visibility FROM public.notification_preferences np WHERE np.user_id = owner_gallery.user_id)
  ));

ALTER TABLE public.notification_preferences
  ADD COLUMN IF NOT EXISTS profile_visibility_seen_at timestamptz;

DROP FUNCTION IF EXISTS public.get_public_sit(text);
CREATE FUNCTION public.get_public_sit(p_param text)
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
    CASE WHEN h.hide THEN NULL ELSE h.flexibility_notes END,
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

-- 7. Politique de confidentialité version 7 (article 3 bis), effet immédiat,
--    sans nouvelle acceptation : information, protection renforcée.
INSERT INTO public.legal_document_versions (document, version, published_on, effective_on, requires_reaccept)
VALUES ('privacy', '7', '2026-12-08', '2026-12-08', false)
ON CONFLICT DO NOTHING;
