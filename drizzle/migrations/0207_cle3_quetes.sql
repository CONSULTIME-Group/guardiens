-- Lot CLE3 (8 décembre 2026) : quêtes du jeu « Les clés ».
-- Repère : cle3_quetes.
--
-- Pourquoi : cadre final claude/jardin/cadre-final-les-cles-08-decembre-2026.md
-- (section 7), fiche claude/lots/cle3-fiche-de-lot-08-decembre-2026.md, maquette
-- Claude Design « CLE3 Quêtes » refaite après l'audit du 08/12 et validée par
-- Jérémie (« Go »). Décisions du 08/12 : groupe témoin abandonné (mesure avant
-- et après), quête toujours faisable « Lancez quelque chose près de chez vous »
-- (besoin, offre, sortie ou projet participatif publiés) pour les deux rôles,
-- points des quêtes de 10 à 30.
--
-- 1. keys_quests : catalogue de 33 quêtes (texte, lien, points, fin par un geste
--    du registre ou par un relevé du profil, priorité, saison).
-- 2. keys_member_quests : trois quêtes par membre et par semaine de Paris.
-- 3. keys_quest_candidates : quêtes faisables pour un membre, dans l'ordre de
--    choix ; une quête du coin n'est proposée que si son objet existe dans le
--    rayon du membre.
-- 4. keys_assign_quests (un membre) et keys_assign_week (tâche du lundi,
--    4 h 17 UTC, par run_logged_cron) : idempotentes.
-- 5. Fin de quête : déclencheur AFTER INSERT sur keys_ledger (geste du
--    registre), relevé du profil à la lecture et chaque nuit ; « Quête
--    terminée » payée une fois par quête (source = la quête du membre).
-- 6. keys_my_quests : les quêtes de la semaine du membre connecté et sa série.
-- 7. keys_measure_snapshots et keys_measure_snapshot : relevé des trois
--    indicateurs de la mesure avant et après (admin), écrit le jour de
--    l'ouverture.

