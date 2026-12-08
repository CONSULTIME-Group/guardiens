-- Lot CLE2c (8 décembre 2026) : Figure du quartier, une présence régulière.
-- Repère : cle2_semaines_actives.
--
-- Pourquoi : audit des quêtes (CLE3) du 08/12. Sur 28 jours, la moitié des
-- membres qui ont un geste au registre gagnent 20 points ou moins, les 10 %
-- les plus actifs 50 ; trois quêtes de 10 à 30 points par semaine en
-- donneraient jusqu'à 300 par mois. Décision de Jérémie (« ok bah go ») :
-- garder les points des quêtes et revoir les paliers. Le grade 3 du chemin
-- gardien demande 200 points sur au moins 4 semaines actives différentes
-- (semaine de Paris avec au moins une ligne au registre), ce que dit la page
-- publique : « une présence régulière ». Chemin propriétaire et grades 4 à 6
-- inchangés (les faits confirmés les bornent déjà).
--
-- 1. keys_grade_level à sept paramètres (p_weeks), exécutable par anon et
--    authenticated : la vue publique l'appelle (leçon de 0205).
-- 2. keys_grade_stats : colonne active_weeks en fin de vue, niveaux recalculés.
-- 3. keys_my_grade rend active_weeks.
-- 4. L'ancienne keys_grade_level à six paramètres est retirée.

CREATE OR REPLACE FUNCTION public.keys_grade_level(
  p_points integer, p_facts integer, p_families integer,
  p_published boolean, p_owner_sits integer, p_returning boolean, p_weeks integer)
RETURNS TABLE (sitter_level integer, owner_level integer, level integer)
LANGUAGE sql
IMMUTABLE
SET search_path TO 'public'
AS $function$
  -- cle2_semaines_actives
  WITH s AS (
    SELECT
      CASE
        WHEN p_points >= 3000 AND p_facts >= 25 AND p_families >= 3 THEN 6
        WHEN p_points >= 1500 AND p_facts >= 10 THEN 5
        WHEN p_points >= 600 AND p_facts >= 3 THEN 4
        WHEN p_points >= 200 AND p_weeks >= 4 THEN 3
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

REVOKE ALL ON FUNCTION public.keys_grade_level(integer, integer, integer, boolean, integer, boolean, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.keys_grade_level(integer, integer, integer, boolean, integer, boolean, integer) TO anon, authenticated;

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
weeks AS (
  -- Semaines de Paris où le membre a au moins une ligne au registre.
  SELECT l.user_id, count(DISTINCT date_trunc('week', l.occurred_at AT TIME ZONE 'Europe/Paris'))::integer AS active_weeks
  FROM public.keys_ledger l
  WHERE l.reverses_id IS NULL
    AND NOT EXISTS (SELECT 1 FROM public.keys_ledger r WHERE r.reverses_id = l.id)
  GROUP BY l.user_id
),
base AS (
  SELECT p.user_id,
         p.points,
         coalesce(fa.facts, 0) AS facts,
         coalesce(fa.families, 0) AS families,
         EXISTS (SELECT 1 FROM public.sits s WHERE s.user_id = p.user_id AND s.published_at IS NOT NULL) AS published,
         coalesce(oa.owner_sits, 0) AS owner_sits,
         (rs.user_id IS NOT NULL) AS returning_sitter,
         coalesce(w.active_weeks, 0) AS active_weeks
  FROM pts p
  LEFT JOIN fact_agg fa ON fa.user_id = p.user_id
  LEFT JOIN owner_agg oa ON oa.user_id = p.user_id
  LEFT JOIN returning_sitter rs ON rs.user_id = p.user_id
  LEFT JOIN weeks w ON w.user_id = p.user_id
)
SELECT b.user_id, b.points, b.facts, b.families, b.published, b.owner_sits, b.returning_sitter,
       g.sitter_level, g.owner_level, g.level, b.active_weeks
FROM base b
CROSS JOIN LATERAL public.keys_grade_level(b.points, b.facts, b.families, b.published, b.owner_sits, b.returning_sitter, b.active_weeks) g;

REVOKE ALL ON public.keys_grade_stats FROM PUBLIC;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.keys_grade_stats FROM anon, authenticated;
REVOKE SELECT ON public.keys_grade_stats FROM anon, authenticated;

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
    'active_weeks', coalesce(g.active_weeks, 0),
    'commune', p.city,
    'show_grade', coalesce(ks.show_grade, true))
  FROM (SELECT auth.uid() AS uid) me
  JOIN public.profiles p ON p.id = me.uid
  LEFT JOIN public.keys_grade_stats g ON g.user_id = me.uid
  LEFT JOIN public.keys_member_settings ks ON ks.user_id = me.uid;
$function$;

REVOKE ALL ON FUNCTION public.keys_my_grade() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.keys_my_grade() TO authenticated;

DROP FUNCTION IF EXISTS public.keys_grade_level(integer, integer, integer, boolean, integer, boolean);
