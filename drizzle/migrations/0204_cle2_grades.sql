-- Lot CLE2 (8 décembre 2026) : grades du jeu « Les clés ».
-- Repère : cle2_grades.
--
-- Pourquoi : cadre final claude/jardin/cadre-final-les-cles-08-decembre-2026.md
-- (sections 3, 9 et 11), fiche claude/lots/cle2-fiche-de-lot-08-decembre-2026.md,
-- maquette Claude Design « CLE2 Grades » validée par Jérémie le 08/12
-- (« ok ça me va les maquettes »), audit de la page publique du 08/12 : une garde
-- passe en « terminée » toute seule à sa date de fin (auto-transition-sits,
-- auto_archive_past_sits) ; elle compte donc comme fait confirmé seulement
-- quand l'autre personne a publié un avis sur cette garde.
--
-- 1. keys_member_settings : réglages d'affichage du membre (grade, timbres),
--    hors de la table des profils.
-- 2. keys_grade_level : seuils de la section 3, rôle gardien et rôle
--    propriétaire, le plus haut des deux.
-- 3. keys_grade_stats : vue interne, une ligne par membre du registre (points,
--    faits confirmés, familles, gardes confirmées côté propriétaire, gardien
--    revenu, annonce publiée, niveaux). Fermée aux membres et aux visiteurs.
-- 4. member_grades_public : niveau 2 et plus, réglage « Afficher mon grade »,
--    règle de visibilité RGPD1, drapeau keys_enabled (ou lecteur admin pour la
--    recette). Aucun point ne sort.
-- 5. keys_my_grade : le détail du membre connecté, pour « Vos clés ».
-- 6. keys_backfill : le compte des lignes créées lit le registre avant et
--    après (le filtre sur created_at donnait toujours 0).

-- 1. Réglages d'affichage -------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.keys_member_settings (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  show_grade boolean NOT NULL DEFAULT true,
  show_stamps boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.keys_member_settings ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.keys_member_settings FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.keys_member_settings TO authenticated;

DROP POLICY IF EXISTS keys_member_settings_select_own ON public.keys_member_settings;
CREATE POLICY keys_member_settings_select_own ON public.keys_member_settings
  FOR SELECT TO authenticated USING (user_id = auth.uid());
DROP POLICY IF EXISTS keys_member_settings_insert_own ON public.keys_member_settings;
CREATE POLICY keys_member_settings_insert_own ON public.keys_member_settings
  FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
DROP POLICY IF EXISTS keys_member_settings_update_own ON public.keys_member_settings;
CREATE POLICY keys_member_settings_update_own ON public.keys_member_settings
  FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- 2. Seuils ------------------------------------------------------------------------

-- Gardien : 50 ; 200 ; 600 et 3 faits ; 1 500 et 10 faits ; 3 000 et 25 faits
-- dans les trois familles (garde, entraide, sorties et balades).
-- Propriétaire : 50 ; 120 et une annonce publiée ; 250 et 2 gardes avec avis ;
-- 500 et 5 gardes avec avis dont un gardien revenu ; 1 000 et 10 gardes avec avis.
CREATE OR REPLACE FUNCTION public.keys_grade_level(
  p_points integer, p_facts integer, p_families integer,
  p_published boolean, p_owner_sits integer, p_returning boolean)
RETURNS TABLE (sitter_level integer, owner_level integer, level integer)
LANGUAGE sql
IMMUTABLE
SET search_path TO 'public'
AS $function$
  -- cle2_grades
  WITH s AS (
    SELECT
      CASE
        WHEN p_points >= 3000 AND p_facts >= 25 AND p_families >= 3 THEN 6
        WHEN p_points >= 1500 AND p_facts >= 10 THEN 5
        WHEN p_points >= 600 AND p_facts >= 3 THEN 4
        WHEN p_points >= 200 THEN 3
        WHEN p_points >= 50 THEN 2
        ELSE 1
      END AS sl,
      CASE
        WHEN p_points >= 1000 AND p_owner_sits >= 10 THEN 6
        WHEN p_points >= 500 AND p_owner_sits >= 5 AND p_returning THEN 5
        WHEN p_points >= 250 AND p_owner_sits >= 2 THEN 4
        WHEN p_points >= 120 AND p_published THEN 3
        WHEN p_points >= 50 THEN 2
        ELSE 1
      END AS ol
  )
  SELECT sl, ol, greatest(sl, ol) FROM s;