-- 1. Catalogue ------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.keys_quests (
  code text PRIMARY KEY,
  famille text NOT NULL,
  role text NOT NULL CHECK (role IN ('owner', 'sitter', 'all')),
  title text NOT NULL,
  why text NOT NULL,
  points integer NOT NULL CHECK (points BETWEEN 10 AND 30),
  cta_label text NOT NULL,
  cta_href text NOT NULL,
  completion_kind text NOT NULL CHECK (completion_kind IN ('ledger', 'profile')),
  completion_actions text[] NOT NULL DEFAULT '{}',
  priority integer NOT NULL,
  season_start date,
  season_end date,
  active boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

REVOKE ALL ON public.keys_quests FROM anon, authenticated;
GRANT ALL ON public.keys_quests TO service_role;
GRANT SELECT ON public.keys_quests TO authenticated;
ALTER TABLE public.keys_quests ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS keys_quests_read ON public.keys_quests;
CREATE POLICY keys_quests_read ON public.keys_quests FOR SELECT TO authenticated USING (true);

INSERT INTO public.keys_quests (code, famille, role, title, why, points, cta_label, cta_href, completion_kind, completion_actions, priority, season_start, season_end) VALUES
  ('profil_complet', 'premiers_pas', 'all', 'Complétez votre profil', 'Une photo, quelques lignes sur vous : c''est ce qu''on lit en premier.', 10, 'Compléter mon profil', '/profile', 'ledger', ARRAY['profil_60'], 10, NULL, NULL),
  ('identite', 'premiers_pas', 'all', 'Faites vérifier votre identité', 'Votre profil passe Visage connu, et votre grade s''affiche.', 15, 'Vérifier mon identité', '/profile?section=identite', 'ledger', ARRAY['identite_verifiee'], 11, NULL, NULL),
  ('publier_dates', 'proprietaire', 'owner', 'Publiez vos dates', 'Les gardiens à proximité sont prévenus dès la publication.', 30, 'Publier mes dates', '/sits/create', 'ledger', ARRAY['premiere_annonce', 'annonce_publiee'], 20, NULL, NULL),
  ('repondre_candidats', 'proprietaire', 'owner', 'Répondez à vos candidats', 'Une réponse sous 72 heures rassure les gardiens qui ont postulé.', 20, 'Voir les candidatures', '/sits/{sit_id}', 'ledger', ARRAY['reponse_72h'], 21, NULL, NULL),
  ('laisser_avis', 'garde', 'all', 'Laissez votre avis sur la garde', 'Votre avis confirme la garde et compte pour vous deux.', 15, 'Écrire mon avis', '/review/{sit_id}', 'ledger', ARRAY['avis_depose'], 22, NULL, NULL),
  ('hiver_publier', 'saison', 'owner', 'Vacances d''hiver : publiez vos dates', 'Les gardes de février se préparent maintenant.', 30, 'Publier mes dates', '/sits/create', 'ledger', ARRAY['premiere_annonce', 'annonce_publiee'], 19, DATE '2026-12-28', DATE '2027-02-20'),
  ('postuler', 'gardien', 'sitter', 'Postulez à une garde qui vous correspond', 'Une garde ouverte dans votre rayon.', 10, 'Voir la garde', '/sits/{sit_id}', 'ledger', ARRAY['candidature'], 30, NULL, NULL),
  ('repondre_besoin', 'entraide', 'all', 'Répondez à un besoin d''entraide', 'Un besoin ouvert près de chez vous.', 10, 'Voir le besoin', '/petites-missions/{mission_id}', 'ledger', ARRAY['je_peux'], 31, NULL, NULL),
  ('rejoindre_sortie', 'sorties', 'all', 'Rejoignez une sortie', 'Une sortie ouverte près de chez vous.', 10, 'Voir la sortie', '/sorties/{outing_slug}', 'profile', '{}', 32, NULL, NULL),
  ('proposer_sortie', 'sorties', 'all', 'Proposez une sortie près de chez vous', 'Une partie de belote, une balade avec les chiens : la première sortie du coin peut venir de vous.', 20, 'Proposer une sortie', '/sorties/proposer', 'ledger', ARRAY['sortie_publiee'], 33, NULL, NULL),
  ('hiver_postuler', 'saison', 'sitter', 'Vacances d''hiver : postulez à une garde', 'Des gardes ouvertes sur les vacances de février.', 15, 'Voir les gardes', '/search', 'ledger', ARRAY['candidature'], 34, DATE '2026-12-28', DATE '2027-02-20'),
  ('inviter_gardiens', 'proprietaire', 'owner', 'Invitez trois gardiens à proximité', 'Une invitation de votre part, et le gardien lit votre annonce en premier.', 15, 'Inviter des gardiens', '/sits/{sit_id}', 'ledger', ARRAY['invitations_3'], 40, NULL, NULL),
  ('guide_maison', 'proprietaire', 'owner', 'Remplissez le guide de la maison', 'Code du portail, habitudes des animaux, vétérinaire : tout ce qu''un gardien lit à son arrivée.', 15, 'Ouvrir le guide', '/house-guide/{property_id}', 'ledger', ARRAY['guide_maison'], 41, NULL, NULL),
  ('galerie', 'profil', 'sitter', 'Ajoutez trois photos à votre galerie', 'Les propriétaires regardent d''abord les photos : vos animaux gardés, votre coin, vos balades.', 10, 'Ajouter des photos', '/profile?section=galerie', 'profile', '{}', 50, NULL, NULL),
  ('disponibilites', 'profil', 'sitter', 'Indiquez vos disponibilités', 'Les propriétaires voient quand vous êtes libre.', 10, 'Indiquer mes disponibilités', '/profile?section=profil', 'profile', '{}', 51, NULL, NULL),
  ('alerte', 'profil', 'sitter', 'Activez une alerte de gardes', 'Vous recevez les nouvelles gardes de votre coin.', 10, 'Créer une alerte', '/settings?section=alerts', 'profile', '{}', 52, NULL, NULL),
  ('logement_animaux', 'profil', 'owner', 'Présentez votre logement et vos animaux', 'Une annonce se publie en quelques minutes quand tout est prêt.', 10, 'Présenter ma maison', '/owner-profile', 'profile', '{}', 53, NULL, NULL),
  ('savoir_faire', 'profil', 'all', 'Décrivez vos savoir-faire d''entraide', 'Jardin, bricolage, cuisine, trajets : les membres du coin savent quoi vous demander.', 10, 'Décrire mes savoir-faire', '/profile?section=savoir-faire', 'profile', '{}', 54, NULL, NULL),
  ('lancer', 'entraide_sorties', 'all', 'Lancez quelque chose près de chez vous', 'Une partie de cartes dans le quartier, une cueillette de champignons en forêt, une kermesse, un coup de main à donner ou à demander, un projet participatif : toutes les idées comptent.', 20, 'Publier mon idée', '/publier', 'ledger', ARRAY['entraide_publiee', 'sortie_publiee'], 60, NULL, NULL),
  ('fetes_publier', 'saison', 'owner', 'Fêtes de fin d''année : publiez vos dates', 'Les gardiens à proximité sont prévenus dès la publication, pour Noël comme pour le jour de l''an.', 30, 'Publier mes dates', '/sits/create', 'ledger', ARRAY['premiere_annonce', 'annonce_publiee'], 18, DATE '2026-12-07', DATE '2026-12-27'),
  ('fetes_postuler', 'saison', 'sitter', 'Fêtes de fin d''année : postulez à une garde', 'Des gardes ouvertes entre Noël et le jour de l''an.', 15, 'Voir les gardes', '/search', 'ledger', ARRAY['candidature'], 29, DATE '2026-12-07', DATE '2026-12-27'),
  ('repondre_invitation', 'gardien', 'sitter', 'Répondez à une invitation', 'Un propriétaire vous invite à candidater pour sa garde.', 15, 'Voir la garde', '/sits/{sit_id}', 'profile', '{}', 25, NULL, NULL),
  ('mener_coup_de_main', 'entraide', 'all', 'Menez votre coup de main jusqu''au bout', 'Le jour est fixé : une fois le coup de main fait, l''auteur du besoin le marque terminé et il compte pour vous deux.', 15, 'Voir le coup de main', '/petites-missions/{mission_id}', 'ledger', ARRAY['coup_de_main_realise'], 35, NULL, NULL),
  ('proposer_aide', 'entraide', 'all', 'Proposez votre aide près de chez vous', 'Jardinage, courses, trajets, bricolage, un coup de main informatique : dites ce que vous savez faire, les membres du coin vous écrivent.', 15, 'Proposer mon aide', '/publier', 'profile', '{}', 61, NULL, NULL),
  ('demander_aide', 'entraide', 'all', 'Demandez un coup de main', 'Un meuble à porter, un potager à arroser, une course à faire : les membres du coin répondent « Je peux ».', 15, 'Demander un coup de main', '/petites-missions/creer', 'profile', '{}', 62, NULL, NULL),
  ('soiree_jeux', 'sorties', 'all', 'Organisez une soirée jeux', 'Belote, tarot, Skyjo ou jeux de société : quelques personnes du quartier autour d''une table, chez vous ou dans un lieu public.', 20, 'Proposer une soirée jeux', '/sorties/proposer?categorie=jeux', 'profile', '{}', 63, NULL, NULL),
  ('balade_chiens', 'sorties', 'all', 'Proposez une balade avec les chiens', 'Un tour du parc ou un chemin en forêt : les chiens se dépensent, leurs maîtres font connaissance.', 20, 'Proposer une balade', '/sorties/proposer?categorie=chiens', 'profile', '{}', 64, NULL, NULL),
  ('atelier', 'sorties', 'all', 'Proposez un atelier', 'Tricot, couture, réparation de vélo, cuisine de saison : transmettez un savoir-faire à quelques personnes du coin.', 20, 'Proposer un atelier', '/sorties/proposer?categorie=ateliers', 'profile', '{}', 65, NULL, NULL),
  ('projet_participatif', 'entraide', 'all', 'Lancez un projet participatif', 'Un jardin partagé, une grainothèque, une haie à planter : réunissez le coin autour d''un projet.', 25, 'Lancer un projet', '/projets/publier', 'profile', '{}', 66, NULL, NULL),
  ('parrainage', 'communaute', 'all', 'Invitez quelqu''un du quartier sur Guardiens', 'Un ami qui part souvent, une voisine qui aime les animaux : plus il y a de membres dans le coin, plus les gardes se trouvent vite.', 20, 'Inviter quelqu''un', '/parrainage', 'ledger', ARRAY['parrainage'], 70, NULL, NULL),
  ('bio', 'profil', 'all', 'Écrivez quelques lignes sur vous', 'Qui vous êtes, ce que vous aimez, pourquoi Guardiens : c''est ce qu''on lit juste après votre photo.', 10, 'Écrire ma présentation', '/profile?section=identite&focus=bio', 'profile', '{}', 49, NULL, NULL),
  ('photos_logement', 'profil', 'owner', 'Ajoutez trois photos de votre logement', 'Le jardin, le salon, la chambre du gardien : les gardiens se projettent avant de postuler.', 10, 'Ajouter des photos', '/owner-profile?section=housing', 'profile', '{}', 55, NULL, NULL),
  ('photos_animaux', 'profil', 'owner', 'Ajoutez la photo de vos animaux', 'Un portrait de chaque animal : c''est la première chose que les gardiens regardent.', 10, 'Ajouter les photos', '/owner-profile?section=animals', 'profile', '{}', 56, NULL, NULL)
ON CONFLICT (code) DO NOTHING;

-- 2. Quêtes des membres ------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.keys_member_quests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  week_start date NOT NULL,
  quest_code text NOT NULL REFERENCES public.keys_quests(code),
  rank smallint NOT NULL CHECK (rank BETWEEN 1 AND 3),
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'done')),
  context jsonb NOT NULL DEFAULT '{}'::jsonb,
  done_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, week_start, quest_code),
  UNIQUE (user_id, week_start, rank)
);
CREATE INDEX IF NOT EXISTS keys_member_quests_open ON public.keys_member_quests (user_id, week_start) WHERE status = 'open';

