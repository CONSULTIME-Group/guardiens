-- Lot LIEN1 (08/12/2026), repère lien1_lien_autre_compte : un lien d'email rejoué sous un autre compte reçoit other_account avant consumed.
CREATE OR REPLACE FUNCTION public.consume_email_deep_link(p_token text, p_caller uuid DEFAULT NULL::uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  r record;
  v_email text;
  c_session_window constant interval := interval '2 hours';
  c_session_templates constant text[] := ARRAY[
    'new-message', 'new-application', 'first-application-received', 'review-received',
    'mission-response-received', 'mission-question-received', 'mission-question-answered'
  ];
BEGIN
  IF p_token IS NULL OR p_token !~ '^[a-f0-9]{40,128}$' THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid');
  END IF;
  SELECT * INTO r FROM public.email_deep_link_tokens WHERE token = p_token;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid');
  END IF;
  -- Lot LIEN1 : un autre compte connecté reçoit other_account, même quand le
  -- jeton vient d'être consommé par le bon compte sur le même appareil.
  IF p_caller IS NOT NULL AND p_caller <> r.user_id THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'other_account', 'target_path', r.target_path);
  END IF;
  IF r.consumed_at IS NOT NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'consumed', 'target_path', r.target_path);
  END IF;
  IF r.expires_at <= now() THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'expired', 'target_path', r.target_path);
  END IF;
  IF r.conversation_id IS NOT NULL THEN
    PERFORM 1 FROM public.conversations c
    WHERE c.id = r.conversation_id
      AND (c.owner_id = r.user_id OR c.sitter_id = r.user_id);
    IF NOT FOUND THEN
      RETURN jsonb_build_object('ok', false, 'reason', 'forbidden');
    END IF;
  END IF;
  IF p_caller IS NOT NULL THEN
    UPDATE public.email_deep_link_tokens
    SET consumed_at = now()
    WHERE id = r.id AND consumed_at IS NULL;
    RETURN jsonb_build_object(
      'ok', true,
      'same_account', true,
      'target_path', r.target_path,
      'template_name', r.template_name,
      'message_id', r.message_id
    );
  END IF;
  IF r.template_name IS NULL
     OR NOT (r.template_name = ANY (c_session_templates))
     OR r.created_at < now() - c_session_window THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'login_required', 'target_path', r.target_path);
  END IF;
  UPDATE public.email_deep_link_tokens
  SET consumed_at = now()
  WHERE id = r.id AND consumed_at IS NULL;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'consumed', 'target_path', r.target_path);
  END IF;
  SELECT email INTO v_email FROM auth.users WHERE id = r.user_id;
  IF v_email IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid');
  END IF;
  RETURN jsonb_build_object(
    'ok', true,
    'email', v_email,
    'target_path', r.target_path,
    'template_name', r.template_name,
    'message_id', r.message_id
  );
END;
$function$;

REVOKE ALL ON FUNCTION public.consume_email_deep_link(text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_email_deep_link(text, uuid) TO service_role;