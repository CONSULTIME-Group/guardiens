-- Lot PER5 (31/12/2026) : le chemin d'un groupe de sortie sur le tableau de bord. Accord de Jérémie, 12 h 05.
-- Une seule fonction change, perron_idea : aucune donnée touchée, mêmes droits. Rejouable. Marqueur : per5_chemin.
-- Retour arrière : rejouer perron_idea depuis 0298_per4_groupe_emails.sql.
CREATE OR REPLACE FUNCTION public.perron_idea() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
-- per5_chemin : l'envie en attente reste à l'écran, avec l'idée suivante à côté ; sans question à poser, la raison est dite.
-- per4_groupe : une sortie déjà définie se propose aussi, avec sa date et ses places.
-- per3_groupe : une seule chose à la fois. D'abord un groupe où l'on m'attend, puis un groupe en cours, puis une question.
DECLARE v_me uuid := auth.uid(); v_today date := (now() AT TIME ZONE 'Europe/Paris')::date; v_month date := date_trunc('month', v_today)::date;
  v_lat numeric; v_lng numeric; v_city text; v_room jsonb; v_idea jsonb;
BEGIN
  IF NOT public.perrons_open_to(v_me) THEN RETURN jsonb_build_object('state', 'none'); END IF;
  IF public.perron_closes_on(v_month) < v_today + 14 THEN v_month := (v_month + interval '1 month')::date; END IF;

  SELECT jsonb_build_object('state', CASE WHEN p.status = 'waiting' THEN 'waiting' ELSE 'room' END, 'perron', p.id, 'slug', p.slug, 'title', public.perron_title(p), 'activity', p.activity, 'activity_note', p.activity_note,
      'month', p.month, 'status', p.status, 'needs_me', r.needs_me,
      -- Ce que le groupe attend de moi : le rendez-vous si le brassard est entre mes mains, sinon mes jours.
      'turn', CASE WHEN p.status <> 'open' THEN NULL WHEN v_me IN (p.captain_id, p.offered_id) THEN 'meeting'
        WHEN NOT EXISTS (SELECT 1 FROM public.perron_day_votes v WHERE v.perron_id = p.id AND v.user_id = v_me) THEN 'days' END, 'place_label', p.place_label, 'starts_at', o.starts_at, 'meeting', o.place_label,
      'people', (SELECT coalesce(jsonb_agg(jsonb_build_object('id', pr.id, 'first_name', pr.first_name, 'avatar_url', pr.avatar_url) ORDER BY m.joined_at), '[]'::jsonb)
                 FROM public.perron_members m JOIN public.profiles pr ON pr.id = m.user_id WHERE m.perron_id = p.id AND m.status = 'in' AND m.user_id <> v_me
                   AND (o.id IS NULL OR m.user_id = o.organizer_id OR EXISTS (SELECT 1 FROM public.outing_attendees a WHERE a.outing_id = o.id AND a.user_id = m.user_id AND a.status = 'going')))) INTO v_room
  FROM public.my_perrons() r JOIN public.perrons p ON p.id = r.id LEFT JOIN public.outings o ON o.id = p.outing_id
  WHERE p.status IN ('waiting', 'open') OR (p.status = 'dated' AND o.status = 'open' AND o.starts_at > now())
  ORDER BY r.needs_me DESC, (p.status = 'dated') DESC, (p.status = 'open') DESC, p.month, p.created_at LIMIT 1;
  IF v_room IS NOT NULL AND v_room ->> 'state' = 'room' THEN RETURN v_room; END IF;

  SELECT round(p.latitude::numeric, 2), round(p.longitude::numeric, 2), nullif(btrim(p.city), '') INTO v_lat, v_lng, v_city FROM public.profiles p WHERE p.id = v_me;
  IF v_lat IS NOT NULL AND v_lng IS NOT NULL AND v_city IS NOT NULL THEN
    WITH mine AS (
      SELECT DISTINCT t.activity, t.category FROM public.perron_tastes() t
      WHERE t.taste IN (SELECT unnest(s.interests) FROM public.sitter_profiles s WHERE s.user_id = v_me UNION SELECT unnest(o.interests) FROM public.owner_profiles o WHERE o.user_id = v_me)
        AND NOT EXISTS (SELECT 1 FROM public.perron_declines d WHERE d.user_id = v_me AND d.activity = t.activity AND d.month = v_month)
        AND NOT EXISTS (SELECT 1 FROM public.perrons p JOIN public.perron_members m ON m.perron_id = p.id AND m.user_id = v_me WHERE p.activity = t.activity AND p.month >= v_month AND (m.status = 'left' OR p.status <> 'closed'))
        AND NOT EXISTS (SELECT 1 FROM public.perrons p JOIN public.perron_requests q ON q.perron_id = p.id AND q.user_id = v_me AND q.status IN ('pending', 'later') WHERE p.activity = t.activity AND p.month = v_month)),
    near AS (
      SELECT p.id FROM public.profiles p
      WHERE p.id <> v_me AND coalesce(p.account_status, 'active') = 'active' AND p.last_seen_at > now() - interval '90 days'
        AND p.latitude BETWEEN v_lat - 0.28 AND v_lat + 0.28 AND p.longitude BETWEEN v_lng - 0.45 AND v_lng + 0.45
        AND public.outing_distance_km(p.latitude::numeric, p.longitude::numeric, v_lat, v_lng) <= 30 AND NOT public.members_blocked(v_me, p.id)),
    scored AS (
      SELECT m.activity, m.category,
        (SELECT count(*) FROM near n WHERE EXISTS (SELECT 1 FROM public.perron_tastes() t WHERE t.activity = m.activity
           AND (EXISTS (SELECT 1 FROM public.sitter_profiles s WHERE s.user_id = n.id AND t.taste = ANY (s.interests)) OR EXISTS (SELECT 1 FROM public.owner_profiles o WHERE o.user_id = n.id AND t.taste = ANY (o.interests))))) AS others,
        g.id AS perron, g.slug, public.perron_seats(g.id) AS people, d.outing
      FROM mine m LEFT JOIN LATERAL (
        SELECT p.id, p.slug FROM public.perrons p WHERE p.activity = m.activity AND p.month = v_month AND p.scope = 'near' AND p.status = 'open' AND p.hidden_at IS NULL
          AND public.outing_distance_km(p.latitude, p.longitude, v_lat, v_lng) <= 30 AND public.perron_seats(p.id) < p.capacity AND NOT public.perron_blocked(p.id, v_me)
        ORDER BY public.outing_distance_km(p.latitude, p.longitude, v_lat, v_lng) LIMIT 1) g ON true
      LEFT JOIN LATERAL (
        SELECT jsonb_build_object('id', o.id, 'slug', o.slug, 'title', o.title, 'starts_at', o.starts_at, 'meeting', o.place_label, 'people', o.reserved + n.n, 'left', o.capacity - o.reserved - n.n) AS outing
        FROM public.perrons p JOIN public.outings o ON o.id = p.outing_id
        CROSS JOIN LATERAL (SELECT count(*)::integer AS n FROM public.outing_attendees a WHERE a.outing_id = o.id AND a.status = 'going') n
        WHERE p.activity = m.activity AND p.status = 'dated' AND p.scope = 'near' AND p.hidden_at IS NULL AND p.month <= v_month AND o.status = 'open' AND o.hidden_at IS NULL AND o.starts_at > now()
          AND o.capacity - o.reserved - n.n > 0 AND public.outing_distance_km(p.latitude, p.longitude, v_lat, v_lng) <= 30
          AND NOT public.perron_in(p.id, v_me) AND NOT public.perron_blocked(p.id, v_me) AND NOT public.members_blocked(o.organizer_id, v_me)
          AND NOT EXISTS (SELECT 1 FROM public.outing_attendees a WHERE a.outing_id = o.id AND a.user_id = v_me)
        ORDER BY o.starts_at LIMIT 1) d ON g.id IS NULL)
    SELECT jsonb_build_object('state', CASE WHEN s.outing IS NULL THEN 'ask' ELSE 'outing' END, 'outing', s.outing, 'activity', s.activity, 'category', s.category, 'month', v_month, 'city', v_city, 'others', s.others, 'perron', s.perron, 'people', coalesce(s.people, 0)) INTO v_idea
    FROM scored s ORDER BY (s.perron IS NOT NULL) DESC, (s.outing IS NOT NULL) DESC, s.others DESC, s.activity LIMIT 1;
  END IF;
  -- Un groupe ou une sortie qui existe déjà passe devant l'envie en attente. Sinon l'envie reste, et l'idée suivante l'accompagne si d'autres la partagent.
  IF v_room IS NOT NULL AND (v_idea IS NULL OR (v_idea ->> 'perron' IS NULL AND v_idea ->> 'state' = 'ask')) THEN
    RETURN v_room || CASE WHEN (v_idea ->> 'others')::integer > 0 THEN jsonb_build_object('next', v_idea) ELSE '{}'::jsonb END;
  END IF;
  IF v_idea IS NOT NULL THEN RETURN v_idea; END IF;
  RETURN jsonb_build_object('state', 'none', 'why', CASE
    WHEN NOT EXISTS (SELECT 1 FROM public.perron_tastes() t
      WHERE t.taste IN (SELECT unnest(s.interests) FROM public.sitter_profiles s WHERE s.user_id = v_me UNION SELECT unnest(o.interests) FROM public.owner_profiles o WHERE o.user_id = v_me)) THEN 'tastes'
    WHEN v_lat IS NULL OR v_lng IS NULL OR v_city IS NULL THEN 'place' ELSE 'done' END);
END $fn$;
REVOKE ALL ON FUNCTION public.perron_idea() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.perron_idea() TO authenticated, service_role;
