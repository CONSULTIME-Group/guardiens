-- Lot QDC1 (8 décembre 2026) : Questions du coin.
-- Repère : qdc1_questions_du_coin.
--
-- Pourquoi : demande de Jérémie du 08/12 (« remettre en avant dans l'entraide,
-- quelque chose de très simple : une question, les réponses repliées, un
-- bouton de recherche »), fiche claude/lots/q1-questions-du-coin-fiche-de-lot-
-- 08-decembre-2026.md, maquette Claude Design « Questions du coin », GO de
-- Jérémie (signalement ajouté, deux quêtes, question sans réponse hors de
-- Google).
--
-- 1. Précisions facultatives : le texte d'une question peut être vide.
-- 2. Lieu de la question : ville et point du profil de l'auteur quand le site
--    n'en envoie pas (avant l'arrondi des coordonnées).
-- 3. Signalement : community_reports (un signalement par membre et par
--    ligne), report_community_item tient reports_count à jour ; le masquage
--    à 3 signalements existe déjà (community_auto_hide_trigger).
-- 4. Recherche : search_community_questions, dans les questions et les
--    réponses visibles, sans tenir compte des accents, aux droits du lecteur.
-- 5. Deux quêtes du jeu « Les clés », terminées par relevé, sans geste
--    nouveau au registre : « Répondez à une question du coin » et « Posez une
--    question au coin ».
-- Droits d'écriture des membres inchangés : les colonnes protégées (is_hidden,
-- reports_count, is_pinned, helpful_count, answers_count) sont déjà hors des
-- droits par colonne d'insertion et de mise à jour (relevé du 08/12).

-- 1. Précisions facultatives ------------------------------------------------------

ALTER TABLE public.community_questions DROP CONSTRAINT IF EXISTS community_questions_body_check;
ALTER TABLE public.community_questions ADD CONSTRAINT community_questions_body_check CHECK (char_length(body) <= 4000);
ALTER TABLE public.community_questions ALTER COLUMN body SET DEFAULT '';

-- 2. Lieu de la question ------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.community_questions_fill_place()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  -- qdc1_questions_du_coin
  p record;
BEGIN
  IF NEW.city IS NULL OR NEW.latitude IS NULL THEN
    SELECT pr.city, pr.latitude, pr.longitude INTO p FROM public.profiles pr WHERE pr.id = NEW.author_id;
    IF NEW.city IS NULL THEN
      NEW.city := nullif(btrim(p.city), '');
    END IF;
    IF NEW.latitude IS NULL AND p.latitude IS NOT NULL THEN
      NEW.latitude := p.latitude;
      NEW.longitude := p.longitude;
    END IF;
  END IF;
  RETURN NEW;
END;
$function$;
REVOKE ALL ON FUNCTION public.community_questions_fill_place() FROM PUBLIC, anon, authenticated;

-- Nommé pour passer avant trg_community_questions_coarsen_coords (ordre alphabétique).
DROP TRIGGER IF EXISTS trg_community_questions_aa_fill_place ON public.community_questions;
CREATE TRIGGER trg_community_questions_aa_fill_place BEFORE INSERT ON public.community_questions
  FOR EACH ROW EXECUTE FUNCTION public.community_questions_fill_place();

-- 3. Signalement ----------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.community_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  item_type text NOT NULL CHECK (item_type IN ('question', 'answer')),
  item_id uuid NOT NULL,
  reporter_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reason text CHECK (reason IS NULL OR char_length(reason) <= 300),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (item_type, item_id, reporter_id)
);
REVOKE ALL ON public.community_reports FROM anon, authenticated;
GRANT SELECT ON public.community_reports TO authenticated;
GRANT ALL ON public.community_reports TO service_role;
ALTER TABLE public.community_reports ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS community_reports_admin_read ON public.community_reports;
CREATE POLICY community_reports_admin_read ON public.community_reports FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role));