$function$;

-- 3. Statistiques internes -----------------------------------------------------------

CREATE OR REPLACE VIEW public.keys_grade_stats AS
WITH live AS (
  SELECT l.user_id, l.action_code, l.source_id
  FROM public.keys_ledger l
  WHERE l.reverses_id IS NULL
    AND NOT EXISTS (SELECT 1 FROM public.keys_ledger r WHERE r.reverses_id = l.id)
),
pts AS (
  SELECT l.user_id, sum(l.points)::integer AS points
  FROM public.keys_ledger l
  GROUP BY l.user_id
),
facts AS (
  -- Une garde compte quand l'autre personne a publié un avis sur cette garde.
  SELECT f.user_id, f.action_code, f.source_id
  FROM live f
  WHERE f.action_code IN ('coup_de_main_realise', 'sortie_tenue', 'balade_publiee')
     OR (f.action_code = 'garde_realisee' AND EXISTS (
          SELECT 1 FROM public.reviews v
          WHERE v.sit_id = f.source_id AND v.reviewee_id = f.user_id AND v.reviewer_id <> f.user_id
            AND coalesce(v.published, false) AND v.moderation_hidden_at IS NULL
            AND coalesce(v.review_type, 'garde') = 'garde'))
),
fact_agg AS (
  SELECT f.user_id,
         count(*)::integer AS facts,
         count(DISTINCT CASE f.action_code
                          WHEN 'garde_realisee' THEN 'garde'
                          WHEN 'coup_de_main_realise' THEN 'entraide'
                          ELSE 'sorties' END)::integer AS families
  FROM facts f
  GROUP BY f.user_id
),
owner_sits AS (
  SELECT f.user_id, f.source_id AS sit_id
  FROM facts f
  JOIN public.sits s ON s.id = f.source_id AND s.user_id = f.user_id
  WHERE f.action_code = 'garde_realisee'
),
owner_agg AS (
  SELECT o.user_id, count(*)::integer AS owner_sits
  FROM owner_sits o
  GROUP BY o.user_id
),
returning_sitter AS (
  SELECT DISTINCT x.user_id
  FROM (
    SELECT o.user_id, a.sitter_id, count(DISTINCT o.sit_id) AS n
    FROM owner_sits o
    JOIN public.applications a ON a.sit_id = o.sit_id AND a.status::text = 'accepted'
    GROUP BY o.user_id, a.sitter_id
  ) x
  WHERE x.n >= 2
),
base AS (
  SELECT p.user_id,
         p.points,
         coalesce(fa.facts, 0) AS facts,
         coalesce(fa.families, 0) AS families,
         EXISTS (SELECT 1 FROM public.sits s WHERE s.user_id = p.user_id AND s.published_at IS NOT NULL) AS published,
         coalesce(oa.owner_sits, 0) AS owner_sits,
         (rs.user_id IS NOT NULL) AS returning_sitter
  FROM pts p
  LEFT JOIN fact_agg fa ON fa.user_id = p.user_id
  LEFT JOIN owner_agg oa ON oa.user_id = p.user_id
  LEFT JOIN returning_sitter rs ON rs.user_id = p.user_id
)
SELECT b.user_id, b.points, b.facts, b.families, b.published, b.owner_sits, b.returning_sitter,
       g.sitter_level, g.owner_level, g.level
FROM base b
CROSS JOIN LATERAL public.keys_grade_level(b.points, b.facts, b.families, b.published, b.owner_sits, b.returning_sitter) g;