REVOKE ALL ON public.keys_member_quests FROM anon, authenticated;
GRANT ALL ON public.keys_member_quests TO service_role;
GRANT SELECT ON public.keys_member_quests TO authenticated;
ALTER TABLE public.keys_member_quests ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS keys_member_quests_own ON public.keys_member_quests;
CREATE POLICY keys_member_quests_own ON public.keys_member_quests FOR SELECT TO authenticated USING (user_id = auth.uid());

-- Semaine de Paris (lundi).
CREATE OR REPLACE FUNCTION public.keys_week_start(p_at timestamptz DEFAULT now())
RETURNS date
LANGUAGE sql
STABLE
SET search_path TO 'public'
AS $function$
  -- cle3_quetes
  SELECT date_trunc('week', p_at AT TIME ZONE 'Europe/Paris')::date;
$function$;

-- 3. Quêtes faisables ------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.keys_quest_candidates(p_user uuid, p_week date)
RETURNS TABLE (code text, priority integer, context jsonb)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  -- cle3_quetes
  WITH me AS (
    SELECT p.id, p.role::text AS role, coalesce(p.profile_completion, 0) AS completion,
           coalesce(p.identity_verified, false) AS verified, p.latitude AS lat, p.longitude AS lng,
           coalesce(sp.geographic_radius, 30) AS radius
    FROM public.profiles p
    LEFT JOIN public.sitter_profiles sp ON sp.user_id = p.id
    WHERE p.id = p_user
  ),
  flags AS (
    SELECT me.*,
           me.role IN ('owner', 'both') AS is_owner,
           me.role IN ('sitter', 'both') AS is_sitter,
           EXISTS (SELECT 1 FROM public.sits s WHERE s.user_id = me.id AND s.status::text = 'published' AND s.end_date >= current_date) AS has_open_sit,
           (p_week + 6 >= DATE '2026-12-07' AND p_week <= DATE '2026-12-27') AS fetes,
           (p_week + 6 >= DATE '2026-12-28' AND p_week <= DATE '2027-02-20') AS winter
    FROM me
  ),
  cand AS (
    SELECT 'profil_complet'::text AS code, '{}'::jsonb AS context FROM flags WHERE completion < 60
    UNION ALL
    SELECT 'identite', '{}'::jsonb FROM flags WHERE completion >= 60 AND NOT verified
    UNION ALL
    SELECT 'publier_dates', '{}'::jsonb FROM flags WHERE is_owner AND NOT has_open_sit AND NOT winter AND NOT fetes
    UNION ALL
    SELECT 'fetes_publier', '{}'::jsonb FROM flags WHERE is_owner AND NOT has_open_sit AND fetes
    UNION ALL
    SELECT 'hiver_publier', '{}'::jsonb FROM flags WHERE is_owner AND NOT has_open_sit AND winter
    UNION ALL
    (SELECT 'repondre_candidats', jsonb_build_object('sit_id', s.id, 'sit_title', s.title, 'count', count(a.*))
     FROM flags f JOIN public.sits s ON s.user_id = f.id AND s.status::text = 'published'
     JOIN public.applications a ON a.sit_id = s.id AND a.status::text IN ('pending', 'viewed')
     WHERE f.is_owner
     GROUP BY s.id, s.title ORDER BY min(a.created_at) LIMIT 1)
    UNION ALL
    (SELECT 'laisser_avis', jsonb_build_object('sit_id', l.source_id)
     FROM public.keys_ledger l
     WHERE l.user_id = p_user AND l.action_code = 'garde_realisee' AND l.reverses_id IS NULL
       AND NOT EXISTS (SELECT 1 FROM public.reviews v WHERE v.sit_id = l.source_id AND v.reviewer_id = p_user)
     ORDER BY l.occurred_at DESC LIMIT 1)
    UNION ALL
    (SELECT 'postuler', jsonb_build_object('sit_id', s.id, 'city', coalesce(s.city, o.city), 'start_date', s.start_date, 'end_date', s.end_date,
                                           'distance_km', round(public.haversine_km(f.lat, f.lng, o.latitude, o.longitude)::numeric))
     FROM flags f
     JOIN public.sits s ON s.status::text = 'published' AND s.start_date >= current_date AND coalesce(s.accepting_applications, true) AND s.user_id <> f.id
     JOIN public.profiles o ON o.id = s.user_id AND o.latitude IS NOT NULL
     WHERE f.is_sitter AND f.lat IS NOT NULL
       AND public.haversine_km(f.lat, f.lng, o.latitude, o.longitude) <= f.radius
       AND NOT EXISTS (SELECT 1 FROM public.applications a WHERE a.sit_id = s.id AND a.sitter_id = f.id)
     ORDER BY public.haversine_km(f.lat, f.lng, o.latitude, o.longitude) LIMIT 1)
    UNION ALL
    SELECT 'hiver_postuler', '{}'::jsonb FROM flags f
    WHERE f.is_sitter AND f.winter
      AND EXISTS (SELECT 1 FROM public.sits s WHERE s.status::text = 'published' AND s.start_date <= DATE '2027-03-08' AND s.end_date >= DATE '2027-02-06')
    UNION ALL
    (SELECT 'repondre_besoin', jsonb_build_object('mission_id', m.id, 'title', m.title, 'city', m.city,
                                                  'distance_km', round(public.haversine_km(f.lat, f.lng, m.latitude::double precision, m.longitude::double precision)::numeric))
     FROM flags f
     JOIN public.small_missions m ON m.status::text = 'open' AND m.mission_type::text = 'besoin' AND m.user_id <> f.id
       AND m.latitude IS NOT NULL AND m.hidden_at IS NULL AND m.moderation_hidden_at IS NULL
     WHERE f.lat IS NOT NULL
       AND public.haversine_km(f.lat, f.lng, m.latitude::double precision, m.longitude::double precision) <= 30
       AND NOT EXISTS (SELECT 1 FROM public.small_mission_responses r WHERE r.mission_id = m.id AND r.responder_id = f.id)
     ORDER BY public.haversine_km(f.lat, f.lng, m.latitude::double precision, m.longitude::double precision) LIMIT 1)
    UNION ALL
    (SELECT 'rejoindre_sortie', jsonb_build_object('outing_slug', o.slug, 'outing_id', o.id, 'title', o.title, 'city', o.city)
     FROM flags f
     JOIN public.outings o ON o.status = 'open' AND o.starts_at > now() AND o.cancelled_at IS NULL AND o.hidden_at IS NULL
       AND o.organizer_id <> f.id AND o.latitude IS NOT NULL
     WHERE f.lat IS NOT NULL
       AND public.haversine_km(f.lat, f.lng, o.latitude::double precision, o.longitude::double precision) <= 30
       AND NOT EXISTS (SELECT 1 FROM public.outing_attendees t WHERE t.outing_id = o.id AND t.user_id = f.id)
     ORDER BY o.starts_at LIMIT 1)
    UNION ALL
    SELECT 'proposer_sortie', '{}'::jsonb FROM flags f
    WHERE f.lat IS NOT NULL
      AND (SELECT count(*) FROM public.profiles q
           WHERE q.account_status = 'active' AND q.id <> f.id AND q.latitude IS NOT NULL
             AND q.latitude BETWEEN f.lat - 0.1 AND f.lat + 0.1
             AND public.haversine_km(f.lat, f.lng, q.latitude, q.longitude) <= 10) >= 10
    UNION ALL
    (SELECT 'inviter_gardiens', jsonb_build_object('sit_id', s.id, 'sit_title', s.title)
     FROM flags f JOIN public.sits s ON s.user_id = f.id AND s.status::text = 'published' AND s.end_date >= current_date
     WHERE f.is_owner
       AND (SELECT count(*) FROM public.sit_invitations i WHERE i.sit_id = s.id AND i.kind = 'invite') < 3
     ORDER BY s.start_date LIMIT 1)
    UNION ALL
    (SELECT 'guide_maison', jsonb_build_object('property_id', pr.id)
     FROM flags f JOIN public.properties pr ON pr.user_id = f.id
     WHERE f.is_owner
       AND NOT EXISTS (SELECT 1 FROM public.house_guides g WHERE g.property_id = pr.id AND coalesce(g.published, false))
     ORDER BY pr.created_at LIMIT 1)
    UNION ALL
    SELECT 'galerie', '{}'::jsonb FROM flags f
    WHERE f.is_sitter AND (SELECT count(*) FROM public.sitter_gallery g WHERE g.user_id = f.id) < 3
    UNION ALL
    SELECT 'disponibilites', '{}'::jsonb FROM flags f
    WHERE f.is_sitter AND NOT EXISTS (
      SELECT 1 FROM public.sitter_profiles sp WHERE sp.user_id = f.id
        AND sp.availability_dates IS NOT NULL AND sp.availability_dates <> 'null'::jsonb
        AND sp.availability_dates <> '[]'::jsonb AND sp.availability_dates <> '{}'::jsonb)
    UNION ALL
    SELECT 'alerte', '{}'::jsonb FROM flags f
    WHERE f.is_sitter AND NOT EXISTS (SELECT 1 FROM public.alert_preferences a WHERE a.user_id = f.id AND coalesce(a.active, true))
    UNION ALL
    SELECT 'logement_animaux', '{}'::jsonb FROM flags f
    WHERE f.is_owner AND NOT EXISTS (
      SELECT 1 FROM public.properties pr WHERE pr.user_id = f.id
        AND coalesce(btrim(pr.description), '') <> ''
        AND EXISTS (SELECT 1 FROM public.pets pe WHERE pe.property_id = pr.id))
    UNION ALL
    SELECT 'savoir_faire', '{}'::jsonb FROM flags f
    WHERE NOT EXISTS (
      SELECT 1 FROM public.profiles p WHERE p.id = f.id
        AND (coalesce(array_length(p.skill_categories, 1), 0) > 0
             OR (p.custom_skills IS NOT NULL AND p.custom_skills NOT IN ('null'::jsonb, '[]'::jsonb, '{}'::jsonb))))
    UNION ALL
    SELECT 'lancer', '{}'::jsonb FROM flags
    UNION ALL
    SELECT 'fetes_postuler', '{}'::jsonb FROM flags f
    WHERE f.is_sitter AND f.fetes
      AND EXISTS (SELECT 1 FROM public.sits s WHERE s.status::text = 'published' AND s.start_date >= current_date
                    AND s.start_date <= DATE '2027-01-01' AND s.end_date >= DATE '2026-12-20' AND s.user_id <> f.id)
    UNION ALL
    (SELECT 'repondre_invitation', jsonb_build_object('sit_id', i.sit_id, 'invitation_id', i.id, 'owner_first_name', o.first_name,
                                                      'city', coalesce(s.city, o.city))
     FROM flags f
     JOIN public.sit_invitations i ON i.sitter_id = f.id AND i.kind = 'invite' AND i.status IN ('sent', 'viewed')
     JOIN public.sits s ON s.id = i.sit_id AND s.status::text = 'published'
     JOIN public.profiles o ON o.id = i.owner_id
     WHERE f.is_sitter
       AND NOT EXISTS (SELECT 1 FROM public.applications a WHERE a.sit_id = i.sit_id AND a.sitter_id = f.id)
     ORDER BY i.created_at DESC LIMIT 1)
    UNION ALL
    (SELECT 'mener_coup_de_main', jsonb_build_object('mission_id', m.id, 'title', m.title)
     FROM flags f JOIN public.small_missions m ON m.status::text = 'in_progress'
     WHERE m.user_id = f.id
        OR EXISTS (SELECT 1 FROM public.small_mission_responses r WHERE r.mission_id = m.id AND r.responder_id = f.id AND r.status::text = 'accepted')
     ORDER BY m.date_needed NULLS LAST LIMIT 1)
    UNION ALL
    SELECT 'proposer_aide', '{}'::jsonb FROM flags f
    WHERE NOT EXISTS (SELECT 1 FROM public.small_missions m WHERE m.user_id = f.id AND m.mission_type::text = 'offre' AND m.status::text = 'open')
    UNION ALL
    SELECT 'demander_aide', '{}'::jsonb FROM flags f
    WHERE NOT EXISTS (SELECT 1 FROM public.small_missions m WHERE m.user_id = f.id AND m.mission_type::text = 'besoin' AND m.status::text = 'open')
    UNION ALL
    SELECT 'soiree_jeux', '{}'::jsonb FROM flags
    UNION ALL
    SELECT 'balade_chiens', '{}'::jsonb FROM flags f
    WHERE EXISTS (SELECT 1 FROM public.pets pe JOIN public.properties pr ON pr.id = pe.property_id
                  WHERE pr.user_id = f.id AND lower(coalesce(pe.species::text, '')) IN ('dog', 'chien'))
       OR f.is_sitter
    UNION ALL
    SELECT 'atelier', '{}'::jsonb FROM flags
    UNION ALL
    SELECT 'projet_participatif', '{}'::jsonb FROM flags
    UNION ALL
    SELECT 'parrainage', '{}'::jsonb FROM flags
    UNION ALL
    SELECT 'bio', '{}'::jsonb FROM flags f
    WHERE NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = f.id AND char_length(btrim(coalesce(p.bio, ''))) >= 80)
    UNION ALL
    SELECT 'photos_logement', '{}'::jsonb FROM flags f
    WHERE f.is_owner AND EXISTS (SELECT 1 FROM public.properties pr WHERE pr.user_id = f.id)
      AND NOT EXISTS (SELECT 1 FROM public.properties pr WHERE pr.user_id = f.id AND coalesce(array_length(pr.photos, 1), 0) >= 3)
    UNION ALL
    SELECT 'photos_animaux', '{}'::jsonb FROM flags f
    WHERE f.is_owner AND EXISTS (
      SELECT 1 FROM public.pets pe JOIN public.properties pr ON pr.id = pe.property_id
      WHERE pr.user_id = f.id AND coalesce(btrim(pe.photo_url), '') = '')
  )
  SELECT c.code, q.priority, c.context
  FROM cand c
  JOIN public.keys_quests q ON q.code = c.code AND q.active
  WHERE (q.season_start IS NULL OR p_week + 6 >= q.season_start)
    AND (q.season_end IS NULL OR p_week <= q.season_end)
  ORDER BY q.priority;
