-- Lot REJ1 (16/12/2026, suite de l'acceptation de Karine à Fréjus, audit
-- claude/lots/audit-messagerie-16-decembre-2026.md, « ok go » de Jérémie à 22 h 08).
-- Repère : rej1_choix_autre_personne.
--
-- Constat : quand un propriétaire choisit un gardien, accept_application
-- passe les autres candidatures ouvertes en rejected ; notify_application_rejected
-- leur écrivait « {prénom} a décliné votre candidature pour « … » », alors que
-- le propriétaire a seulement choisi une autre personne (Eliane et Roselyne le
-- 16/12). L'email application-declined dit déjà « Le propriétaire a fait un
-- autre choix ».
--
-- notify_application_rejected : corps repris de la production du 16/12/2026
-- (pg_get_functiondef), une seule branche ajoutée : refus posé pendant
-- accept_application (drapeau app.via_accept_rpc), titre « {prénom} a fait un
-- autre choix » et texte « {prénom} a choisi une autre personne pour « … ».
-- Merci pour votre candidature. » ; le refus décidé par le propriétaire garde
-- son texte. Même signature, SECURITY DEFINER et search_path inchangés.
-- Rejouable.

CREATE OR REPLACE FUNCTION public.notify_application_rejected()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
-- rej1_choix_autre_personne
DECLARE
  v_owner_name text;
  v_owner_avatar text;
  v_sit_title text;
BEGIN
  IF NEW.status = 'rejected' AND OLD.status != 'rejected' THEN
    SELECT s.title INTO v_sit_title FROM public.sits s WHERE s.id = NEW.sit_id;

    SELECT p.first_name, p.avatar_url INTO v_owner_name, v_owner_avatar
    FROM public.profiles p
    JOIN public.sits s ON s.user_id = p.id
    WHERE s.id = NEW.sit_id;

    IF coalesce(current_setting('app.via_accept_rpc', true), '') = '1' THEN
      INSERT INTO public.notifications (user_id, type, title, body, link, actor_name, actor_avatar_url)
      VALUES (
        NEW.sitter_id,
        'application_rejected',
        coalesce(v_owner_name, 'Le propriétaire') || ' a fait un autre choix',
        coalesce(v_owner_name, 'Le propriétaire') || ' a choisi une autre personne pour « ' || coalesce(v_sit_title, 'sa garde') || ' ». Merci pour votre candidature.',
        '/sits/' || NEW.sit_id,
        v_owner_name,
        v_owner_avatar
      );
    ELSE
      INSERT INTO public.notifications (user_id, type, title, body, link, actor_name, actor_avatar_url)
      VALUES (
        NEW.sitter_id,
        'application_rejected',
        'Candidature déclinée',
        coalesce(v_owner_name, 'Le propriétaire') || ' a décliné votre candidature pour « ' || coalesce(v_sit_title, 'une garde') || ' ».',
        '/sits/' || NEW.sit_id,
        v_owner_name,
        v_owner_avatar
      );
    END IF;
  END IF;
  RETURN NEW;
END;
$function$;
