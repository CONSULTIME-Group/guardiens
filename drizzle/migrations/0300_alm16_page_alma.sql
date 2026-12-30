-- Lot ALM16 : la page d'Alma. Le membre relit ses échanges, les efface, et ils disparaissent seuls après 12 mois.
-- Rejouable. Repère : alm16_mes_echanges.

-- 1. Relire. Un échange né d'un danger ou d'une détresse n'est jamais listé : l'écran peut être lu par un proche.
CREATE OR REPLACE FUNCTION public.my_alma_exchanges(_limit integer DEFAULT 200)
RETURNS TABLE (id uuid, created_at timestamptz, question text, answer text, action jsonb)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public', 'pg_temp'
AS $function$
  -- alm16_mes_echanges
  SELECT c.id, c.created_at, c.question, c.answer, c.proposed_action
    FROM public.alma_conversations c
   WHERE c.user_id = auth.uid()
     AND c.question IS NOT NULL AND c.answer IS NOT NULL
     AND c.refusal_reason IS NULL
     AND coalesce(c.classification->>'safety', 'none') = 'none'
   ORDER BY c.created_at DESC
   LIMIT least(greatest(coalesce(_limit, 200), 1), 400);
$function$;
REVOKE ALL ON FUNCTION public.my_alma_exchanges(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_alma_exchanges(integer) TO authenticated, service_role;

-- 2. Effacer. Sans liste : tout, y compris ce qui n'est pas listé. Le contenu disparaît, avec les avis qui le citent.
--    La ligne vide reste jusqu'à la purge : elle ne sert qu'au nombre de messages du jour.
CREATE OR REPLACE FUNCTION public.erase_my_alma_exchanges(_ids uuid[] DEFAULT NULL)
RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_user uuid := auth.uid();
  v_ids uuid[];
BEGIN
  -- alm16_mes_echanges
  IF v_user IS NULL THEN
    RAISE EXCEPTION 'Connexion requise' USING ERRCODE = '42501';
  END IF;
  SELECT coalesce(array_agg(c.id), '{}') INTO v_ids
    FROM public.alma_conversations c
   WHERE c.user_id = v_user
     AND (_ids IS NULL OR c.id = ANY (_ids))
     AND (c.question IS NOT NULL OR c.answer IS NOT NULL);
  DELETE FROM public.alma_feedback WHERE conversation_id = ANY (v_ids);
  DELETE FROM public.alma_answer_reviews WHERE conversation_id = ANY (v_ids);
  UPDATE public.alma_conversations c
     SET question = NULL, answer = NULL, proposed_action = NULL, chips = NULL, page_path = NULL, register = NULL,
         classification = jsonb_strip_nulls(jsonb_build_object('kind', c.classification->>'kind', 'erased', true))
   WHERE c.id = ANY (v_ids);
  RETURN coalesce(array_length(v_ids, 1), 0);
END;
$function$;
REVOKE ALL ON FUNCTION public.erase_my_alma_exchanges(uuid[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.erase_my_alma_exchanges(uuid[]) TO authenticated, service_role;

-- 3. Purge à 12 mois, jamais moins, même si l'appel le demande.
CREATE OR REPLACE FUNCTION public.purge_alma_conversations(p_retention interval DEFAULT interval '12 months')
RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_count integer;
BEGIN
  -- alm16_mes_echanges
  DELETE FROM public.alma_conversations
   WHERE created_at < now() - greatest(coalesce(p_retention, interval '12 months'), interval '12 months');
  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END;
$function$;
REVOKE ALL ON FUNCTION public.purge_alma_conversations(interval) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.purge_alma_conversations(interval) TO service_role;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'purge-alma-conversations-daily') THEN
    PERFORM cron.unschedule('purge-alma-conversations-daily');
  END IF;
  PERFORM cron.schedule(
    'purge-alma-conversations-daily',
    '53 3 * * *',
    $cmd$SELECT public.run_logged_cron('purge-alma-conversations-daily', 'SELECT public.purge_alma_conversations(interval ''12 months'');', 0);$cmd$
  );
END $$;

-- 4. Politique de confidentialité 16 : durée de ces échanges. Même date que src/config/legalVersions.ts.
INSERT INTO public.legal_document_versions (document, version, published_on, effective_on, requires_reaccept) VALUES
  ('privacy', '16', DATE '2027-01-03', DATE '2027-01-03', false)
ON CONFLICT (document, version) DO UPDATE
  SET published_on = EXCLUDED.published_on, effective_on = EXCLUDED.effective_on, requires_reaccept = EXCLUDED.requires_reaccept;
