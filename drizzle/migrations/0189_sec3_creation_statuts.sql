-- Lot SEC3 : une ligne créée par un membre part toujours de son état de départ.
-- Les fonctions du serveur gardent leurs droits. Marqueur : sec3_creation_statuts.
SET LOCAL lock_timeout = '3s';

ALTER POLICY "Sitters can create applications" ON public.applications
  WITH CHECK (
    auth.uid() = sitter_id
    AND status = 'pending'::public.application_status
    AND created_at = now()
    AND viewed_at IS NULL AND declined_at IS NULL
    AND decline_reason IS NULL AND decline_variant IS NULL
    AND guide_read_at IS NULL
  );

ALTER POLICY "Users can insert responses" ON public.small_mission_responses
  WITH CHECK (
    auth.uid() = responder_id
    AND status = 'pending'::public.small_mission_response_status
    AND created_at = now()
    AND accepted_at IS NULL AND reactivated_at IS NULL
    AND choose_prompt_sent_at IS NULL AND decline_reason IS NULL
    AND helpful_count = 0
  );

ALTER POLICY "Users can create reviews for their sits" ON public.reviews
  WITH CHECK (
    auth.uid() = reviewer_id
    AND review_type IS DISTINCT FROM 'annulation'
    AND public.sit_review_parties_ok(sit_id, reviewee_id)
    AND published IS FALSE
    AND moderation_status = 'en_attente'
    AND moderation_hidden_at IS NULL AND moderation_hidden_by IS NULL
    AND response_status IS NOT DISTINCT FROM 'aucune'
    AND response_submitted_at IS NULL
    AND created_at = now()
  );

ALTER POLICY "Users can insert own experiences" ON public.external_experiences
  WITH CHECK (
    auth.uid() = user_id
    AND verification_status = 'pending'::public.verification_status
    AND admin_note IS NULL
  );

ALTER POLICY "Authenticated can insert skills" ON public.skills_library
  WITH CHECK (auth.uid() = first_submitted_by AND status = 'pending' AND merged_into IS NULL);

-- Colonnes de service : même modèle que messages_member_write_guard (sys1).
-- SECURITY INVOKER voulu : current_user vaut postgres dans les fonctions du serveur.
CREATE OR REPLACE FUNCTION public.mission_responses_member_guard()
RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $function$
-- sec3_creation_statuts
BEGIN
  IF current_user NOT IN ('authenticated', 'anon') THEN RETURN NEW; END IF;
  IF TG_OP = 'INSERT' THEN
    NEW.conversation_id := NULL; -- le fil est ouvert par open_mission_offer_conversation
    RETURN NEW;
  END IF;
  NEW.conversation_id := OLD.conversation_id;
  NEW.created_at := OLD.created_at;
  NEW.accepted_at := OLD.accepted_at;
  NEW.reactivated_at := OLD.reactivated_at;
  NEW.choose_prompt_sent_at := OLD.choose_prompt_sent_at;
  NEW.helpful_count := OLD.helpful_count;
  RETURN NEW;
END;
$function$;
DROP TRIGGER IF EXISTS aa_mission_responses_member_guard ON public.small_mission_responses;
CREATE TRIGGER aa_mission_responses_member_guard
  BEFORE INSERT OR UPDATE ON public.small_mission_responses
  FOR EACH ROW EXECUTE FUNCTION public.mission_responses_member_guard();

CREATE OR REPLACE FUNCTION public.reviews_member_date_guard()
RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $function$
-- sec3_creation_statuts
BEGIN
  IF current_user IN ('authenticated', 'anon') THEN
    NEW.created_at := OLD.created_at;
  END IF;
  RETURN NEW;
END;
$function$;
DROP TRIGGER IF EXISTS aa_reviews_member_date_guard ON public.reviews;
CREATE TRIGGER aa_reviews_member_date_guard
  BEFORE UPDATE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.reviews_member_date_guard();
