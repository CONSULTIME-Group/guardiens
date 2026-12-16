-- Lot FIN4 (16/12/2026, audit claude/lots/audit-fin-de-garde-16-decembre-2026.md,
-- « ok go » de Jérémie et ses quatre choix du 16/12 à 20 h 50).
-- Repère : fin4_garde_a_eu_lieu.
--
-- Constat (base du 16/12) : 10 gardes terminées avec un gardien retenu, 4 sans
-- aucun avis ; aucune conversation après le début de la garde ; les 30 points
-- garde_realisee partaient aux deux membres au passage en completed, sans
-- aucune trace que la garde avait eu lieu (18 lignes au registre).
--
-- Choix de Jérémie :
--  1. Points : chacun à sa réponse. Un membre reçoit garde_realisee quand lui
--     répond « oui » à « La garde a bien eu lieu ? » ou dépose son avis.
--  2. « Annulée » : la garde passe en cancelled tout de suite.
--  3. « Reportée » : nouvelles dates proposées, confirmées par l'autre membre,
--     la garde repart en confirmed avec ces dates.
--  4. Sans réponse ni avis : aucun point.
--
-- 1. sit_end_checks : une réponse par membre et par garde (happened,
--    postponed, cancelled), dates proposées pour un report. Lecture par les
--    deux membres de la garde, aucune écriture directe.
-- 2. sit_end_party(garde, membre) : owner, sitter (candidature acceptée) ou null.
-- 3. answer_sit_end_check(garde, réponse, début, fin) : seule écriture.
--    happened : points du membre ; un report en attente de l'autre est retiré.
--    cancelled : garde en cancelled (cancelled_by nul : un constat, compté
--      dans aucune annulation de membre), notification à l'autre membre ;
--      si l'autre a déjà confirmé (oui ou avis), aucune annulation : signal à
--      l'équipe (admin_signals, garde_annulee_contestee) et réponse disputed.
--    postponed : dates à venir, aucun avis déposé sur la garde ; notification
--      à l'autre membre.
--    postponed_confirm : l'autre membre confirme le report en attente ; la
--      garde repart en confirmed avec les nouvelles dates, les réponses sont
--      effacées (la question reviendra après la nouvelle fin).
-- 4. keys_sit_completed (passage en completed et filet de nuit keys_daily)
--    ne crédite que le membre qui a répondu « oui » ou déposé son avis.
-- 5. Avis déposé : déclencheur trg_fin4_review_garde, points garde_realisee
--    au membre qui écrit l'avis et réponse happened posée pour lui.
-- Rejouable.

CREATE TABLE IF NOT EXISTS public.sit_end_checks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sit_id uuid NOT NULL REFERENCES public.sits(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  role text NOT NULL CHECK (role IN ('owner', 'sitter')),
  answer text NOT NULL CHECK (answer IN ('happened', 'postponed', 'cancelled')),
  new_start_date date,
  new_end_date date,
  answered_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT sit_end_checks_un_membre UNIQUE (sit_id, user_id),
  CONSTRAINT sit_end_checks_dates CHECK (
    answer <> 'postponed' OR (new_start_date IS NOT NULL AND new_end_date IS NOT NULL AND new_end_date >= new_start_date)
  )
);

COMMENT ON TABLE public.sit_end_checks IS 'fin4_garde_a_eu_lieu : réponse de chaque membre à « La garde a bien eu lieu ? » (happened, postponed, cancelled). Écriture par answer_sit_end_check seulement.';

ALTER TABLE public.sit_end_checks ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.sit_end_checks FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.sit_end_checks TO authenticated;

CREATE OR REPLACE FUNCTION public.sit_end_party(p_sit uuid, p_user uuid)
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT CASE
    WHEN p_user IS NULL THEN NULL
    WHEN EXISTS (SELECT 1 FROM public.sits s WHERE s.id = p_sit AND s.user_id = p_user) THEN 'owner'
    WHEN EXISTS (SELECT 1 FROM public.applications a
                 WHERE a.sit_id = p_sit AND a.sitter_id = p_user AND a.status::text = 'accepted') THEN 'sitter'
    ELSE NULL
  END;
