-- Lot ANI1 (15/12/2026). Repère : ani1_animaux_non_renseignes.
-- Sauvegarde des lignes touchées, plus aucune valeur par défaut sur solitude, balade et activité,
-- trio par défaut remis à vide, Observatoire calculé sur les animaux renseignés. Rejouable.

CREATE SCHEMA IF NOT EXISTS backup;

CREATE TABLE IF NOT EXISTS backup._backup_pets_trio_20261215 AS
  SELECT id, alone_duration, walk_duration, activity_level, now() AS saved_at
    FROM public.pets
   WHERE alone_duration = 'never' AND walk_duration = 'none' AND activity_level = 'moderate';

REVOKE ALL ON TABLE backup._backup_pets_trio_20261215 FROM PUBLIC, anon, authenticated;

ALTER TABLE public.pets
  ALTER COLUMN alone_duration DROP DEFAULT,
  ALTER COLUMN walk_duration DROP DEFAULT,
  ALTER COLUMN activity_level DROP DEFAULT;

UPDATE public.pets
   SET alone_duration = NULL, walk_duration = NULL, activity_level = NULL
 WHERE alone_duration = 'never' AND walk_duration = 'none' AND activity_level = 'moderate';

COMMENT ON COLUMN public.pets.alone_duration IS 'ani1_animaux_non_renseignes : vide tant que le propriétaire n''a rien choisi, aucune valeur par défaut.';
COMMENT ON COLUMN public.pets.walk_duration IS 'ani1_animaux_non_renseignes : vide tant que le propriétaire n''a rien choisi, aucune valeur par défaut.';
COMMENT ON COLUMN public.pets.activity_level IS 'ani1_animaux_non_renseignes : vide tant que le propriétaire n''a rien choisi, aucune valeur par défaut.';

CREATE OR REPLACE FUNCTION public.get_species_breakdown()
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
WITH
 tot_pets AS (SELECT count(*)::numeric AS n FROM public.pets),
 tot_seul AS (SELECT count(*)::numeric AS n FROM public.pets WHERE alone_duration IS NOT NULL),
 tot_acti AS (SELECT count(*)::numeric AS n FROM public.pets WHERE activity_level IS NOT NULL),
 tot_prop AS (SELECT count(*)::numeric AS n FROM public.properties),
 esp AS (SELECT jsonb_agg(jsonb_build_object('cle', species::text, 'nombre', n,
          'part_pourcent', round(100.0*n/(SELECT n FROM tot_pets),1)) ORDER BY n DESC) AS j
         FROM (SELECT species, count(*) n FROM public.pets GROUP BY 1) x),
 seul AS (SELECT jsonb_agg(jsonb_build_object('cle', alone_duration::text, 'nombre', n,
          'part_pourcent', round(100.0*n/NULLIF((SELECT n FROM tot_seul),0),1)) ORDER BY n DESC) AS j
          FROM (SELECT alone_duration, count(*) n FROM public.pets WHERE alone_duration IS NOT NULL GROUP BY 1) x),
 acti AS (SELECT jsonb_agg(jsonb_build_object('cle', activity_level::text, 'nombre', n,
          'part_pourcent', round(100.0*n/NULLIF((SELECT n FROM tot_acti),0),1)) ORDER BY n DESC) AS j
          FROM (SELECT activity_level, count(*) n FROM public.pets WHERE activity_level IS NOT NULL GROUP BY 1) x),
 ltyp AS (SELECT jsonb_agg(jsonb_build_object('cle', type::text, 'nombre', n,
          'part_pourcent', round(100.0*n/(SELECT n FROM tot_prop),1)) ORDER BY n DESC) AS j
          FROM (SELECT type, count(*) n FROM public.properties WHERE type IS NOT NULL GROUP BY 1) x),
 lenv AS (SELECT jsonb_agg(jsonb_build_object('cle', environment::text, 'nombre', n,
          'part_pourcent', round(100.0*n/(SELECT n FROM tot_prop),1)) ORDER BY n DESC) AS j
          FROM (SELECT environment, count(*) n FROM public.properties WHERE environment IS NOT NULL GROUP BY 1) x)
SELECT jsonb_build_object(
  'total_animaux', (SELECT n FROM tot_pets),
  'animaux_autonomie_renseignee', (SELECT n FROM tot_seul),
  'animaux_activite_renseignee', (SELECT n FROM tot_acti),
  'total_logements', (SELECT n FROM tot_prop),
  'total_membres', (SELECT count(*) FROM public.profiles),
  'departements_couverts', (SELECT count(DISTINCT departement_code) FROM public.profiles WHERE departement_code IS NOT NULL),
  'par_espece', coalesce((SELECT j FROM esp), '[]'::jsonb),
  'par_autonomie', coalesce((SELECT j FROM seul), '[]'::jsonb),
  'par_niveau_activite', coalesce((SELECT j FROM acti), '[]'::jsonb),
  'par_type_logement', coalesce((SELECT j FROM ltyp), '[]'::jsonb),
  'par_environnement', coalesce((SELECT j FROM lenv), '[]'::jsonb),
  'calcule_le', to_char(now() AT TIME ZONE 'Europe/Paris', 'YYYY-MM-DD'),
  'repere', 'ani1_animaux_non_renseignes'
);
$function$;

COMMENT ON FUNCTION public.get_species_breakdown() IS 'ani1_animaux_non_renseignes : parts de l''autonomie et de l''activité calculées sur les animaux renseignés.';