-- RGPD3 : l'effacement d'un compte anonymise aussi l'adresse email dans les
-- journaux d'envoi. Rejouable.
--
-- anonymize_user_account nettoyait le profil, mais l'adresse restait en clair
-- dans email_send_log, mass_email_sends, email_deferred_queue,
-- email_unsubscribe_tokens, error_logs et les deux journaux de plafond.
-- On remplace l'adresse par l'adresse technique du compte (deleted+<id>@guardiens.invalid),
-- la meme que celle deja posee sur le profil et l'authentification.
--
-- Ce qui reste volontairement : suppressed_emails (liste de blocage anti re-envoi,
-- levee seulement a une reinscription confirmee) et account_deletion_requests
-- (preuve de la demande attendue par la CNIL).

-- 1. Helper partage, appele par la fonction d'effacement et par le rattrapage.
CREATE OR REPLACE FUNCTION public.anonymize_account_email_logs(
  _user_id uuid, _old_email text, _new_email text
) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $fn$
BEGIN
  IF _old_email IS NULL OR _new_email IS NULL OR _old_email !~ '@' THEN
    RETURN;
  END IF;

  UPDATE public.email_send_log
     SET recipient_email = _new_email
   WHERE lower(recipient_email) = lower(_old_email);

  UPDATE public.mass_email_sends
     SET recipient_email = _new_email
   WHERE lower(recipient_email) = lower(_old_email);

  -- Un email encore en attente part a la corbeille avant d'etre anonymise.
  UPDATE public.email_deferred_queue
     SET status = 'cancelled',
         last_error = 'compte efface (RGPD3)',
         recipient_email = _new_email
   WHERE lower(recipient_email) = lower(_old_email)
     AND status NOT IN ('sent','cancelled','expired','failed','abandoned','superseded');
  UPDATE public.email_deferred_queue
     SET recipient_email = _new_email
   WHERE lower(recipient_email) = lower(_old_email);

  UPDATE public.email_unsubscribe_tokens
     SET email = _new_email
   WHERE lower(email) = lower(_old_email);

  UPDATE public.error_logs
     SET user_email = _new_email
   WHERE lower(user_email) = lower(_old_email);

  UPDATE public.email_cap_bypass_log
     SET recipient_email = _new_email
   WHERE lower(recipient_email) = lower(_old_email);

  UPDATE public.email_idempotency_hits
     SET recipient_email = _new_email
   WHERE lower(recipient_email) = lower(_old_email);
END;
$fn$;

REVOKE ALL ON FUNCTION public.anonymize_account_email_logs(uuid, text, text) FROM PUBLIC, anon, authenticated;