$function$;

-- 4. Attribution ------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.keys_assign_quests(p_user uuid, p_week date DEFAULT NULL)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  -- cle3_quetes
  v_week date := coalesce(p_week, public.keys_week_start());
  v_rank smallint := 0;
  v_families text[] := '{}';
  v_taken text[] := '{}';
  r record;
BEGIN
  IF EXISTS (SELECT 1 FROM public.keys_member_quests WHERE user_id = p_user AND week_start = v_week) THEN
    RETURN 0;
  END IF;
  -- Deux quêtes de la situation du membre (priorité sous 60), puis une quête à
  -- créer (priorité 60 et plus : lancer, proposer son aide, soirée jeux,
  -- atelier, projet…) qui tourne d'une semaine à l'autre ; s'il manque une
  -- quête, la suivante de la situation complète. Deux quêtes d'une même
  -- famille au plus.
  CREATE TEMP TABLE IF NOT EXISTS keys_tmp_candidates (code text, context jsonb, priority integer, famille text) ON COMMIT DROP;
  DELETE FROM keys_tmp_candidates;
  INSERT INTO keys_tmp_candidates
    SELECT c.code, c.context, c.priority, q.famille
    FROM public.keys_quest_candidates(p_user, v_week) c
    JOIN public.keys_quests q ON q.code = c.code;

  -- 1. Situation : deux quêtes au plus.
  FOR r IN SELECT * FROM keys_tmp_candidates WHERE priority < 60 ORDER BY priority LOOP
    EXIT WHEN v_rank >= 2;
    CONTINUE WHEN (SELECT count(*) FROM unnest(v_families) f WHERE f = r.famille) >= 2;
    v_families := v_families || r.famille;
    v_rank := v_rank + 1;
    INSERT INTO public.keys_member_quests (user_id, week_start, quest_code, rank, context)
    VALUES (p_user, v_week, r.code, v_rank, r.context) ON CONFLICT DO NOTHING;
    v_taken := v_taken || r.code;
  END LOOP;

  -- 2. Une quête à créer, qui tourne.
  FOR r IN SELECT * FROM keys_tmp_candidates WHERE priority >= 60
           ORDER BY md5(p_user::text || v_week::text || code) LIMIT 1 LOOP
    v_rank := v_rank + 1;
    INSERT INTO public.keys_member_quests (user_id, week_start, quest_code, rank, context)
    VALUES (p_user, v_week, r.code, v_rank, r.context) ON CONFLICT DO NOTHING;
    v_taken := v_taken || r.code;
  END LOOP;

  -- 3. Complément par la situation.
  FOR r IN SELECT * FROM keys_tmp_candidates WHERE priority < 60 AND NOT (code = ANY (v_taken)) ORDER BY priority LOOP
    EXIT WHEN v_rank >= 3;
    CONTINUE WHEN (SELECT count(*) FROM unnest(v_families) f WHERE f = r.famille) >= 2;
    v_families := v_families || r.famille;
    v_rank := v_rank + 1;
    INSERT INTO public.keys_member_quests (user_id, week_start, quest_code, rank, context)
    VALUES (p_user, v_week, r.code, v_rank, r.context) ON CONFLICT DO NOTHING;
    v_taken := v_taken || r.code;
  END LOOP;
  RETURN v_rank;
