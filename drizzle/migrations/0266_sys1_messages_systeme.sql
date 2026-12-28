-- SYS1 (24/12/2026) : un message systeme est ecrit par Guardiens, jamais par un membre.
-- sys1_messages_systeme. Rejouable.
-- 1. Le site demande un evenement (liste fermee) ; la base verifie qu'il a eu lieu et ecrit le texte.
-- 2. Un message envoye directement par un membre est toujours un message ordinaire.
-- 3. Un message envoye ne se reecrit pas ; seul « lu » change.
-- 4. RGPD3c : les prenoms d'un compte efface partent aussi des emails differes, signaux et messages de l'equipe.

CREATE OR REPLACE FUNCTION public.post_sit_event(p_conversation_id uuid, p_event text)
RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $fn$
-- sys1_messages_systeme
DECLARE
  _me uuid := auth.uid();
  _c record;
  _s record;
  _other uuid;
  _first text;
  _name text;
  _text text;
  _reason text;
  _reco boolean;
  _pets text;
  _dates text := '';
  _months text[] := ARRAY['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
  _id uuid;
BEGIN
  IF _me IS NULL THEN RAISE EXCEPTION 'not_authenticated' USING ERRCODE = '42501'; END IF;

  SELECT c.id, c.sit_id, c.owner_id, c.sitter_id INTO _c
    FROM public.conversations c
   WHERE c.id = p_conversation_id AND _me IN (c.owner_id, c.sitter_id)
     FOR UPDATE;
  IF NOT FOUND OR _c.sit_id IS NULL THEN RAISE EXCEPTION 'event_not_allowed' USING ERRCODE = '42501'; END IF;

  SELECT s.id, s.title, s.start_date, s.end_date, s.property_id INTO _s
    FROM public.sits s WHERE s.id = _c.sit_id AND s.user_id = _c.owner_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'event_not_allowed' USING ERRCODE = '42501'; END IF;

  _other := CASE WHEN _me = _c.owner_id THEN _c.sitter_id ELSE _c.owner_id END;
  SELECT left(regexp_replace(btrim(coalesce(p.first_name, '')), '[[:space:]]+', ' ', 'g'), 40) INTO _first
    FROM public.profiles p WHERE p.id = _me;
  _name := nullif(_first, '');
  IF _s.start_date IS NOT NULL AND _s.end_date IS NOT NULL THEN
    _dates := format(' du %s %s %s au %s %s %s',
      extract(day FROM _s.start_date), _months[extract(month FROM _s.start_date)::int], extract(year FROM _s.start_date),
      extract(day FROM _s.end_date), _months[extract(month FROM _s.end_date)::int], extract(year FROM _s.end_date));
  END IF;

  IF p_event = 'application_declined' AND _me = _c.owner_id AND EXISTS (
       SELECT 1 FROM public.applications a WHERE a.sit_id = _s.id AND a.sitter_id = _c.sitter_id AND a.status = 'rejected') THEN
    _text := 'Votre candidature a été déclinée pour cette garde.';

  ELSIF p_event = 'other_chosen' AND _me = _c.owner_id AND EXISTS (
       SELECT 1 FROM public.applications a WHERE a.sit_id = _s.id AND a.sitter_id = _c.sitter_id AND a.status = 'rejected')
     AND EXISTS (SELECT 1 FROM public.applications a WHERE a.sit_id = _s.id AND a.sitter_id <> _c.sitter_id AND a.status = 'accepted') THEN
    _text := coalesce(_name, 'Le propriétaire') || ' a choisi une autre personne pour « '
          || coalesce(nullif(btrim(_s.title), ''), 'sa garde') || ' ». Merci pour votre candidature.';

  ELSIF p_event = 'sit_confirmed' AND _me = _c.owner_id AND EXISTS (
       SELECT 1 FROM public.applications a WHERE a.sit_id = _s.id AND a.sitter_id = _c.sitter_id AND a.status = 'accepted') THEN
    SELECT string_agg(btrim(p.name), ', ' ORDER BY p.name) INTO _pets
      FROM public.pets p WHERE p.property_id = _s.property_id AND btrim(coalesce(p.name, '')) <> '';
    _text := 'La garde est confirmée. Vous avez été choisi(e) pour '
          || CASE WHEN _pets IS NULL THEN 'cette garde' ELSE 'garder ' || _pets END || _dates || '.';

  ELSIF p_event = 'application_withdrawn' AND _me = _c.sitter_id AND EXISTS (
       SELECT 1 FROM public.applications a WHERE a.sit_id = _s.id AND a.sitter_id = _me AND a.status = 'cancelled') THEN
    _text := 'Le gardien a retiré sa candidature.';

  ELSIF p_event = 'sit_cancelled' THEN
    SELECT btrim(r.cancellation_reason) INTO _reason
      FROM public.reviews r
     WHERE r.sit_id = _s.id AND r.reviewer_id = _me AND r.reviewee_id = _other AND r.review_type = 'annulation';
    IF NOT FOUND THEN RAISE EXCEPTION 'event_not_allowed' USING ERRCODE = '42501'; END IF;
    _text := 'La garde' || _dates || ' a été annulée par ' || coalesce(_name, 'l''utilisateur')
          || '. Raison donnée : « ' || rtrim(coalesce(_reason, ''), '. ') || ' ».';

  ELSIF p_event = 'review_left' THEN
    SELECT coalesce(r.would_recommend, false) INTO _reco
      FROM public.reviews r
     WHERE r.sit_id = _s.id AND r.reviewer_id = _me AND r.reviewee_id = _other AND r.review_type IS DISTINCT FROM 'annulation'
     LIMIT 1;
    IF NOT FOUND THEN RAISE EXCEPTION 'event_not_allowed' USING ERRCODE = '42501'; END IF;
    _text := 'Un avis a été laissé.' || CASE WHEN _reco THEN ' Recommandation positive.' ELSE '' END;

  ELSE
    RAISE EXCEPTION 'event_not_allowed' USING ERRCODE = '42501';
  END IF;

  -- Un meme evenement ne se repete pas (double clic, nouvel appel).
  SELECT m.id INTO _id FROM public.messages m
   WHERE m.conversation_id = _c.id AND m.is_system AND m.sender_id = _me AND m.metadata->>'event' = p_event
     AND (p_event IN ('review_left', 'sit_cancelled') OR m.created_at > now() - interval '10 minutes')
   ORDER BY m.created_at DESC LIMIT 1;
  IF _id IS NOT NULL THEN RETURN _id; END IF;

  INSERT INTO public.messages (conversation_id, sender_id, content, is_system, metadata)
  VALUES (_c.id, _me, _text, true, jsonb_build_object('event', p_event))
  RETURNING id INTO _id;
  UPDATE public.conversations SET updated_at = now() WHERE id = _c.id;
  RETURN _id;
END;
$fn$;
REVOKE ALL ON FUNCTION public.post_sit_event(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.post_sit_event(uuid, text) TO authenticated;

-- Droits de l'appelant (SECURITY INVOKER) : current_user vaut « authenticated » pour une ecriture
-- directe depuis le site, et le proprietaire de la base dans une fonction Guardiens.
CREATE OR REPLACE FUNCTION public.messages_member_write_guard()
RETURNS trigger
LANGUAGE plpgsql SECURITY INVOKER SET search_path TO 'public'
AS $fn$
-- sys1_messages_systeme
BEGIN
  IF current_user NOT IN ('authenticated', 'anon') THEN RETURN NEW; END IF;
  IF TG_OP = 'INSERT' THEN
    -- Un onglet ouvert avant la mise en ligne garde son message, signe par son auteur.
    NEW.is_system := false;
    NEW.metadata := NULL;
    NEW.created_at := now();
    NEW.read_at := NULL;
    NEW.moderation_hidden_at := NULL;
    NEW.moderation_hidden_by := NULL;
    RETURN NEW;
  END IF;
  IF (to_jsonb(NEW) - 'read_at') IS DISTINCT FROM (to_jsonb(OLD) - 'read_at') THEN
    RAISE EXCEPTION 'message_immutable' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END;
$fn$;
-- Le nom commence par « aa » : ce controle passe avant les autres declencheurs.
DROP TRIGGER IF EXISTS aa_messages_member_write_guard ON public.messages;
CREATE TRIGGER aa_messages_member_write_guard BEFORE INSERT OR UPDATE ON public.messages
  FOR EACH ROW EXECUTE FUNCTION public.messages_member_write_guard();

-- RGPD3c : meme fonction que 0265, prenoms et message d'erreur en plus, puis rattrapage.
CREATE OR REPLACE FUNCTION public.anonymize_account_email_logs(
  _user_id uuid, _old_email text, _new_email text
) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $fn$
-- rgpd3b_adresses_restantes, rgpd3c_prenoms
DECLARE
  _old text := lower(btrim(_old_email));
  _new text := lower(btrim(_new_email));
  _re text;
BEGIN
  IF _old IS NULL OR _new IS NULL OR _old !~ '^[^@[:space:]]+@[^@[:space:]]+$' OR _old = _new THEN
    RETURN;
  END IF;
  -- L'adresse entiere, jamais un morceau d'une autre (ana@x.fr dans mariana@x.fr ou x.fr.com).
  _re := '(?<![a-z0-9._%+])' || regexp_replace(_old, '([^a-z0-9@_-])', '\\\1', 'g') || '(?![a-z0-9]|\.[a-z0-9])';

  UPDATE public.email_send_log
     SET recipient_email = _new,
         metadata = CASE WHEN metadata::text ~* _re THEN regexp_replace(metadata::text, _re, _new, 'gi')::jsonb ELSE metadata END,
         error_message = regexp_replace(error_message, _re, _new, 'gi')
   WHERE lower(recipient_email) = _old
      OR (lower(recipient_email) = _new AND (metadata::text ~* _re OR error_message ~* _re));

  UPDATE public.mass_email_sends SET recipient_email = _new WHERE lower(recipient_email) = _old;
  UPDATE public.mass_emails SET dedupe_key = regexp_replace(dedupe_key, _re, _new, 'gi') WHERE dedupe_key ~* _re;

  -- Un email encore en attente est annule avant d'etre anonymise.
  UPDATE public.email_deferred_queue
     SET status = 'cancelled', last_error = 'compte efface (RGPD3)'
   WHERE lower(recipient_email) = _old AND status = 'pending';
  UPDATE public.email_deferred_queue
     SET recipient_email = _new,
         idempotency_key = regexp_replace(idempotency_key, _re, _new, 'gi'),
         last_error = regexp_replace(last_error, _re, _new, 'gi')
   WHERE lower(recipient_email) = _old
      OR (lower(recipient_email) = _new AND (idempotency_key ~* _re OR last_error ~* _re));

  -- Ces emails ne partiront plus : leurs prenoms n'ont plus d'usage.
  UPDATE public.email_deferred_queue
     SET template_data = template_data - ARRAY['firstName','first_name','ownerFirstName','sitterFirstName','helperFirstName','senderFirstName']
   WHERE lower(recipient_email) = _new
     AND template_data ?| ARRAY['firstName','first_name','ownerFirstName','sitterFirstName','helperFirstName','senderFirstName'];

  -- Adresse unique par jeton : le jeton d'origine garde sa date d'usage, le doublon technique part.
  DELETE FROM public.email_unsubscribe_tokens t
   WHERE lower(t.email) = _new
     AND EXISTS (SELECT 1 FROM public.email_unsubscribe_tokens o WHERE lower(o.email) = _old);
  UPDATE public.email_unsubscribe_tokens SET email = _new WHERE lower(email) = _old;

  UPDATE public.error_logs SET user_email = _new WHERE lower(user_email) = _old;
  UPDATE public.email_cap_bypass_log SET recipient_email = _new WHERE lower(recipient_email) = _old;
  UPDATE public.email_idempotency_hits
     SET recipient_email = _new, idempotency_key = regexp_replace(idempotency_key, _re, _new, 'gi')
   WHERE lower(recipient_email) = _old
      OR (lower(recipient_email) = _new AND idempotency_key ~* _re);

  UPDATE public.admin_message_logs
     SET recipient_email = CASE WHEN lower(recipient_email) = _old THEN _new ELSE recipient_email END,
         recipient_name = 'Membre supprimé'
   WHERE lower(recipient_email) IN (_old, _new) OR recipient_id = _user_id;
  UPDATE public.admin_signals
     SET metadata = regexp_replace(metadata::text, _re, _new, 'gi')::jsonb
   WHERE metadata::text ~* _re;
  UPDATE public.admin_signals
     SET metadata = metadata - ARRAY['first_name','owner_first_name','last_name']
   WHERE metadata ?| ARRAY['first_name','owner_first_name','last_name']
     AND ((entity_type = 'profile' AND entity_id = _user_id)
          OR lower(metadata->>'email') = _new OR lower(metadata->>'owner_email') = _new);
END;
$fn$;

REVOKE ALL ON FUNCTION public.anonymize_account_email_logs(uuid, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.anonymize_account_email_logs(uuid, text, text) TO service_role;

-- Rattrapage : comptes effaces, et demandes sans compte. Une adresse redevenue active est laissee.
DO $backfill$
DECLARE r record;
BEGIN
  FOR r IN
    SELECT d.user_id, d.requester_email AS old_email,
           'deleted+' || coalesce(d.user_id, d.id) || '@guardiens.invalid' AS new_email
      FROM public.account_deletion_requests d
      LEFT JOIN public.profiles p ON p.id = d.user_id
     WHERE d.status = 'completed' AND d.requester_email ~ '@'
       AND (d.user_id IS NULL OR p.account_status = 'deleted')
       AND NOT EXISTS (SELECT 1 FROM public.profiles q
                        WHERE lower(q.email) = lower(btrim(d.requester_email)) AND q.account_status IS DISTINCT FROM 'deleted')
  LOOP
    PERFORM public.anonymize_account_email_logs(r.user_id, r.old_email, r.new_email);
  END LOOP;
END
$backfill$;
