-- Lot SEC3 (30 novembre 2026) : quatre fonctions SECURITY DEFINER du schéma
-- public sans usage visiteur se ferment aux visiteurs (anon et PUBLIC).
-- Repère : sec3_fonctions_visiteurs.
--
-- Pourquoi : conseil du 30/11/2026, décision 4 (« ok je suis tes reco »).
-- Base du 30/11/2026 : 35 fonctions SECURITY DEFINER du schéma public
-- exécutables par anon. Ces quatre-là n'ont aucun appel visiteur :
--  - count_mission_notification_audience(double precision, double precision,
--    integer, text) : aucun appel (site, fonctions serveur, base) ;
--  - search_alma_knowledge(text, integer) : appelée seulement par alma-chat,
--    avec le client de service (adminClient) ;
--  - get_sitter_country_map() : aucun appel ;
--  - mutual_aid_radius_km(uuid, numeric, numeric) : appelée seulement par des
--    fonctions SECURITY DEFINER (mission_audience, mission_wave_audience_floor,
--    mission_wave_audience_preview, mutual_aid_weekly_digest_plan,
--    my_mutual_aid_radius_km), qui s'exécutent avec les droits de leur
--    propriétaire.
-- Aucune règle d'accès (pg_policies), aucune vue, aucune vue matérialisée ni
-- aucune tâche pg_cron ne les cite (relevé du 30/11/2026).
--
-- Après : 31 fonctions SECURITY DEFINER exécutables par anon. Les membres
-- connectés (authenticated) et le rôle service gardent l'exécution. Aucun
-- autre droit ne change.

REVOKE EXECUTE ON FUNCTION public.count_mission_notification_audience(double precision, double precision, integer, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.count_mission_notification_audience(double precision, double precision, integer, text) TO authenticated, service_role;

REVOKE EXECUTE ON FUNCTION public.search_alma_knowledge(text, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.search_alma_knowledge(text, integer) TO authenticated, service_role;

REVOKE EXECUTE ON FUNCTION public.get_sitter_country_map() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_sitter_country_map() TO authenticated, service_role;

REVOKE EXECUTE ON FUNCTION public.mutual_aid_radius_km(uuid, numeric, numeric) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.mutual_aid_radius_km(uuid, numeric, numeric) TO authenticated, service_role;