END;
$function$;

CREATE OR REPLACE FUNCTION public.keys_assign_week()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  -- cle3_quetes
  v_week date := public.keys_week_start();
  v_members integer := 0;
  v_quests integer := 0;
  v_n integer;
  r record;
BEGIN
  -- Drapeau fermé : aucune attribution (les points d'une quête jamais vue
  -- fausseraient les grades). La recette admin passe par keys_my_quests.
  IF NOT coalesce((SELECT f.enabled FROM public.feature_flags f WHERE f.key = 'keys_enabled'), false) THEN
    RETURN jsonb_build_object('week', v_week, 'skipped', 'keys_enabled_off');
  END IF;
  FOR r IN SELECT p.id FROM public.profiles p
           WHERE p.account_status = 'active'
             AND p.last_seen_at > now() - interval '180 days'
             AND NOT public.keys_is_excluded(p.id)
           ORDER BY p.id LOOP
    BEGIN
      v_n := public.keys_assign_quests(r.id, v_week);
      IF v_n > 0 THEN
        v_members := v_members + 1;
        v_quests := v_quests + v_n;
      END IF;
    EXCEPTION WHEN OTHERS THEN
      PERFORM public.keys_log_error('keys_assign_week', SQLSTATE, SQLERRM, jsonb_build_object('user_id', r.id));
    END;
  END LOOP;
  RETURN jsonb_build_object('week', v_week, 'members', v_members, 'quests', v_quests);