$$;

REVOKE ALL ON FUNCTION public.sit_end_party(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.sit_end_party(uuid, uuid) TO authenticated, service_role;

DROP POLICY IF EXISTS "fin4 sit end checks des deux membres" ON public.sit_end_checks;
CREATE POLICY "fin4 sit end checks des deux membres"
  ON public.sit_end_checks FOR SELECT TO authenticated
  USING (public.sit_end_party(sit_id, auth.uid()) IS NOT NULL);

CREATE OR REPLACE FUNCTION public.answer_sit_end_check(
  p_sit uuid,
  p_answer text,
  p_start date DEFAULT NULL,
  p_end date DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  -- fin4_garde_a_eu_lieu
  v_uid uuid := auth.uid();
  v_role text;
  v_sit public.sits%ROWTYPE;
  v_today date := (now() AT TIME ZONE 'Europe/Paris')::date;
  v_other uuid;
  v_other_row public.sit_end_checks%ROWTYPE;
  v_name text;
  v_points integer := 0;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'not_authenticated' USING ERRCODE = '42501';
  END IF;
  IF p_answer NOT IN ('happened', 'postponed', 'cancelled', 'postponed_confirm') THEN
    RAISE EXCEPTION 'bad_answer' USING ERRCODE = '22023';
  END IF;

  SELECT * INTO v_sit FROM public.sits WHERE id = p_sit FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'sit_not_found' USING ERRCODE = 'P0002';
  END IF;

  v_role := public.sit_end_party(p_sit, v_uid);
  IF v_role IS NULL THEN
    RAISE EXCEPTION 'not_party' USING ERRCODE = '42501';
  END IF;

  IF NOT (v_sit.status::text IN ('completed', 'archived')
          OR (v_sit.status::text = 'in_progress' AND v_sit.end_date IS NOT NULL AND v_sit.end_date < v_today)) THEN
    RAISE EXCEPTION 'sit_not_ended' USING ERRCODE = 'P0001';
  END IF;

  IF v_role = 'owner' THEN
    SELECT a.sitter_id INTO v_other FROM public.applications a
      WHERE a.sit_id = p_sit AND a.status::text = 'accepted' LIMIT 1;
  ELSE
    v_other := v_sit.user_id;
  END IF;

  SELECT * INTO v_other_row FROM public.sit_end_checks WHERE sit_id = p_sit AND user_id = v_other;
  SELECT first_name INTO v_name FROM public.profiles WHERE id = v_uid;

  IF p_answer = 'happened' THEN
    INSERT INTO public.sit_end_checks (sit_id, user_id, role, answer)
    VALUES (p_sit, v_uid, v_role, 'happened')
    ON CONFLICT (sit_id, user_id) DO UPDATE
      SET answer = 'happened', new_start_date = NULL, new_end_date = NULL, answered_at = now();
    -- Un report proposé par l'autre membre n'a plus lieu d'être.
    DELETE FROM public.sit_end_checks
     WHERE sit_id = p_sit AND user_id = v_other AND answer = 'postponed';
    v_points := public.keys_award(v_uid, 'garde_realisee', 'sits', p_sit, now(), NULL, NULL, 'live');
    RETURN jsonb_build_object('state', 'happened', 'points', v_points);
  END IF;

  IF p_answer = 'cancelled' THEN
    IF coalesce(v_other_row.answer, '') = 'happened'
       OR EXISTS (SELECT 1 FROM public.reviews r WHERE r.sit_id = p_sit AND r.reviewer_id = v_other) THEN
      INSERT INTO public.sit_end_checks (sit_id, user_id, role, answer)
      VALUES (p_sit, v_uid, v_role, 'cancelled')
      ON CONFLICT (sit_id, user_id) DO UPDATE
        SET answer = 'cancelled', new_start_date = NULL, new_end_date = NULL, answered_at = now();
      INSERT INTO public.admin_signals (signal_type, severity, entity_type, entity_id, metadata)
      VALUES ('garde_annulee_contestee', 'warning', 'sit', p_sit,
              jsonb_build_object('repere', 'fin4_garde_a_eu_lieu', 'declared_by', v_uid, 'role', v_role, 'other', v_other));
      RETURN jsonb_build_object('state', 'disputed');
    END IF;

    INSERT INTO public.sit_end_checks (sit_id, user_id, role, answer)
    VALUES (p_sit, v_uid, v_role, 'cancelled')
    ON CONFLICT (sit_id, user_id) DO UPDATE
      SET answer = 'cancelled', new_start_date = NULL, new_end_date = NULL, answered_at = now();
    UPDATE public.sits
       SET status = 'cancelled'::sit_status,
           cancelled_at = now(),
           cancelled_by = NULL,
           cancellation_reason = 'garde_non_realisee'
     WHERE id = p_sit;
    IF v_other IS NOT NULL THEN
      INSERT INTO public.notifications (user_id, type, title, body, link, actor_name)
      VALUES (v_other, 'sit_cancelled', 'Garde annulée',
              coalesce(v_name, 'L''autre membre') || ' indique que la garde « ' || coalesce(v_sit.title, '') || ' » a été annulée.',
              '/sits/' || p_sit, v_name);
    END IF;
    RETURN jsonb_build_object('state', 'cancelled');
  END IF;

  IF p_answer = 'postponed' THEN
    IF p_start IS NULL OR p_end IS NULL OR p_start < v_today OR p_end < p_start THEN
      RAISE EXCEPTION 'bad_dates' USING ERRCODE = '22023';
    END IF;
    IF EXISTS (SELECT 1 FROM public.reviews r WHERE r.sit_id = p_sit) THEN
      RAISE EXCEPTION 'already_reviewed' USING ERRCODE = 'P0001';
    END IF;
    INSERT INTO public.sit_end_checks (sit_id, user_id, role, answer, new_start_date, new_end_date)
    VALUES (p_sit, v_uid, v_role, 'postponed', p_start, p_end)
    ON CONFLICT (sit_id, user_id) DO UPDATE
      SET answer = 'postponed', new_start_date = p_start, new_end_date = p_end, answered_at = now();
    IF v_other IS NOT NULL THEN
      INSERT INTO public.notifications (user_id, type, title, body, link, actor_name)
      VALUES (v_other, 'sit_postponed', 'Garde reportée ?',
              coalesce(v_name, 'L''autre membre') || ' propose de reporter la garde du '
                || to_char(p_start, 'DD/MM/YYYY') || ' au ' || to_char(p_end, 'DD/MM/YYYY') || '. Confirmez les nouvelles dates.',
              '/review/' || p_sit, v_name);
    END IF;
    RETURN jsonb_build_object('state', 'postponed');
  END IF;

  -- postponed_confirm : l'autre membre a proposé un report, celui-ci le confirme.
  IF coalesce(v_other_row.answer, '') <> 'postponed' THEN
    RAISE EXCEPTION 'no_pending_postponement' USING ERRCODE = 'P0001';
  END IF;
  IF v_other_row.new_start_date < v_today THEN
    RAISE EXCEPTION 'bad_dates' USING ERRCODE = '22023';
  END IF;
  UPDATE public.sits
     SET status = 'confirmed'::sit_status,
         start_date = v_other_row.new_start_date,
         end_date = v_other_row.new_end_date
   WHERE id = p_sit;
  DELETE FROM public.sit_end_checks WHERE sit_id = p_sit;
  IF v_other IS NOT NULL THEN
    INSERT INTO public.notifications (user_id, type, title, body, link, actor_name)
    VALUES (v_other, 'sit_postponed', 'Nouvelles dates confirmées',
            coalesce(v_name, 'L''autre membre') || ' confirme la garde du '
              || to_char(v_other_row.new_start_date, 'DD/MM/YYYY') || ' au ' || to_char(v_other_row.new_end_date, 'DD/MM/YYYY') || '.',
            '/sits/' || p_sit, v_name);
  END IF;
  RETURN jsonb_build_object('state', 'rescheduled',
                            'start_date', v_other_row.new_start_date, 'end_date', v_other_row.new_end_date);
END;
$$;

REVOKE ALL ON FUNCTION public.answer_sit_end_check(uuid, text, date, date) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.answer_sit_end_check(uuid, text, date, date) TO authenticated;

-- 4. keys_sit_completed (appelée au passage en completed par keys_on_sit et
--    chaque nuit par keys_daily, filet de 35 jours) ne crédite plus que le
--    membre qui a répondu « oui » ou déposé son avis. Reprise de la production
--    (md5 e0eca6ce7a825d1769b51dd258dcd6cd au 16/12) avec cette seule condition.
CREATE OR REPLACE FUNCTION public.keys_sit_completed(p_sit uuid, p_owner uuid, p_at timestamp with time zone, p_origin text DEFAULT 'live'::text)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  -- fin4_garde_a_eu_lieu : chacun à sa réponse.
  r record;
  v integer := 0;
BEGIN
  FOR r IN SELECT DISTINCT a.sitter_id FROM public.applications a
           WHERE a.sit_id = p_sit AND a.status::text = 'accepted'
             AND EXISTS (SELECT 1 FROM public.sit_end_checks c
                         WHERE c.sit_id = p_sit AND c.user_id = a.sitter_id AND c.answer = 'happened') LOOP
    v := v + public.keys_award(r.sitter_id, 'garde_realisee', 'sits', p_sit, p_at, NULL, NULL, p_origin);
  END LOOP;
  IF EXISTS (SELECT 1 FROM public.sit_end_checks c
             WHERE c.sit_id = p_sit AND c.user_id = p_owner AND c.answer = 'happened') THEN
    v := v + public.keys_award(p_owner, 'garde_realisee', 'sits', p_sit, p_at, NULL, NULL, p_origin);
  END IF;
  RETURN v;
END;
$function$;

-- 5. L'avis vaut « oui » pour celui qui l'écrit.
CREATE OR REPLACE FUNCTION public.fin4_review_garde()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_role text;
BEGIN
  -- fin4_garde_a_eu_lieu
  BEGIN
    IF NEW.sit_id IS NOT NULL AND coalesce(NEW.review_type, 'garde') = 'garde' THEN
      v_role := public.sit_end_party(NEW.sit_id, NEW.reviewer_id);
      IF v_role IS NOT NULL THEN
        INSERT INTO public.sit_end_checks (sit_id, user_id, role, answer)
        VALUES (NEW.sit_id, NEW.reviewer_id, v_role, 'happened')
        ON CONFLICT (sit_id, user_id) DO UPDATE
          SET answer = 'happened', new_start_date = NULL, new_end_date = NULL, answered_at = now();
        PERFORM public.keys_award(NEW.reviewer_id, 'garde_realisee', 'sits', NEW.sit_id, now(), NULL, NULL, 'live');
      END IF;
    END IF;
  EXCEPTION WHEN OTHERS THEN
    PERFORM public.keys_log_error('reviews', SQLSTATE, SQLERRM, jsonb_build_object('review_id', NEW.id, 'repere', 'fin4_garde_a_eu_lieu'));
  END;
  RETURN NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.fin4_review_garde() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_fin4_review_garde ON public.reviews;
CREATE TRIGGER trg_fin4_review_garde
  AFTER INSERT ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.fin4_review_garde();