-- 2. La fonction d'effacement appelle le helper, juste avant d'anonymiser le profil.
-- (CREATE OR REPLACE complet pour garder la fonction intacte par ailleurs.)
CREATE OR REPLACE FUNCTION public.anonymize_user_account(_user_id uuid, _new_email text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  _prop_ids uuid[];
  _archived_sits int := 0;
  _cancelled_missions int := 0;
  _old_email text;
BEGIN
  IF _user_id IS NULL OR _new_email IS NULL THEN
    RAISE EXCEPTION 'anonymize_user_account: arguments requis';
  END IF;

  SELECT email INTO _old_email FROM public.profiles WHERE id = _user_id;

  -- RGPD3 : anonymiser l'adresse dans les journaux d'envoi.
  PERFORM public.anonymize_account_email_logs(_user_id, _old_email, _new_email);

  SELECT array_agg(id) INTO _prop_ids FROM public.properties WHERE user_id = _user_id;

  IF _prop_ids IS NOT NULL THEN
    DELETE FROM public.pets WHERE property_id = ANY(_prop_ids);
    DELETE FROM public.house_guides WHERE property_id = ANY(_prop_ids);
  END IF;
  DELETE FROM public.house_guides WHERE user_id = _user_id;
  DELETE FROM public.properties WHERE user_id = _user_id;
  DELETE FROM public.sitter_profiles WHERE user_id = _user_id;
  DELETE FROM public.owner_profiles WHERE user_id = _user_id;
  DELETE FROM public.sitter_gallery WHERE user_id = _user_id;
  DELETE FROM public.owner_gallery WHERE user_id = _user_id;
  DELETE FROM public.external_experiences WHERE user_id = _user_id;
  DELETE FROM public.identity_verification_logs WHERE user_id = _user_id;
  DELETE FROM public.emergency_sitter_profiles WHERE user_id = _user_id;
  DELETE FROM public.alert_preferences WHERE user_id = _user_id;
  DELETE FROM public.notification_preferences WHERE user_id = _user_id;
  DELETE FROM public.email_preferences WHERE user_id = _user_id;
  DELETE FROM public.favorites WHERE user_id = _user_id;
  DELETE FROM public.notifications WHERE user_id = _user_id;
  DELETE FROM public.alma_whisper_history WHERE user_id = _user_id;
  DELETE FROM public.alma_feedback WHERE user_id = _user_id;
  DELETE FROM public.alma_conversations WHERE user_id = _user_id;
  DELETE FROM public.alma_journal_shown WHERE user_id = _user_id;
  DELETE FROM public.alma_mood_views WHERE user_id = _user_id;
  UPDATE public.contact_messages
     SET name = 'Membre supprimé', email = _new_email, message = '[message effacé avec le compte]'
   WHERE (id IN (SELECT (s.metadata->>'contact_message_id')::uuid
                   FROM public.admin_signals s
                  WHERE s.entity_type = 'profile' AND s.entity_id = _user_id
                    AND s.metadata ? 'contact_message_id')
          OR (_old_email IS NOT NULL AND lower(email) = lower(_old_email)))
     AND message <> '[message effacé avec le compte]';
  UPDATE public.admin_signals
     SET metadata = jsonb_build_object('erased', true, 'day', metadata->'day')
   WHERE entity_type = 'profile' AND entity_id = _user_id
     AND signal_type LIKE 'alma%'
     AND NOT coalesce((metadata->>'erased')::boolean, false);

  UPDATE public.sits SET status = 'archived'
   WHERE user_id = _user_id AND status IN ('draft', 'published');
  GET DIAGNOSTICS _archived_sits = ROW_COUNT;

  UPDATE public.small_missions SET status = 'cancelled'
   WHERE user_id = _user_id AND status IN ('open', 'in_progress');
  GET DIAGNOSTICS _cancelled_missions = ROW_COUNT;

  UPDATE public.profiles SET
    first_name = 'Membre supprimé',
    last_name = '',
    email = _new_email,
    avatar_url = NULL,
    bio = NULL,
    city = NULL,
    postal_code = NULL,
    latitude = NULL,
    longitude = NULL,
    departement_code = NULL,
    date_of_birth = NULL,
    identity_document_url = NULL,
    identity_selfie_url = NULL,
    identity_verification_status = NULL,
    identity_verified = false,
    pro_status = 'none',
    pro_specialty = NULL,
    account_status = 'deleted',
    available_for_help = false,
    skill_categories = NULL,
    custom_skills = NULL,
    referral_code = NULL,
    referred_by = NULL,
    suspension_reason = NULL,
    updated_at = now()
  WHERE id = _user_id;

  RETURN jsonb_build_object(
    'user_id', _user_id,
    'archived_sits', _archived_sits,
    'cancelled_missions', _cancelled_missions
  );
END;
$function$;

-- 3. Rattrapage des comptes deja effaces (rejouable, borne aux comptes anonymises
--    dont l'adresse n'est pas redevenue active).
DO $backfill$
DECLARE r record;
BEGIN
  FOR r IN
    SELECT DISTINCT d.user_id,
           lower(d.requester_email) AS old_email,
           'deleted+'||d.user_id||'@guardiens.invalid' AS new_email
    FROM public.account_deletion_requests d
    JOIN public.profiles p ON p.id = d.user_id
    WHERE d.status='completed' AND d.requester_email ~ '@' AND d.user_id IS NOT NULL
      AND p.account_status='deleted'
      AND p.email = 'deleted+'||d.user_id||'@guardiens.invalid'
      AND NOT EXISTS (SELECT 1 FROM public.profiles q
                       WHERE lower(q.email)=lower(d.requester_email) AND q.account_status<>'deleted')
  LOOP
    PERFORM public.anonymize_account_email_logs(r.user_id, r.old_email, r.new_email);
  END LOOP;
END
$backfill$;
