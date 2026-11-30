-- Lot INV1 (30 novembre 2026) : un gardien invité à candidater répond
-- « Indisponible à ces dates » en un geste.
-- Repère : inv1_decliner_invitation.
--
-- Pourquoi : le 28/11/2026, Catherine, invitée par Marcel sur sa garde de
-- La Colle-sur-Loup, ne trouvait qu'un bouton « Postuler ». Une invitation
-- publique (kind = 'invite') n'ouvre aucune conversation et n'avait aucune
-- réponse négative : elle a écrit un message libre hors de la garde, et son
-- invitation est restée « envoyée » côté Marcel. Base du 30/11/2026 : 51
-- invitations publiques, aucune avec une date de lecture, une seule déclinée
-- (une proposition privée).
--
-- respond_sit_invitation(p_invitation_id, p_message) :
--  - réservé au gardien invité, invitation publique encore ouverte (sent ou
--    viewed), garde toujours publiée ;
--  - écrit le mot du gardien dans la conversation de la garde
--    (get_or_create_conversation, contexte sit_application) : le propriétaire
--    le reçoit comme tout message (notification, mail, push) ;
--  - passe l'invitation à declined, responded_at, viewed_at gardé ou posé.
-- Un mot vide reçoit le texte proposé à l'écran.
-- Les propositions privées (kind = 'private') gardent respond_sit_proposal.

CREATE OR REPLACE FUNCTION public.respond_sit_invitation(
  p_invitation_id uuid,
  p_message text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  -- inv1_decliner_invitation
  v_uid uuid := auth.uid();
  v_inv public.sit_invitations%ROWTYPE;
  v_sit_status public.sit_status;
  v_owner_name text;
  v_conv uuid;
  v_message text := nullif(left(btrim(coalesce(p_message, '')), 1000), '');
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'not_authenticated' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_inv FROM public.sit_invitations WHERE id = p_invitation_id FOR UPDATE;
  IF NOT FOUND OR v_inv.kind <> 'invite' OR v_inv.sitter_id <> v_uid THEN
    RAISE EXCEPTION 'invitation_not_found' USING ERRCODE = 'P0002';
  END IF;
  IF v_inv.status NOT IN ('sent', 'viewed') THEN
    RAISE EXCEPTION 'invitation_closed' USING ERRCODE = '22023';
  END IF;

  SELECT status INTO v_sit_status FROM public.sits WHERE id = v_inv.sit_id;
  IF v_sit_status IS DISTINCT FROM 'published'::public.sit_status THEN
    RAISE EXCEPTION 'invitation_closed' USING ERRCODE = '22023';
  END IF;

  IF v_message IS NULL THEN
    SELECT nullif(btrim(first_name), '') INTO v_owner_name FROM public.profiles WHERE id = v_inv.owner_id;
    v_message := 'Bonjour' || coalesce(' ' || v_owner_name, '')
      || ', merci pour votre invitation. Ces dates tombent mal pour moi, au plaisir pour une prochaine garde.';
  END IF;

  v_conv := public.get_or_create_conversation(
    v_inv.owner_id,
    'sit_application'::public.conversation_context,
    v_inv.sit_id,
    NULL
  );

  INSERT INTO public.messages (conversation_id, sender_id, content, metadata)
  VALUES (
    v_conv,
    v_uid,
    v_message,
    jsonb_build_object('kind', 'invitation_declined', 'invitation_id', v_inv.id)
  );

  PERFORM set_config('app.via_proposal_rpc', '1', true);
  UPDATE public.sit_invitations
     SET status = 'declined',
         responded_at = now(),
         viewed_at = coalesce(viewed_at, now())
   WHERE id = v_inv.id;

  RETURN jsonb_build_object('result', 'declined', 'conversation_id', v_conv, 'sit_id', v_inv.sit_id);
END;
$$;

REVOKE ALL ON FUNCTION public.respond_sit_invitation(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.respond_sit_invitation(uuid, text) TO authenticated;