REVOKE ALL ON public.keys_grade_stats FROM PUBLIC;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.keys_grade_stats FROM anon, authenticated;
REVOKE SELECT ON public.keys_grade_stats FROM anon, authenticated;

-- 4. Grade public ------------------------------------------------------------------

-- Vue aux droits de son propriétaire (comme public_profiles) : elle lit le
-- registre fermé et ne rend que le niveau et la commune du profil.
CREATE OR REPLACE VIEW public.member_grades_public AS
SELECT g.user_id, g.level, p.city AS commune
FROM public.keys_grade_stats g
JOIN public.profiles p ON p.id = g.user_id AND p.account_status = 'active'
LEFT JOIN public.notification_preferences np ON np.user_id = g.user_id
LEFT JOIN public.keys_member_settings ks ON ks.user_id = g.user_id
WHERE g.level >= 2
  AND coalesce(ks.show_grade, true)
  AND public.profile_visible_to_viewer(g.user_id, np.profile_visibility)
  AND (
    EXISTS (SELECT 1 FROM public.feature_flags f WHERE f.key = 'keys_enabled' AND f.enabled)
    OR EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = auth.uid() AND ur.role::text = 'admin')
  );

REVOKE ALL ON public.member_grades_public FROM PUBLIC;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.member_grades_public FROM anon, authenticated;
GRANT SELECT ON public.member_grades_public TO anon, authenticated;

-- 5. Le détail du membre connecté ------------------------------------------------------

CREATE OR REPLACE FUNCTION public.keys_my_grade()
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  -- cle2_grades
  SELECT jsonb_build_object(
    'level', coalesce(g.level, 1),
    'sitter_level', coalesce(g.sitter_level, 1),
    'owner_level', coalesce(g.owner_level, 1),
    'points', coalesce(g.points, 0),
    'facts', coalesce(g.facts, 0),
    'families', coalesce(g.families, 0),
    'published', coalesce(g.published, false),
    'owner_sits', coalesce(g.owner_sits, 0),
    'returning_sitter', coalesce(g.returning_sitter, false),
    'commune', p.city,
    'show_grade', coalesce(ks.show_grade, true))
  FROM (SELECT auth.uid() AS uid) me
  JOIN public.profiles p ON p.id = me.uid
  LEFT JOIN public.keys_grade_stats g ON g.user_id = me.uid
  LEFT JOIN public.keys_member_settings ks ON ks.user_id = me.uid;
$function$;

