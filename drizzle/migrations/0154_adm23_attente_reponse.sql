-- ADM23 (21/12/2026, audit claude/lots/audit-vue-ensemble-admin-21-decembre-2026.md section
-- "Workflow : les elements traites reviennent", "go tout" de Jeremie) : un geste humain
-- (ecrit au proprietaire, annonce diffusee, traite) ferme le signal, mais les detecteurs
-- (detect_pending_applications, detect_stale_drafts...) n'ont aucune memoire du geste et les
-- nudge-* recreent la ligne au passage suivant. Base du 21/12, 30 jours : 27 ecrits sur 27
-- revenus apres 6,8 h en moyenne, 21 traites sur 23 apres 6,0 h, 44 signaux no_applications sur 72
-- renes dans les 3 jours.
-- Correctif : fenetre de silence de 72 h apres un geste humain.
--  * table admin_signal_snoozes (un silence par signal_type et entity_id) ;
--  * trigger apres mise a jour : un signal ferme par un admin (tout geste humain, hors
--    fermeture automatique auto_resolved*) pose 72 h de silence ;
--    reouvrir le signal (annuler dans les 10 s) retire le silence ;
--  * trigger avant insertion : un signal du meme type et de la meme entite n'est pas recree
--    pendant le silence, sauf depart de la garde dans moins de 48 h ;
--  * admin_snooze_signals(ids, jours) : "Reporter" 3 ou 7 jours ;
--  * admin_work_list rend aussi 'waiting' (lignes en attente de reponse, avec le geste et sa date).
-- Aucune donnee existante modifiee. Rejouable.
CREATE TABLE IF NOT EXISTS public.admin_signal_snoozes (
  signal_type text NOT NULL,
  entity_id   uuid NOT NULL,
  entity_type text NOT NULL,
  gesture     text NOT NULL,
  admin_id    uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  metadata    jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at  timestamptz NOT NULL DEFAULT now(),
  snoozed_until timestamptz NOT NULL,
  PRIMARY KEY (signal_type, entity_id)
);
CREATE INDEX IF NOT EXISTS admin_signal_snoozes_until_idx ON public.admin_signal_snoozes (snoozed_until);
ALTER TABLE public.admin_signal_snoozes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admins read admin_signal_snoozes" ON public.admin_signal_snoozes;
CREATE POLICY "Admins read admin_signal_snoozes" ON public.admin_signal_snoozes
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
REVOKE ALL ON public.admin_signal_snoozes FROM PUBLIC, anon;
GRANT SELECT ON public.admin_signal_snoozes TO authenticated;
GRANT ALL ON public.admin_signal_snoozes TO service_role;

-- Date de depart de la garde que concerne un signal (null si inconnue).
CREATE OR REPLACE FUNCTION public.admin_signal_sit_start(p_entity_type text, p_entity_id uuid, p_metadata jsonb)
 RETURNS date
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_sit uuid;
  v_start date;
BEGIN
  IF p_entity_type = 'sit' THEN
    v_sit := p_entity_id;
  ELSIF p_entity_type = 'application' THEN
    SELECT a.sit_id INTO v_sit FROM public.applications a WHERE a.id = p_entity_id;
  END IF;
  IF v_sit IS NULL AND p_metadata ? 'sit_id' THEN
    BEGIN
      v_sit := (p_metadata->>'sit_id')::uuid;
    EXCEPTION WHEN OTHERS THEN
      v_sit := NULL;
    END;
  END IF;
  IF v_sit IS NULL THEN
    RETURN NULL;
  END IF;
  SELECT s.start_date::date INTO v_start FROM public.sits s WHERE s.id = v_sit;
  RETURN v_start;
EXCEPTION WHEN OTHERS THEN
  RETURN NULL;
