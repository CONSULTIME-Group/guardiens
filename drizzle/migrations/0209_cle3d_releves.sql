-- Lot CLE3d (8 décembre 2026) : relevés des quêtes.
-- Repère : cle3d_releves.
--
-- Pourquoi : audit des branchements des points demandé par Jérémie le 08/12
-- (« vérifie surtout que les branchements sont faits pour que les points
-- comptent correctement »). Cinq quêtes ne se terminaient que par une ligne du
-- registre, qui peut manquer alors que le geste est fait :
-- - « Répondez à vos candidats » : reponse_72h ne paie qu'une réponse sous
--   72 h, or la quête vise la candidature en attente la plus ancienne ;
-- - « Invitez trois gardiens » : invitations_3 se paie une fois par annonce ;
-- - « Remplissez le guide de la maison » : guide_maison est payé par la
--   reprise de nuit (4 h 41 UTC), après le relevé des quêtes (3 h 53 UTC) ;
-- - « Laissez votre avis » et « Menez votre coup de main jusqu'au bout » :
--   relevé de secours, comme pour les autres quêtes du registre.
-- keys_quest_profile_done gagne ces cinq relevés, lus sur le contexte de la
-- quête du membre. Corps identique à 0207 pour le reste.

CREATE OR REPLACE FUNCTION public.keys_quest_profile_done(p_user uuid, p_code text, p_week date)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  -- cle3_quetes, cle3d_releves
  SELECT CASE p_code
    WHEN 'galerie' THEN (SELECT count(*) FROM public.sitter_gallery g WHERE g.user_id = p_user) >= 3
    WHEN 'disponibilites' THEN EXISTS (
      SELECT 1 FROM public.sitter_profiles sp WHERE sp.user_id = p_user
        AND sp.availability_dates IS NOT NULL AND sp.availability_dates <> 'null'::jsonb
        AND sp.availability_dates <> '[]'::jsonb AND sp.availability_dates <> '{}'::jsonb)
    WHEN 'alerte' THEN EXISTS (SELECT 1 FROM public.alert_preferences a WHERE a.user_id = p_user AND coalesce(a.active, true))
    WHEN 'logement_animaux' THEN EXISTS (
      SELECT 1 FROM public.properties pr WHERE pr.user_id = p_user
        AND coalesce(btrim(pr.description), '') <> ''
        AND EXISTS (SELECT 1 FROM public.pets pe WHERE pe.property_id = pr.id))
    WHEN 'savoir_faire' THEN EXISTS (
      SELECT 1 FROM public.profiles p WHERE p.id = p_user
        AND (coalesce(array_length(p.skill_categories, 1), 0) > 0
             OR (p.custom_skills IS NOT NULL AND p.custom_skills NOT IN ('null'::jsonb, '[]'::jsonb, '{}'::jsonb))))
    WHEN 'rejoindre_sortie' THEN EXISTS (
      SELECT 1 FROM public.outing_attendees t
      WHERE t.user_id = p_user AND t.status = 'going' AND t.created_at >= (p_week::timestamp AT TIME ZONE 'Europe/Paris'))
    -- Relevés de secours des quêtes du registre : le geste est fait, mais le
    -- registre ne l'a pas payé (plafond atteint, prime du lendemain).
    WHEN 'profil_complet' THEN EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = p_user AND coalesce(p.profile_completion, 0) >= 60)
    WHEN 'identite' THEN EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = p_user AND coalesce(p.identity_verified, false))
    WHEN 'publier_dates' THEN EXISTS (
      SELECT 1 FROM public.sits s WHERE s.user_id = p_user AND s.published_at >= (p_week::timestamp AT TIME ZONE 'Europe/Paris'))
    WHEN 'hiver_publier' THEN EXISTS (
      SELECT 1 FROM public.sits s WHERE s.user_id = p_user AND s.published_at >= (p_week::timestamp AT TIME ZONE 'Europe/Paris'))
    WHEN 'postuler' THEN EXISTS (
      SELECT 1 FROM public.applications a WHERE a.sitter_id = p_user AND a.created_at >= (p_week::timestamp AT TIME ZONE 'Europe/Paris'))
    WHEN 'hiver_postuler' THEN EXISTS (
      SELECT 1 FROM public.applications a WHERE a.sitter_id = p_user AND a.created_at >= (p_week::timestamp AT TIME ZONE 'Europe/Paris'))
    WHEN 'repondre_besoin' THEN EXISTS (
      SELECT 1 FROM public.small_mission_responses r WHERE r.responder_id = p_user AND r.created_at >= (p_week::timestamp AT TIME ZONE 'Europe/Paris'))
    WHEN 'proposer_sortie' THEN EXISTS (
      SELECT 1 FROM public.outings o WHERE o.organizer_id = p_user AND o.created_at >= (p_week::timestamp AT TIME ZONE 'Europe/Paris'))
    WHEN 'lancer' THEN EXISTS (
      SELECT 1 FROM public.small_missions m WHERE m.user_id = p_user AND m.created_at >= (p_week::timestamp AT TIME ZONE 'Europe/Paris'))
      OR EXISTS (
      SELECT 1 FROM public.outings o WHERE o.organizer_id = p_user AND o.created_at >= (p_week::timestamp AT TIME ZONE 'Europe/Paris'))
    WHEN 'repondre_invitation' THEN NOT EXISTS (
      SELECT 1 FROM public.sit_invitations i
      WHERE i.sitter_id = p_user AND i.kind = 'invite' AND i.status IN ('sent', 'viewed')
        AND i.id = (SELECT (mq.context->>'invitation_id')::uuid FROM public.keys_member_quests mq
                    WHERE mq.user_id = p_user AND mq.week_start = p_week AND mq.quest_code = 'repondre_invitation')
        AND NOT EXISTS (SELECT 1 FROM public.applications a WHERE a.sit_id = i.sit_id AND a.sitter_id = p_user))
    WHEN 'fetes_publier' THEN EXISTS (
      SELECT 1 FROM public.sits s WHERE s.user_id = p_user AND s.published_at >= (p_week::timestamp AT TIME ZONE 'Europe/Paris'))
    WHEN 'fetes_postuler' THEN EXISTS (
      SELECT 1 FROM public.applications a WHERE a.sitter_id = p_user AND a.created_at >= (p_week::timestamp AT TIME ZONE 'Europe/Paris'))
    WHEN 'proposer_aide' THEN EXISTS (
      SELECT 1 FROM public.small_missions m WHERE m.user_id = p_user AND m.mission_type::text = 'offre'
        AND m.created_at >= (p_week::timestamp AT TIME ZONE 'Europe/Paris'))
    WHEN 'demander_aide' THEN EXISTS (
      SELECT 1 FROM public.small_missions m WHERE m.user_id = p_user AND m.mission_type::text = 'besoin'
        AND m.created_at >= (p_week::timestamp AT TIME ZONE 'Europe/Paris'))
    WHEN 'projet_participatif' THEN EXISTS (
      SELECT 1 FROM public.small_missions m WHERE m.user_id = p_user AND m.category::text = 'projet'
        AND m.created_at >= (p_week::timestamp AT TIME ZONE 'Europe/Paris'))
    WHEN 'soiree_jeux' THEN EXISTS (
      SELECT 1 FROM public.outings o WHERE o.organizer_id = p_user AND o.category = 'jeux'
        AND o.created_at >= (p_week::timestamp AT TIME ZONE 'Europe/Paris'))
    WHEN 'balade_chiens' THEN EXISTS (
      SELECT 1 FROM public.outings o WHERE o.organizer_id = p_user AND o.category IN ('chiens', 'balades')
        AND o.created_at >= (p_week::timestamp AT TIME ZONE 'Europe/Paris'))
    WHEN 'atelier' THEN EXISTS (
      SELECT 1 FROM public.outings o WHERE o.organizer_id = p_user AND o.category = 'ateliers'
        AND o.created_at >= (p_week::timestamp AT TIME ZONE 'Europe/Paris'))
    WHEN 'bio' THEN EXISTS (
      SELECT 1 FROM public.profiles p WHERE p.id = p_user AND char_length(btrim(coalesce(p.bio, ''))) >= 80)
    WHEN 'photos_logement' THEN EXISTS (
      SELECT 1 FROM public.properties pr WHERE pr.user_id = p_user AND coalesce(array_length(pr.photos, 1), 0) >= 3)
    WHEN 'photos_animaux' THEN NOT EXISTS (
      SELECT 1 FROM public.pets pe JOIN public.properties pr ON pr.id = pe.property_id
      WHERE pr.user_id = p_user AND coalesce(btrim(pe.photo_url), '') = '')
    -- Lot CLE3d : relevés des quêtes dont le geste peut se faire sans ligne au
    -- registre (réponse après 72 h, invitation déjà comptée, prime du lendemain).
    WHEN 'repondre_candidats' THEN ((SELECT mq.context FROM public.keys_member_quests mq WHERE mq.user_id = p_user AND mq.week_start = p_week AND mq.quest_code = 'repondre_candidats')->>'sit_id') IS NOT NULL AND (
      SELECT count(*) FROM public.applications a
      WHERE a.sit_id = ((SELECT mq.context FROM public.keys_member_quests mq WHERE mq.user_id = p_user AND mq.week_start = p_week AND mq.quest_code = 'repondre_candidats')->>'sit_id')::uuid
        AND a.status::text IN ('pending', 'viewed'))
      < coalesce(((SELECT mq.context FROM public.keys_member_quests mq WHERE mq.user_id = p_user AND mq.week_start = p_week AND mq.quest_code = 'repondre_candidats')->>'count')::int, 1)
    WHEN 'inviter_gardiens' THEN (
      SELECT count(*) FROM public.sit_invitations i
      WHERE i.sit_id = ((SELECT mq.context FROM public.keys_member_quests mq WHERE mq.user_id = p_user AND mq.week_start = p_week AND mq.quest_code = 'inviter_gardiens')->>'sit_id')::uuid AND i.kind = 'invite') >= 3
    WHEN 'guide_maison' THEN EXISTS (
      SELECT 1 FROM public.house_guides g
      WHERE g.property_id = ((SELECT mq.context FROM public.keys_member_quests mq WHERE mq.user_id = p_user AND mq.week_start = p_week AND mq.quest_code = 'guide_maison')->>'property_id')::uuid AND coalesce(g.published, false))
    WHEN 'laisser_avis' THEN EXISTS (
      SELECT 1 FROM public.reviews v
      WHERE v.sit_id = ((SELECT mq.context FROM public.keys_member_quests mq WHERE mq.user_id = p_user AND mq.week_start = p_week AND mq.quest_code = 'laisser_avis')->>'sit_id')::uuid AND v.reviewer_id = p_user)
    WHEN 'mener_coup_de_main' THEN EXISTS (
      SELECT 1 FROM public.small_missions m
      WHERE m.id = ((SELECT mq.context FROM public.keys_member_quests mq WHERE mq.user_id = p_user AND mq.week_start = p_week AND mq.quest_code = 'mener_coup_de_main')->>'mission_id')::uuid AND m.status::text = 'completed')
    ELSE false
  END;
$function$;

REVOKE ALL ON FUNCTION public.keys_quest_profile_done(uuid, text, date) FROM PUBLIC, anon, authenticated;
