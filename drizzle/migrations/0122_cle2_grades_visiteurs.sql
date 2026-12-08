-- Lot CLE2b (8 décembre 2026) : grade public lisible par un visiteur.
-- Repère : cle2_grades_visiteurs.
--
-- Pourquoi : recette en production du 08/12 après 0204. La vue
-- member_grades_public appelle keys_grade_level, et PostgreSQL vérifie le
-- droit d'exécution d'une fonction appelée dans une vue pour le lecteur, pas
-- pour le propriétaire de la vue. La fonction était fermée à anon : un visiteur
-- recevait 42501 (« permission denied for function keys_grade_level ») au lieu
-- des grades publics.
--
-- keys_grade_level est un calcul pur (seuils, aucune lecture de table) : son
-- exécution par un visiteur ne révèle rien. Les statistiques (keys_grade_stats)
-- et le détail du membre (keys_my_grade) restent fermés aux visiteurs.

GRANT EXECUTE ON FUNCTION public.keys_grade_level(integer, integer, integer, boolean, integer, boolean) TO anon;