REVOKE ALL ON FUNCTION public.keys_my_grade() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.keys_my_grade() TO authenticated;
REVOKE ALL ON FUNCTION public.keys_grade_level(integer, integer, integer, boolean, integer, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.keys_grade_level(integer, integer, integer, boolean, integer, boolean) TO authenticated;

-- 6. Rattrapage : compte des lignes créées -------------------------------------------

CREATE OR REPLACE FUNCTION public.keys_backfill(p_since timestamptz DEFAULT NULL, p_origin text DEFAULT 'backfill')
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  -- cle1_registre
  -- cle2_grades : compte des lignes par différence, lu avant et après.
  r record;
  v_started timestamptz := clock_timestamp();
  v_lines_before bigint := (SELECT count(*) FROM public.keys_ledger l WHERE l.origin = p_origin);
  v_points_before bigint := (SELECT coalesce(sum(l.points), 0) FROM public.keys_ledger l WHERE l.origin = p_origin);
  v_since timestamptz := coalesce(p_since, '-infinity'::timestamptz);
BEGIN
  -- Annonces publiées.
  FOR r IN SELECT s.id, s.user_id, s.published_at FROM public.sits s
           WHERE s.published_at IS NOT NULL AND s.published_at >= v_since
             AND NOT EXISTS (SELECT 1 FROM public.keys_ledger l WHERE l.source_id = s.id
                             AND l.action_code IN ('premiere_annonce', 'annonce_publiee'))
           ORDER BY s.published_at, s.id LOOP
    PERFORM public.keys_sit_published(r.id, r.user_id, r.published_at, p_origin);
  END LOOP;

  -- Gardes terminées (statut completed, ou passée par completed avant l'archivage).
  FOR r IN SELECT s.id, s.user_id,
                  coalesce((SELECT min(h.changed_at) FROM public.sit_status_history h
                            WHERE h.sit_id = s.id AND h.new_status::text = 'completed'),
                           s.end_date::timestamptz, s.updated_at) AS done_at
           FROM public.sits s
           WHERE (s.status::text = 'completed'
                  OR EXISTS (SELECT 1 FROM public.sit_status_history h
                             WHERE h.sit_id = s.id AND h.new_status::text = 'completed'))
             AND EXISTS (SELECT 1 FROM public.applications a WHERE a.sit_id = s.id AND a.status::text = 'accepted')
             AND (p_since IS NULL OR s.updated_at >= v_since
                  OR EXISTS (SELECT 1 FROM public.sit_status_history h
                             WHERE h.sit_id = s.id AND h.new_status::text = 'completed' AND h.changed_at >= v_since))
           ORDER BY 3, s.id LOOP
    PERFORM public.keys_sit_completed(r.id, r.user_id, r.done_at, p_origin);
  END LOOP;

  -- Candidatures envoyées.
  FOR r IN SELECT a.id, a.sitter_id, a.created_at FROM public.applications a
           WHERE a.created_at >= v_since
             AND NOT EXISTS (SELECT 1 FROM public.keys_ledger l WHERE l.source_id = a.id AND l.action_code = 'candidature')
           ORDER BY a.created_at, a.id LOOP
    PERFORM public.keys_award(r.sitter_id, 'candidature', 'applications', r.id, r.created_at, NULL, NULL, p_origin);
  END LOOP;

  -- Candidatures suivies d'une réponse : premier message du propriétaire après
  -- la candidature, refus daté, ou confirmation de la garde pour une acceptée.
  FOR r IN SELECT x.* FROM (
             SELECT a.id, a.sit_id, a.sitter_id, a.created_at,
                    least(
                      (SELECT min(m.created_at) FROM public.conversations c
                         JOIN public.messages m ON m.conversation_id = c.id
                       WHERE c.sit_id = a.sit_id AND c.sitter_id = a.sitter_id
                         AND c.owner_id = s.user_id AND m.sender_id = s.user_id
                         AND NOT coalesce(m.is_system, false) AND m.created_at >= a.created_at),
                      CASE WHEN a.status::text = 'rejected' THEN a.declined_at END,
                      CASE WHEN a.status::text = 'accepted' THEN
                        (SELECT min(h.changed_at) FROM public.sit_status_history h
                         WHERE h.sit_id = a.sit_id AND h.new_status::text = 'confirmed' AND h.changed_at >= a.created_at) END
                    ) AS answered_at
             FROM public.applications a
             JOIN public.sits s ON s.id = a.sit_id
             WHERE (a.status::text IN ('discussing', 'accepted')
                    OR (a.status::text = 'rejected' AND a.declined_at IS NOT NULL))
               AND (p_since IS NULL OR a.created_at >= p_since - interval '30 days')
               AND NOT EXISTS (SELECT 1 FROM public.keys_ledger l WHERE l.source_id = a.id AND l.action_code = 'candidature_reponse')
           ) x
           WHERE coalesce(x.answered_at, x.created_at) >= v_since
           ORDER BY coalesce(x.answered_at, x.created_at), x.id LOOP
    PERFORM public.keys_application_answered(r.id, r.sit_id, r.sitter_id, r.created_at, r.answered_at, p_origin);
  END LOOP;

  -- Trois invitations sur une annonce : date de la troisième.
  FOR r IN SELECT y.sit_id, y.owner_id, y.created_at FROM (
             SELECT i.sit_id, i.owner_id, i.created_at,
                    row_number() OVER (PARTITION BY i.sit_id ORDER BY i.created_at, i.id) AS rn
             FROM public.sit_invitations i WHERE i.kind = 'invite') y
           WHERE y.rn = 3 AND y.created_at >= v_since
           ORDER BY y.created_at LOOP
    PERFORM public.keys_award(r.owner_id, 'invitations_3', 'sits', r.sit_id, r.created_at, r.sit_id, NULL, p_origin);
  END LOOP;

  -- Avis de garde publiés.
  FOR r IN SELECT v.id, v.reviewer_id, v.reviewee_id, v.sit_id, v.created_at FROM public.reviews v
           WHERE coalesce(v.published, false) AND v.moderation_hidden_at IS NULL AND v.sit_id IS NOT NULL
             AND coalesce(v.review_type, 'garde') = 'garde' AND v.created_at >= v_since
           ORDER BY v.created_at, v.id LOOP
    PERFORM public.keys_review_published(r.id, r.reviewer_id, r.reviewee_id, r.sit_id, r.created_at, p_origin);
  END LOOP;

  -- Besoins et offres publiés.
  FOR r IN SELECT m.id, m.user_id, m.created_at FROM public.small_missions m
           WHERE m.created_at >= v_since
             AND NOT EXISTS (SELECT 1 FROM public.keys_ledger l WHERE l.source_id = m.id AND l.action_code = 'entraide_publiee')
           ORDER BY m.created_at, m.id LOOP
    PERFORM public.keys_award(r.user_id, 'entraide_publiee', 'small_missions', r.id, r.created_at, NULL, NULL, p_origin);
  END LOOP;

  -- Coups de main réalisés.
  FOR r IN SELECT m.id, m.user_id, coalesce(m.closed_at, m.updated_at) AS done_at FROM public.small_missions m
           WHERE m.status::text = 'completed' AND coalesce(m.closed_at, m.updated_at) >= v_since
           ORDER BY 3, m.id LOOP
    PERFORM public.keys_mission_completed(r.id, r.user_id, r.done_at, p_origin);
  END LOOP;

  -- « Je peux » envoyés.
  FOR r IN SELECT x.id, x.responder_id, x.created_at FROM public.small_mission_responses x
           WHERE x.created_at >= v_since
             AND NOT EXISTS (SELECT 1 FROM public.keys_ledger l WHERE l.source_id = x.id AND l.action_code = 'je_peux')
           ORDER BY x.created_at, x.id LOOP
    PERFORM public.keys_award(r.responder_id, 'je_peux', 'small_mission_responses', r.id, r.created_at, NULL, NULL, p_origin);
  END LOOP;

  -- Sorties publiées.
  FOR r IN SELECT o.id, o.organizer_id, o.created_at FROM public.outings o
           WHERE o.hidden_at IS NULL AND o.created_at >= v_since
           ORDER BY o.created_at, o.id LOOP
    PERFORM public.keys_award(r.organizer_id, 'sortie_publiee', 'outings', r.id, r.created_at, NULL, NULL, p_origin);
  END LOOP;

  -- Sorties tenues : date passée, non annulée, 3 inscrits présents ou plus.
  FOR r IN SELECT o.id, o.organizer_id, o.starts_at FROM public.outings o
           WHERE o.status = 'open' AND o.hidden_at IS NULL AND o.cancelled_at IS NULL
             AND o.starts_at < now()
             AND (SELECT count(*) FROM public.outing_attendees t
                  WHERE t.outing_id = o.id AND t.status = 'going' AND t.user_id <> o.organizer_id) >= 3
           ORDER BY o.starts_at, o.id LOOP
    PERFORM public.keys_award(r.organizer_id, 'sortie_tenue', 'outings', r.id, r.starts_at, NULL, NULL, p_origin);
    PERFORM public.keys_award(t.user_id, 'sortie_rejointe', 'outings', r.id, r.starts_at, NULL, NULL, p_origin)
    FROM public.outing_attendees t
    WHERE t.outing_id = r.id AND t.status = 'going' AND t.user_id <> r.organizer_id;
  END LOOP;

  -- Profil complété à 60 % (date du relevé, aucune date connue avant).
  FOR r IN SELECT p.id FROM public.profiles p
           WHERE coalesce(p.profile_completion, 0) >= 60 AND p.account_status = 'active'
             AND NOT EXISTS (SELECT 1 FROM public.keys_ledger l WHERE l.user_id = p.id AND l.action_code = 'profil_60')
           ORDER BY p.created_at, p.id LOOP
    PERFORM public.keys_award(r.id, 'profil_60', 'profiles', r.id, now(), NULL, NULL, p_origin);
  END LOOP;

  -- Identité vérifiée.
  FOR r IN SELECT p.id FROM public.profiles p
           WHERE coalesce(p.identity_verified, false) AND p.account_status = 'active'
             AND NOT EXISTS (SELECT 1 FROM public.keys_ledger l WHERE l.user_id = p.id AND l.action_code = 'identite_verifiee')
           ORDER BY p.created_at, p.id LOOP
    PERFORM public.keys_award(r.id, 'identite_verifiee', 'profiles', r.id, now(), NULL, NULL, p_origin);
  END LOOP;

  -- Guide de la maison rempli (publié), une fois par logement.
  FOR r IN SELECT g.user_id, g.property_id, g.updated_at FROM public.house_guides g
           WHERE coalesce(g.published, false)
             AND NOT EXISTS (SELECT 1 FROM public.keys_ledger l WHERE l.source_id = g.property_id AND l.action_code = 'guide_maison')
           ORDER BY g.updated_at, g.id LOOP
    PERFORM public.keys_award(r.user_id, 'guide_maison', 'properties', r.property_id, r.updated_at, NULL, NULL, p_origin);
  END LOOP;

  -- Parrainage : le membre parrainé a publié une annonce ou réalisé une garde.
  FOR r IN SELECT f.referrer_id, f.referred_id,
                  coalesce((SELECT min(s.published_at) FROM public.sits s WHERE s.user_id = f.referred_id),
                           (SELECT min(h.changed_at) FROM public.applications a
                              JOIN public.sit_status_history h ON h.sit_id = a.sit_id AND h.new_status::text = 'completed'
                            WHERE a.sitter_id = f.referred_id AND a.status::text = 'accepted'),
                           now()) AS done_at
           FROM public.referrals f
           WHERE f.referrer_id IS NOT NULL AND f.referred_id IS NOT NULL
             AND (EXISTS (SELECT 1 FROM public.sits s WHERE s.user_id = f.referred_id AND s.published_at IS NOT NULL)
                  OR EXISTS (SELECT 1 FROM public.applications a
                             JOIN public.sits s ON s.id = a.sit_id
                             WHERE a.sitter_id = f.referred_id AND a.status::text = 'accepted'
                               AND s.status::text IN ('completed', 'archived')))
           ORDER BY 3 LOOP
    PERFORM public.keys_award(r.referrer_id, 'parrainage', 'referrals', r.referred_id, r.done_at, NULL, NULL, p_origin);
  END LOOP;

  RETURN jsonb_build_object(
    'origin', p_origin,
    'since', p_since,
    'lines', (SELECT count(*) FROM public.keys_ledger l WHERE l.origin = p_origin) - v_lines_before,
    'points', (SELECT coalesce(sum(l.points), 0) FROM public.keys_ledger l WHERE l.origin = p_origin) - v_points_before,
    'duration_ms', round(extract(epoch FROM clock_timestamp() - v_started) * 1000));
END;
$function$;

REVOKE ALL ON FUNCTION public.keys_backfill(timestamptz, text) FROM PUBLIC, anon, authenticated;