END;
$function$;
REVOKE ALL ON FUNCTION public.admin_signal_sit_start(text, uuid, jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_signal_sit_start(text, uuid, jsonb) TO service_role;

-- Un geste humain pose le silence ; rouvrir le signal le retire.
CREATE OR REPLACE FUNCTION public.admin_signals_snooze_after_gesture()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  -- Geste humain : fermeture par un admin, hors fermeture automatique et hors "Reporter"
  -- (admin_snooze_signals pose lui-meme son silence). Couvre aussi resolved_sit_group,
  -- email_sent_manual, relance_cp_manquant_sent et les decisions des cartes.
  IF NEW.resolved_at IS NOT NULL AND OLD.resolved_at IS NULL
     AND NEW.entity_id IS NOT NULL
     AND NEW.admin_id IS NOT NULL
     AND NEW.action_taken IS NOT NULL
     AND NEW.action_taken NOT LIKE 'auto_resolved%'
     AND NEW.action_taken <> 'snoozed' THEN
    INSERT INTO public.admin_signal_snoozes
      (signal_type, entity_id, entity_type, gesture, admin_id, metadata, created_at, snoozed_until)
    VALUES
      (NEW.signal_type, NEW.entity_id, NEW.entity_type, NEW.action_taken, NEW.admin_id,
       jsonb_build_object('severity', NEW.severity, 'signal_id', NEW.id,
                          'sit_title', NEW.metadata->>'sit_title',
                          'sit_city', NEW.metadata->>'sit_city',
                          'owner_first_name', NEW.metadata->>'owner_first_name',
                          'sitter_first_name', NEW.metadata->>'sitter_first_name'),
       now(), now() + interval '72 hours')
    ON CONFLICT (signal_type, entity_id) DO UPDATE
      SET gesture = EXCLUDED.gesture, admin_id = EXCLUDED.admin_id, metadata = EXCLUDED.metadata,
          created_at = EXCLUDED.created_at, snoozed_until = EXCLUDED.snoozed_until;
  ELSIF NEW.resolved_at IS NULL AND OLD.resolved_at IS NOT NULL
     AND NEW.entity_id IS NOT NULL
     AND OLD.admin_id IS NOT NULL
     AND OLD.action_taken IS NOT NULL
     AND OLD.action_taken NOT LIKE 'auto_resolved%' THEN
    DELETE FROM public.admin_signal_snoozes
     WHERE signal_type = NEW.signal_type AND entity_id = NEW.entity_id;
  END IF;
  RETURN NEW;
END;
$function$;
REVOKE ALL ON FUNCTION public.admin_signals_snooze_after_gesture() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS trg_admin_signals_snooze_after_gesture ON public.admin_signals;
CREATE TRIGGER trg_admin_signals_snooze_after_gesture
  AFTER UPDATE OF resolved_at ON public.admin_signals
  FOR EACH ROW EXECUTE FUNCTION public.admin_signals_snooze_after_gesture();

-- Pendant le silence, le signal n'est pas recree, sauf depart dans moins de 48 h.
CREATE OR REPLACE FUNCTION public.admin_signals_respect_snooze()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_start date;
BEGIN
  IF NEW.entity_id IS NULL OR NOT EXISTS (
    SELECT 1 FROM public.admin_signal_snoozes z
     WHERE z.signal_type = NEW.signal_type AND z.entity_id = NEW.entity_id AND z.snoozed_until > now()
  ) THEN
    RETURN NEW;
  END IF;
  v_start := public.admin_signal_sit_start(NEW.entity_type, NEW.entity_id, NEW.metadata);
  IF v_start IS NOT NULL AND v_start <= ((now() AT TIME ZONE 'Europe/Paris')::date + 2) THEN
    DELETE FROM public.admin_signal_snoozes WHERE signal_type = NEW.signal_type AND entity_id = NEW.entity_id;
    RETURN NEW;
  END IF;
  RETURN NULL;
END;
$function$;
REVOKE ALL ON FUNCTION public.admin_signals_respect_snooze() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS trg_admin_signals_respect_snooze ON public.admin_signals;
CREATE TRIGGER trg_admin_signals_respect_snooze
  BEFORE INSERT ON public.admin_signals
  FOR EACH ROW EXECUTE FUNCTION public.admin_signals_respect_snooze();

-- "Reporter" : ferme les lignes et pose le silence pour 3 ou 7 jours.
CREATE OR REPLACE FUNCTION public.admin_snooze_signals(p_ids uuid[], p_days integer)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  n integer;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Not authorized' USING ERRCODE = '42501';
  END IF;
  IF p_days NOT IN (3, 7) THEN
    RAISE EXCEPTION 'Reporter : 3 ou 7 jours' USING ERRCODE = '22023';
  END IF;
  WITH closed AS (
    UPDATE public.admin_signals s
       SET resolved_at = now(), action_taken = 'snoozed', admin_id = auth.uid()
     WHERE s.id = ANY (p_ids) AND s.resolved_at IS NULL
    RETURNING s.signal_type, s.entity_id, s.entity_type, s.id, s.severity, s.metadata
  ), ins AS (
    INSERT INTO public.admin_signal_snoozes
      (signal_type, entity_id, entity_type, gesture, admin_id, metadata, created_at, snoozed_until)
    SELECT c.signal_type, c.entity_id, c.entity_type, 'snoozed', auth.uid(),
           jsonb_build_object('severity', c.severity, 'signal_id', c.id,
                              'sit_title', c.metadata->>'sit_title', 'sit_city', c.metadata->>'sit_city',
                              'owner_first_name', c.metadata->>'owner_first_name',
                              'sitter_first_name', c.metadata->>'sitter_first_name'),
           now(), now() + make_interval(days => p_days)
      FROM closed c
    ON CONFLICT (signal_type, entity_id) DO UPDATE
      SET gesture = 'snoozed', admin_id = EXCLUDED.admin_id, metadata = EXCLUDED.metadata,
          created_at = EXCLUDED.created_at, snoozed_until = EXCLUDED.snoozed_until
    RETURNING 1
  )
  SELECT count(*)::int INTO n FROM ins;
  RETURN coalesce(n, 0);
END;
$function$;
REVOKE ALL ON FUNCTION public.admin_snooze_signals(uuid[], integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_snooze_signals(uuid[], integer) TO authenticated, service_role;

-- admin_work_list rend aussi les lignes en attente de reponse.
DO $adm23$
DECLARE
  d text := pg_get_functiondef('public.admin_work_list()'::regprocedure);
  a constant text := $a$    'signals', v_signals,$a$;
BEGIN
  IF position('adm23_waiting' IN d) > 0 THEN
    RETURN;
  END IF;
  IF position(a IN d) = 0 THEN
    RAISE EXCEPTION 'ADM23 : ancre absente de admin_work_list, migration a reprendre depuis pg_get_functiondef';
  END IF;
  d := replace(d, a, a || $n$
    -- adm23_waiting : lignes en attente de reponse (geste fait, silence en cours)
    'waiting', coalesce((
      SELECT jsonb_agg(jsonb_build_object(
               'signal_type', z.signal_type, 'entity_type', z.entity_type, 'entity_id', z.entity_id,
               'gesture', z.gesture, 'at', z.created_at, 'until', z.snoozed_until,
               'admin_id', z.admin_id, 'metadata', z.metadata)
             ORDER BY z.snoozed_until)
        FROM public.admin_signal_snoozes z
       WHERE z.snoozed_until > now()
    ), '[]'::jsonb),$n$);
  EXECUTE d;
END
$adm23$;