CREATE OR REPLACE FUNCTION public.report_community_item(p_type text, p_id uuid, p_reason text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  -- qdc1_questions_du_coin
  v_user uuid := auth.uid();
  v_author uuid;
  v_n integer;
  v_inserted integer;
BEGIN
  IF v_user IS NULL THEN
    RAISE EXCEPTION 'login_required' USING ERRCODE = '42501', HINT = 'login_required';
  END IF;
  IF p_type = 'question' THEN
    SELECT q.author_id INTO v_author FROM public.community_questions q WHERE q.id = p_id;
  ELSIF p_type = 'answer' THEN
    SELECT a.author_id INTO v_author FROM public.community_answers a WHERE a.id = p_id;
  ELSE
    RAISE EXCEPTION 'bad_type' USING ERRCODE = '22023', HINT = 'bad_type';
  END IF;
  IF v_author IS NULL THEN
    RAISE EXCEPTION 'not_found' USING ERRCODE = 'P0002', HINT = 'not_found';
  END IF;
  IF v_author = v_user THEN
    RAISE EXCEPTION 'own_item' USING ERRCODE = 'P0001', HINT = 'own_item';
  END IF;

  INSERT INTO public.community_reports (item_type, item_id, reporter_id, reason)
  VALUES (p_type, p_id, v_user, nullif(left(btrim(coalesce(p_reason, '')), 300), ''))
  ON CONFLICT (item_type, item_id, reporter_id) DO NOTHING;
  GET DIAGNOSTICS v_inserted = ROW_COUNT;

  SELECT count(*) INTO v_n FROM public.community_reports r WHERE r.item_type = p_type AND r.item_id = p_id;
  IF p_type = 'question' THEN
    UPDATE public.community_questions SET reports_count = v_n WHERE id = p_id;
  ELSE
    UPDATE public.community_answers SET reports_count = v_n WHERE id = p_id;
  END IF;

  RETURN jsonb_build_object('reported', true, 'already', v_inserted = 0, 'count', v_n);
END;
$function$;
REVOKE ALL ON FUNCTION public.report_community_item(text, uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.report_community_item(text, uuid, text) TO authenticated;

-- 4. Recherche ------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.search_community_questions(p_query text, p_limit integer DEFAULT 30)
RETURNS TABLE (id uuid, author_id uuid, category text, title text, body text, city text, status text,
               answers_count integer, helpful_count integer, is_pinned boolean, created_at timestamptz)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path TO 'public'
AS $function$
  -- qdc1_questions_du_coin : aux droits du lecteur (règles de lecture des deux tables).
  WITH t AS (SELECT '%' || public.unaccent(lower(btrim(coalesce(p_query, '')))) || '%' AS pat)
  SELECT q.id, q.author_id, q.category::text, q.title, q.body, q.city, q.status::text,
         q.answers_count, q.helpful_count, q.is_pinned, q.created_at
  FROM public.community_questions q, t
  WHERE NOT q.is_hidden
    AND char_length(btrim(coalesce(p_query, ''))) >= 2
    AND (public.unaccent(lower(q.title)) LIKE t.pat
         OR public.unaccent(lower(q.body)) LIKE t.pat
         OR EXISTS (SELECT 1 FROM public.community_answers a
                    WHERE a.question_id = q.id AND NOT a.is_hidden AND public.unaccent(lower(a.body)) LIKE t.pat))
  ORDER BY q.is_pinned DESC, q.created_at DESC
  LIMIT least(greatest(coalesce(p_limit, 30), 1), 50);
$function$;
REVOKE ALL ON FUNCTION public.search_community_questions(text, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.search_community_questions(text, integer) TO anon, authenticated;

-- 5. Quêtes ---------------------------------------------------------------------

INSERT INTO public.keys_quests (code, famille, role, title, why, points, cta_label, cta_href, completion_kind, completion_actions, priority, season_start, season_end) VALUES
  ('repondre_question', 'questions', 'all', 'Répondez à une question du coin', 'Un membre attend l''avis de quelqu''un qui sait : quelques lignes suffisent.', 10, 'Voir la question', '/questions?ouvrir={question_id}', 'profile', '{}', 36, NULL, NULL),
  ('poser_question', 'questions', 'all', 'Posez une question au coin', 'Un animal, un potager, une garde : les membres qui savent vous répondent.', 10, 'Poser une question', '/questions?poser=1', 'profile', '{}', 67, NULL, NULL)
ON CONFLICT (code) DO NOTHING;

CREATE OR REPLACE FUNCTION public.keys_quest_candidates(p_user uuid, p_week date)
RETURNS TABLE (code text, priority integer, context jsonb)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  -- cle3_quetes, qdc1_questions_du_coin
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
    UNION ALL
    -- Lot QDC1 : une question ouverte d'un autre membre, sans réponse de lui.
    (SELECT 'repondre_question', jsonb_build_object('question_id', q.id, 'title', q.title, 'city', q.city)
     FROM flags f
     JOIN public.community_questions q ON q.author_id <> f.id AND NOT q.is_hidden AND q.status::text = 'open'
       AND q.created_at > now() - interval '90 days'
     WHERE NOT EXISTS (SELECT 1 FROM public.community_answers a WHERE a.question_id = q.id AND a.author_id = f.id)
     ORDER BY q.answers_count, q.created_at DESC LIMIT 1)
    UNION ALL
    SELECT 'poser_question', '{}'::jsonb FROM flags
  )
  SELECT c.code, q.priority, c.context
  FROM cand c
  JOIN public.keys_quests q ON q.code = c.code AND q.active
  WHERE (q.season_start IS NULL OR p_week + 6 >= q.season_start)
    AND (q.season_end IS NULL OR p_week <= q.season_end)
  ORDER BY q.priority;
$function$;

CREATE OR REPLACE FUNCTION public.keys_quest_profile_done(p_user uuid, p_code text, p_week date)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  -- cle3_quetes, cle3d_releves, qdc1_questions_du_coin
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
    -- Lot QDC1 : une question ou une réponse visible publiée dans la semaine.
    WHEN 'poser_question' THEN EXISTS (
      SELECT 1 FROM public.community_questions q WHERE q.author_id = p_user AND NOT q.is_hidden
        AND q.created_at >= (p_week::timestamp AT TIME ZONE 'Europe/Paris'))
    WHEN 'repondre_question' THEN EXISTS (
      SELECT 1 FROM public.community_answers a WHERE a.author_id = p_user AND NOT a.is_hidden
        AND a.created_at >= (p_week::timestamp AT TIME ZONE 'Europe/Paris'))
    ELSE false
  END;
$function$;

REVOKE ALL ON FUNCTION public.keys_quest_candidates(uuid, date) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.keys_quest_profile_done(uuid, text, date) FROM PUBLIC, anon, authenticated;
