-- Lot CLE14 (26/12/2026, accord de Jérémie à 13 h 27) : deux gestes entrent au barème des clés.
-- 1. Répondre à un candidat après 72 h : 2 points (rien jusqu'ici ; 5 points sous 72 h, inchangé).
-- 2. Publier un chantier : 10 points, comme une sortie (5 jusqu'ici, au titre d'un besoin d'entraide).
-- Rien n'est recompté pour le passé. Rejouable. Repère : cle14_bareme.

INSERT INTO public.keys_actions (code, famille, libelle, points, points_min, points_max, cap_count, cap_period, is_fact, confirme_par, active) VALUES
  ('reponse_tardive', 'proprietaire', 'Réponse à un candidat après 72 h', 2, NULL, NULL, 5, 'group', false, 'système', true),
  ('chantier_publie', 'entraide', 'Chantier publié', 10, NULL, NULL, 2, 'month', false, 'système', true)
ON CONFLICT (code) DO NOTHING;

UPDATE public.keys_quests SET completion_actions = array_append(completion_actions, 'chantier_publie')
WHERE code = 'lancer' AND NOT ('chantier_publie' = ANY (completion_actions));

CREATE OR REPLACE FUNCTION public.keys_application_answered(p_app uuid, p_sit uuid, p_sitter uuid, p_created_at timestamp with time zone, p_answered_at timestamp with time zone, p_origin text DEFAULT 'live'::text)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  -- cle14_bareme : une réponse compte une fois, 5 points sous 72 h, 2 points ensuite.
  v integer;
  v_owner uuid;
BEGIN
  v := public.keys_award(p_sitter, 'candidature_reponse', 'applications', p_app, coalesce(p_answered_at, p_created_at), NULL, NULL, p_origin);
  IF p_answered_at IS NOT NULL
     AND NOT EXISTS (SELECT 1 FROM public.keys_ledger l
                     WHERE l.source_id = p_app AND l.action_code IN ('reponse_72h', 'reponse_tardive')) THEN
    SELECT s.user_id INTO v_owner FROM public.sits s WHERE s.id = p_sit;
    v := v + public.keys_award(v_owner,
      CASE WHEN p_answered_at - p_created_at <= interval '72 hours' THEN 'reponse_72h' ELSE 'reponse_tardive' END,
      'applications', p_app, p_answered_at, p_sit, NULL, p_origin);
  END IF;
  RETURN v;
END;
$function$;

CREATE OR REPLACE FUNCTION public.keys_on_mission()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  -- cle1_registre, cle14_bareme
  BEGIN
    IF TG_OP = 'INSERT' THEN
      PERFORM public.keys_award(NEW.user_id,
        CASE WHEN NEW.category::text = 'projet' THEN 'chantier_publie' ELSE 'entraide_publiee' END,
        'small_missions', NEW.id, NEW.created_at, NULL, NULL, 'live');
    END IF;
    IF NEW.status::text = 'completed' AND (TG_OP = 'INSERT' OR OLD.status::text IS DISTINCT FROM 'completed') THEN
      PERFORM public.keys_mission_completed(NEW.id, NEW.user_id, now(), 'live');
    END IF;
  EXCEPTION WHEN OTHERS THEN
    PERFORM public.keys_log_error('small_missions', SQLSTATE, SQLERRM, jsonb_build_object('mission_id', NEW.id));
  END;
  RETURN NULL;
END;
$function$;

CREATE OR REPLACE FUNCTION public.keys_backfill(p_since timestamp with time zone DEFAULT NULL::timestamp with time zone, p_origin text DEFAULT 'backfill'::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  -- cle1_registre
  -- cle14_bareme : un chantier compte comme un chantier.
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
  FOR r IN SELECT m.id, m.user_id, m.created_at, m.category::text AS cat FROM public.small_missions m
           WHERE m.created_at >= v_since
             AND NOT EXISTS (SELECT 1 FROM public.keys_ledger l WHERE l.source_id = m.id AND l.action_code IN ('entraide_publiee', 'chantier_publie'))
           ORDER BY m.created_at, m.id LOOP
    PERFORM public.keys_award(r.user_id, CASE WHEN r.cat = 'projet' THEN 'chantier_publie' ELSE 'entraide_publiee' END, 'small_missions', r.id, r.created_at, NULL, NULL, p_origin);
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
