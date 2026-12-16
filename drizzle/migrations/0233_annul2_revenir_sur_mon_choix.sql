-- Lot ANNUL2 (16/12/2026, acceptation par erreur de Karine à Fréjus, audit
-- claude/lots/audit-messagerie-16-decembre-2026.md, « 3. Oui » de Jérémie à
-- 21 h 27 : le propriétaire peut revenir sur son choix dans l'heure).
-- Repère : annul2_revenir_sur_mon_choix.
--
-- Constat du 16/12 : une acceptation (accept_application) refuse d'un coup les
-- autres candidatures ouvertes et confirme la garde ; aucun retour arrière
-- n'existe, la remise en état s'est faite à la main en base.
--
-- 1. accept_choice_log : trace des candidatures acceptées et refusées par
--    accept_application (drapeau app.via_accept_rpc posé par la RPC), écrite
--    par le déclencheur trg_annul2_accept_choice_log. Aucune lecture ni
--    écriture directe par les membres.
-- 2. accept_undo_deadline(garde) : fin du délai d'une heure pour le
--    propriétaire de la garde, null sinon.
-- 3. undo_accept_application(candidature) : propriétaire seul, garde
--    confirmée, candidature acceptée depuis moins d'une heure, garde à venir.
--    La candidature retenue et celles refusées par la même acceptation
--    repassent en attente, la garde repasse publiée et ouverte aux
--    candidatures. Un message système dans chaque conversation prévient les
--    gardiens (notification, email et push des messages).
--    Les points déjà crédités restent (keys) ; les invitations closes à la
--    confirmation restent closes.
-- Rejouable.

CREATE TABLE IF NOT EXISTS public.accept_choice_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sit_id uuid NOT NULL REFERENCES public.sits(id) ON DELETE CASCADE,
  application_id uuid NOT NULL REFERENCES public.applications(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('accepted', 'auto_rejected')),
  txid bigint NOT NULL DEFAULT txid_current(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS accept_choice_log_sit_idx ON public.accept_choice_log (sit_id, created_at DESC);

COMMENT ON TABLE public.accept_choice_log IS 'annul2_revenir_sur_mon_choix : candidatures acceptées et refusées par accept_application, pour le retour arrière d''une heure.';

ALTER TABLE public.accept_choice_log ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.accept_choice_log FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.annul2_log_accept_choice()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
-- annul2_revenir_sur_mon_choix
BEGIN
  IF coalesce(current_setting('app.via_accept_rpc', true), '') <> '1' THEN
    RETURN NULL;
  END IF;
  IF NEW.status = 'accepted'::application_status AND OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO public.accept_choice_log (sit_id, application_id, kind) VALUES (NEW.sit_id, NEW.id, 'accepted');
  ELSIF NEW.status = 'rejected'::application_status AND OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO public.accept_choice_log (sit_id, application_id, kind) VALUES (NEW.sit_id, NEW.id, 'auto_rejected');
  END IF;
  RETURN NULL;
EXCEPTION WHEN OTHERS THEN
  -- La trace ne bloque jamais une acceptation.
  RETURN NULL;
END;
$function$;

REVOKE ALL ON FUNCTION public.annul2_log_accept_choice() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_annul2_accept_choice_log ON public.applications;
CREATE TRIGGER trg_annul2_accept_choice_log
  AFTER UPDATE OF status ON public.applications
  FOR EACH ROW EXECUTE FUNCTION public.annul2_log_accept_choice();

CREATE OR REPLACE FUNCTION public.accept_undo_deadline(p_sit_id uuid)
 RETURNS timestamptz
 LANGUAGE sql
 STABLE
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  -- annul2_revenir_sur_mon_choix
  SELECT l.created_at + interval '1 hour'
  FROM public.accept_choice_log l
  JOIN public.sits s ON s.id = l.sit_id
  JOIN public.applications a ON a.id = l.application_id
  WHERE l.sit_id = p_sit_id
    AND l.kind = 'accepted'
    AND s.user_id = auth.uid()
    AND s.status = 'confirmed'::sit_status
    AND a.status = 'accepted'::application_status
    AND s.start_date > current_date
    AND l.created_at > now() - interval '1 hour'
  ORDER BY l.created_at DESC
  LIMIT 1;
$function$;

REVOKE ALL ON FUNCTION public.accept_undo_deadline(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.accept_undo_deadline(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.undo_accept_application(p_application_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
-- annul2_revenir_sur_mon_choix
DECLARE
  v_app public.applications%ROWTYPE;
  v_sit public.sits%ROWTYPE;
  v_log public.accept_choice_log%ROWTYPE;
  v_owner_name text;
  v_reopened uuid[] := ARRAY[]::uuid[];
  v_row record;
  v_conv uuid;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'not_authenticated' USING ERRCODE = '42501';
  END IF;
  SELECT * INTO v_app FROM public.applications WHERE id = p_application_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'application_not_found' USING ERRCODE = 'P0002';
  END IF;
  SELECT * INTO v_sit FROM public.sits WHERE id = v_app.sit_id FOR UPDATE;
  IF v_sit.user_id IS DISTINCT FROM auth.uid() THEN
    RAISE EXCEPTION 'not_owner' USING ERRCODE = '42501';
  END IF;
  IF v_app.status <> 'accepted'::application_status OR v_sit.status <> 'confirmed'::sit_status THEN
    RAISE EXCEPTION 'undo_not_available' USING ERRCODE = '22023';
  END IF;
  IF v_sit.start_date <= current_date THEN
    RAISE EXCEPTION 'undo_too_late' USING ERRCODE = '22023';
  END IF;
  SELECT * INTO v_log FROM public.accept_choice_log
   WHERE application_id = v_app.id AND kind = 'accepted'
   ORDER BY created_at DESC LIMIT 1;
  IF NOT FOUND OR v_log.created_at <= now() - interval '1 hour' THEN
    RAISE EXCEPTION 'undo_too_late' USING ERRCODE = '22023';
  END IF;

  -- La candidature retenue repasse en attente (transition du propriétaire).
  UPDATE public.applications SET status = 'pending'::application_status WHERE id = v_app.id;

  -- Les candidatures refusées par cette même acceptation repassent en attente.
  FOR v_row IN
    SELECT a.id, a.sitter_id
    FROM public.accept_choice_log l
    JOIN public.applications a ON a.id = l.application_id
    WHERE l.sit_id = v_sit.id
      AND l.kind = 'auto_rejected'
      AND l.txid = v_log.txid
      AND a.status = 'rejected'::application_status
      AND a.declined_at IS NULL
  LOOP
    UPDATE public.applications SET status = 'pending'::application_status WHERE id = v_row.id;
    v_reopened := v_reopened || v_row.sitter_id;
  END LOOP;

  -- La garde repasse publiée et ouverte aux candidatures.
  UPDATE public.sits
     SET status = 'published'::sit_status,
         accepting_applications = true,
         updated_at = now()
   WHERE id = v_sit.id;

  DELETE FROM public.accept_choice_log WHERE sit_id = v_sit.id AND txid = v_log.txid;

  SELECT first_name INTO v_owner_name FROM public.profiles WHERE id = v_sit.user_id;
  v_owner_name := coalesce(nullif(btrim(v_owner_name), ''), 'Le propriétaire');

  -- Messages système : la personne retenue, puis les candidatures rouvertes.
  FOR v_row IN
    SELECT v_app.sitter_id AS sitter_id, true AS chosen
    UNION ALL
    SELECT unnest(v_reopened), false
  LOOP
    SELECT c.id INTO v_conv FROM public.conversations c
     WHERE c.sit_id = v_sit.id AND c.sitter_id = v_row.sitter_id
     ORDER BY c.created_at LIMIT 1;
    IF v_conv IS NOT NULL THEN
      INSERT INTO public.messages (conversation_id, sender_id, content, is_system, metadata)
      VALUES (
        v_conv,
        v_sit.user_id,
        CASE WHEN v_row.chosen
          THEN v_owner_name || ' a repris son choix pour « ' || coalesce(v_sit.title, 'sa garde') || ' ». Votre candidature est de nouveau en attente.'
          ELSE v_owner_name || ' a rouvert sa garde « ' || coalesce(v_sit.title, 'sa garde') || ' ». Votre candidature est de nouveau en attente.'
        END,
        true,
        jsonb_build_object('kind', 'annul2_choice_undone')
      );
    ELSE
      INSERT INTO public.notifications (user_id, type, title, body, link)
      VALUES (
        v_row.sitter_id, 'info', 'Candidature de nouveau en attente',
        v_owner_name || ' a rouvert sa garde « ' || coalesce(v_sit.title, 'sa garde') || ' ». Votre candidature est de nouveau en attente.',
        '/sits/' || v_sit.id
      );
    END IF;
    v_conv := NULL;
  END LOOP;

  RETURN jsonb_build_object(
    'success', true,
    'sit_id', v_sit.id,
    'application_id', v_app.id,
    'reopened_count', coalesce(array_length(v_reopened, 1), 0)
  );
END;
$function$;

REVOKE ALL ON FUNCTION public.undo_accept_application(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.undo_accept_application(uuid) TO authenticated;