END;
$function$;

-- 5. Fin de quête ------------------------------------------------------------------

-- Relevé d'une quête de profil (et de « Rejoignez une sortie »).
CREATE OR REPLACE FUNCTION public.keys_quest_profile_done(p_user uuid, p_code text, p_week date)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  -- cle3_quetes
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
    ELSE false
  END;
$function$;

-- Termine une quête ouverte et paie « Quête terminée ».
CREATE OR REPLACE FUNCTION public.keys_complete_quest(p_member_quest uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  -- cle3_quetes
  v record;
BEGIN
  UPDATE public.keys_member_quests mq
  SET status = 'done', done_at = now()
  WHERE mq.id = p_member_quest AND mq.status = 'open'
  RETURNING mq.id, mq.user_id, mq.quest_code INTO v;
  IF v.id IS NULL THEN
    RETURN false;
  END IF;
  PERFORM public.keys_award(v.user_id, 'quete_terminee', 'keys_member_quests', v.id, now(), NULL,
                            (SELECT q.points FROM public.keys_quests q WHERE q.code = v.quest_code), 'live');
  RETURN true;
END;
$function$;

-- Un geste entre au registre : la quête ouverte de la semaine qu'il termine est cochée.
CREATE OR REPLACE FUNCTION public.keys_on_ledger_quest()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  -- cle3_quetes
  r record;
BEGIN
  BEGIN
    IF NEW.action_code <> 'quete_terminee' AND NEW.reverses_id IS NULL AND NEW.points > 0 THEN
      FOR r IN SELECT mq.id FROM public.keys_member_quests mq
               JOIN public.keys_quests q ON q.code = mq.quest_code
               WHERE mq.user_id = NEW.user_id AND mq.status = 'open'
                 AND mq.week_start = public.keys_week_start(NEW.occurred_at)
                 AND q.completion_kind = 'ledger' AND NEW.action_code = ANY (q.completion_actions) LOOP
        PERFORM public.keys_complete_quest(r.id);
      END LOOP;
    END IF;
  EXCEPTION WHEN OTHERS THEN
    PERFORM public.keys_log_error('keys_on_ledger_quest', SQLSTATE, SQLERRM, jsonb_build_object('ledger_id', NEW.id));
  END;
  RETURN NULL;
END;
$function$;

DROP TRIGGER IF EXISTS trg_keys_ledger_quest ON public.keys_ledger;
CREATE TRIGGER trg_keys_ledger_quest AFTER INSERT ON public.keys_ledger
  FOR EACH ROW EXECUTE FUNCTION public.keys_on_ledger_quest();

-- Relevé des quêtes ouvertes d'un membre : profil, et geste déjà au registre
-- cette semaine avant l'attribution.
CREATE OR REPLACE FUNCTION public.keys_check_quests(p_user uuid, p_week date DEFAULT NULL)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  -- cle3_quetes
  v_week date := coalesce(p_week, public.keys_week_start());
  v_done integer := 0;
  r record;
BEGIN
  FOR r IN SELECT mq.id, mq.quest_code, q.completion_kind, q.completion_actions
           FROM public.keys_member_quests mq
           JOIN public.keys_quests q ON q.code = mq.quest_code
           WHERE mq.user_id = p_user AND mq.week_start = v_week AND mq.status = 'open' LOOP
    IF public.keys_quest_profile_done(p_user, r.quest_code, v_week)
       OR (r.completion_kind = 'ledger' AND EXISTS (
             SELECT 1 FROM public.keys_ledger l
             WHERE l.user_id = p_user AND l.action_code = ANY (r.completion_actions) AND l.reverses_id IS NULL
               AND l.points > 0 AND public.keys_week_start(l.occurred_at) = v_week)) THEN
      IF public.keys_complete_quest(r.id) THEN
        v_done := v_done + 1;
      END IF;
    END IF;
  END LOOP;
  RETURN v_done;
END;
$function$;

-- Relevé de nuit, toutes les quêtes ouvertes de la semaine.
CREATE OR REPLACE FUNCTION public.keys_quests_daily()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  -- cle3_quetes
  v_week date := public.keys_week_start();
  v_done integer := 0;
  r record;
BEGIN
  FOR r IN SELECT DISTINCT mq.user_id FROM public.keys_member_quests mq
           WHERE mq.week_start = v_week AND mq.status = 'open' LOOP
    BEGIN
      v_done := v_done + public.keys_check_quests(r.user_id, v_week);
    EXCEPTION WHEN OTHERS THEN
      PERFORM public.keys_log_error('keys_quests_daily', SQLSTATE, SQLERRM, jsonb_build_object('user_id', r.user_id));
    END;
  END LOOP;
  RETURN jsonb_build_object('week', v_week, 'done', v_done);
END;
$function$;

-- 6. Les quêtes du membre connecté ------------------------------------------------------

CREATE OR REPLACE FUNCTION public.keys_my_quests()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  -- cle3_quetes
  v_user uuid := auth.uid();
  v_week date := public.keys_week_start();
  v_series integer := 0;
  v_w date;
BEGIN
  IF v_user IS NULL THEN
    RETURN NULL;
  END IF;
  -- Drapeau fermé : quêtes réservées à la recette admin.
  IF NOT coalesce((SELECT f.enabled FROM public.feature_flags f WHERE f.key = 'keys_enabled'), false)
     AND NOT public.has_role(v_user, 'admin') THEN
    RETURN NULL;
  END IF;
  BEGIN
    PERFORM public.keys_assign_quests(v_user, v_week);
    PERFORM public.keys_check_quests(v_user, v_week);
  EXCEPTION WHEN OTHERS THEN
    PERFORM public.keys_log_error('keys_my_quests', SQLSTATE, SQLERRM, jsonb_build_object('user_id', v_user));
  END;
  -- Série : semaines d'affilée avec au moins une quête faite, jusqu'à celle-ci
  -- (ou la précédente si celle-ci n'en a pas encore).
  v_w := v_week;
  IF NOT EXISTS (SELECT 1 FROM public.keys_member_quests WHERE user_id = v_user AND week_start = v_w AND status = 'done') THEN
    v_w := v_w - 7;
  END IF;
  WHILE EXISTS (SELECT 1 FROM public.keys_member_quests WHERE user_id = v_user AND week_start = v_w AND status = 'done') LOOP
    v_series := v_series + 1;
    v_w := v_w - 7;
  END LOOP;
  RETURN jsonb_build_object(
    'week_start', v_week,
    'next_week', v_week + 7,
    'series', v_series,
    'quests', coalesce((
      SELECT jsonb_agg(jsonb_build_object(
               'id', mq.id, 'code', mq.quest_code, 'rank', mq.rank, 'status', mq.status,
               'title', q.title, 'why', q.why, 'points', q.points,
               'cta_label', q.cta_label, 'cta_href', q.cta_href, 'context', mq.context)
             ORDER BY mq.rank)
      FROM public.keys_member_quests mq
      JOIN public.keys_quests q ON q.code = mq.quest_code
      WHERE mq.user_id = v_user AND mq.week_start = v_week), '[]'::jsonb));
END;
$function$;

-- 7. Mesure avant et après ------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.keys_measure_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  taken_at timestamptz NOT NULL DEFAULT now(),
  label text NOT NULL,
  indicator text NOT NULL,
  numerator integer NOT NULL,
  denominator integer NOT NULL,
  value numeric GENERATED ALWAYS AS (CASE WHEN denominator > 0 THEN round(numerator::numeric / denominator, 4) END) STORED
);
REVOKE ALL ON public.keys_measure_snapshots FROM anon, authenticated;
GRANT ALL ON public.keys_measure_snapshots TO service_role;
ALTER TABLE public.keys_measure_snapshots ENABLE ROW LEVEL SECURITY;

-- Trois indicateurs, fenêtre de 12 semaines (régularité : 4 semaines).
CREATE OR REPLACE FUNCTION public.keys_measure_snapshot(p_label text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  -- cle3_quetes
  v_num integer;
  v_den integer;
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'admin only' USING ERRCODE = '42501';
  END IF;

  -- Publication des propriétaires : part des propriétaires actifs qui publient en 12 semaines.
  SELECT count(*) FILTER (WHERE EXISTS (SELECT 1 FROM public.sits s WHERE s.user_id = p.id AND s.published_at > now() - interval '84 days')),
         count(*)
  INTO v_num, v_den
  FROM public.profiles p
  WHERE p.account_status = 'active' AND p.role::text IN ('owner', 'both') AND NOT public.keys_is_excluded(p.id);
  INSERT INTO public.keys_measure_snapshots (label, indicator, numerator, denominator) VALUES (p_label, 'publication_12s', v_num, v_den);

  -- Réponse aux candidats sous 72 h : candidatures de 12 semaines (hors 3 derniers jours).
  SELECT count(*) FILTER (WHERE EXISTS (
           SELECT 1 FROM public.keys_ledger l WHERE l.source_id = a.id AND l.action_code = 'reponse_72h'
             AND l.reverses_id IS NULL)),
         count(*)
  INTO v_num, v_den
  FROM public.applications a
  WHERE a.created_at > now() - interval '84 days' AND a.created_at < now() - interval '3 days';
  INSERT INTO public.keys_measure_snapshots (label, indicator, numerator, denominator) VALUES (p_label, 'reponse_72h_12s', v_num, v_den);

  -- Régularité : parmi les membres avec un geste sur 4 semaines, ceux présents au moins 3 semaines.
  WITH w AS (
    SELECT l.user_id, count(DISTINCT public.keys_week_start(l.occurred_at)) AS weeks
    FROM public.keys_ledger l
    WHERE l.occurred_at > now() - interval '28 days' AND l.reverses_id IS NULL
      AND l.action_code NOT IN ('profil_60', 'identite_verifiee', 'quete_terminee')
    GROUP BY l.user_id)
  SELECT count(*) FILTER (WHERE weeks >= 3), count(*) INTO v_num, v_den FROM w;
  INSERT INTO public.keys_measure_snapshots (label, indicator, numerator, denominator) VALUES (p_label, 'regularite_3sur4', v_num, v_den);

  RETURN (SELECT jsonb_object_agg(indicator, jsonb_build_object('n', numerator, 'd', denominator, 'v', value))
          FROM public.keys_measure_snapshots WHERE label = p_label);
END;
$function$;

-- Droits des fonctions --------------------------------------------------------------

REVOKE ALL ON FUNCTION public.keys_week_start(timestamptz) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.keys_week_start(timestamptz) TO authenticated;
REVOKE ALL ON FUNCTION public.keys_quest_candidates(uuid, date) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.keys_assign_quests(uuid, date) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.keys_assign_week() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.keys_quest_profile_done(uuid, text, date) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.keys_complete_quest(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.keys_on_ledger_quest() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.keys_check_quests(uuid, date) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.keys_quests_daily() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.keys_my_quests() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.keys_my_quests() TO authenticated;
REVOKE ALL ON FUNCTION public.keys_measure_snapshot(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.keys_measure_snapshot(text) TO authenticated;

-- Tâches ------------------------------------------------------------------------

DO $$
BEGIN
  PERFORM cron.unschedule(j.jobid) FROM cron.job j WHERE j.jobname IN ('keys-assign-week', 'keys-quests-daily');
END $$;

SELECT cron.schedule(
  'keys-assign-week',
  '17 4 * * 1',
  $cmd$SELECT public.run_logged_cron('keys-assign-week', 'SELECT public.keys_assign_week();', 0);$cmd$
);

SELECT cron.schedule(
  'keys-quests-daily',
  '53 3 * * *',
  $cmd$SELECT public.run_logged_cron('keys-quests-daily', 'SELECT public.keys_quests_daily();', 0);$cmd$
);
