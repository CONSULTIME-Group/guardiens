-- MC1 (22/12/2026, audit claude/lots/audit-messages-contact-admin-22-decembre-2026.md, maquettes
-- https://claude.ai/artifact/5MKbYT75fwbxaw5k7eRbAX) : mc1_messages_contact.
-- Constat du 22/12 : 7 demandes classees « Repondu » sans reponse recue, 10 demarchages sur 51 messages,
-- aucune indication sur la personne qui ecrit.
--  * contact_message_intake : statut pose par le serveur, demarchage deja connu range a part, sans alerte ;
--  * contact_message_settled : la demande venue d'Alma se ferme avec son message ;
--  * admin_contact_board : messages, preuve de reponse, situation du membre ;
--  * admin_member_facts : geste member_back_in_list (« Remettre dans la liste », suite de UTI1).
-- Donnees : 10 demarchages nommes passent en « spam », le statut « resolved » devient « replied ». Rejouable.

-- 1. Meme texte (adresses web et chiffres retires) ou meme domaine qu'un demarchage deja classe.
CREATE OR REPLACE FUNCTION public.contact_message_fingerprint(p_text text)
RETURNS text LANGUAGE sql IMMUTABLE SET search_path TO 'public' AS $fn$
  SELECT btrim(regexp_replace(regexp_replace(lower(COALESCE(p_text, '')), 'https?://\S+', '', 'g'), '[^[:alpha:]]+', ' ', 'g'))
$fn$;
REVOKE ALL ON FUNCTION public.contact_message_fingerprint(text) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.contact_message_intake()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
-- mc1_arrivee
DECLARE
  v_domain text := lower(split_part(COALESCE(NEW.email, ''), '@', 2));
  v_print text;
BEGIN
  -- Le formulaire est public : le suivi appartient a l'equipe.
  NEW.status := 'new'; NEW.admin_notes := NULL; NEW.resolved_at := NULL; NEW.assigned_to := NULL;
  BEGIN
    -- Un membre qui ecrit reste toujours dans « A repondre ».
    IF EXISTS (SELECT 1 FROM auth.users u WHERE lower(u.email) = lower(NEW.email)) THEN RETURN NEW; END IF;
    v_print := public.contact_message_fingerprint(NEW.message);
    IF EXISTS (
      SELECT 1 FROM public.contact_messages c
       WHERE c.status = 'spam'
         AND ((length(v_print) >= 40 AND public.contact_message_fingerprint(c.message) = v_print)
           -- Un domaine utilise par un membre (messageries courantes comprises) ne compte jamais.
           OR (v_domain <> '' AND lower(split_part(c.email, '@', 2)) = v_domain
               AND NOT EXISTS (SELECT 1 FROM auth.users u WHERE lower(split_part(u.email, '@', 2)) = v_domain)))
    ) THEN
      NEW.status := 'spam'; NEW.resolved_at := now();
    END IF;
  EXCEPTION WHEN OTHERS THEN
    NULL; -- le tri ne bloque jamais l'arrivee d'un message
  END;
  RETURN NEW;
END
$fn$;
REVOKE ALL ON FUNCTION public.contact_message_intake() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS trg_contact_message_intake ON public.contact_messages;
CREATE TRIGGER trg_contact_message_intake BEFORE INSERT ON public.contact_messages
  FOR EACH ROW EXECUTE FUNCTION public.contact_message_intake();

-- L'alerte a l'equipe ne part que pour un message a lire.
DROP TRIGGER IF EXISTS trg_admin_alert_contact_message ON public.contact_messages;
CREATE TRIGGER trg_admin_alert_contact_message AFTER INSERT ON public.contact_messages
  FOR EACH ROW WHEN (NEW.status = 'new') EXECUTE FUNCTION public.admin_alert_on_contact_message();

-- 2. Demande venue d'Alma : close avec son message.
CREATE OR REPLACE FUNCTION public.contact_message_settled()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
-- mc1_suivi_alma
BEGIN
  UPDATE public.admin_signals SET resolved_at = now(), action_taken = 'contact_' || NEW.status
   WHERE signal_type = 'alma_contact_request' AND resolved_at IS NULL
     AND metadata->>'contact_message_id' = NEW.id::text;
  RETURN NEW;
END
$fn$;
REVOKE ALL ON FUNCTION public.contact_message_settled() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS trg_contact_message_settled ON public.contact_messages;
CREATE TRIGGER trg_contact_message_settled AFTER UPDATE OF status ON public.contact_messages
  FOR EACH ROW WHEN (NEW.status IN ('replied', 'closed', 'spam')) EXECUTE FUNCTION public.contact_message_settled();

-- 3. Les 10 demarchages releves le 22/12 et le statut inconnu de la page.
UPDATE public.contact_messages SET status = 'spam'
 WHERE status IN ('new', 'en_cours', 'replied', 'closed')
   AND lower(split_part(email, '@', 2)) IN ('lemail.my.id', 'probox.my.id', 'prodmail.online', 'touristshore.com', 'touristyard.com', 'domainlions.net');
UPDATE public.contact_messages SET status = 'replied' WHERE status = 'resolved';
UPDATE public.contact_messages SET status = 'closed' WHERE status = 'replied' AND email LIKE 'deleted+%@guardiens.invalid';

-- 4. La page.
CREATE OR REPLACE FUNCTION public.admin_contact_board()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $fn$
-- mc1_tableau
DECLARE
  v_today date := (now() AT TIME ZONE 'Europe/Paris')::date;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'ADMIN_ONLY' USING ERRCODE = '42501';
  END IF;
  RETURN COALESCE((
    SELECT jsonb_agg(jsonb_build_object(
      'id', c.id, 'name', c.name, 'email', c.email, 'subject', c.subject, 'message', c.message,
      'status', c.status, 'source', c.source, 'admin_notes', c.admin_notes,
      'created_at', c.created_at, 'resolved_at', c.resolved_at,
      'reply_email_at', rm.at, 'reply_site_at', rs.at, 'reply_failed', COALESCE(rf.failed, false),
      'email_refused', EXISTS (SELECT 1 FROM public.suppressed_emails x WHERE lower(x.email) = lower(c.email)),
      'member', m.member) ORDER BY c.created_at DESC)
    FROM (SELECT * FROM public.contact_messages ORDER BY created_at DESC LIMIT 500) c
    LEFT JOIN LATERAL (
      SELECT p.id, jsonb_build_object('id', p.id, 'first_name', NULLIF(btrim(p.first_name), ''), 'role', p.role,
        'city', NULLIF(btrim(p.city), ''), 'avatar_url', p.avatar_url, 'last_seen_at', p.last_seen_at,
        'completion', COALESCE(p.profile_completion, 0), 'identity', p.identity_verification_status,
        'sit', (SELECT jsonb_build_object('id', s.id, 'status', s.status, 'city', s.city, 'start_date', s.start_date,
              'applications', (SELECT count(*) FROM public.applications a WHERE a.sit_id = s.id AND a.status::text IN ('pending', 'viewed')))
            FROM public.sits s WHERE s.user_id = p.id AND s.status::text IN ('published', 'confirmed', 'in_progress', 'draft')
           ORDER BY (s.status::text = 'draft'), s.start_date NULLS LAST LIMIT 1),
        'waiting', COALESCE((SELECT jsonb_agg(w.x) FROM (
            SELECT jsonb_build_object('sit_id', s.id, 'city', s.city, 'since', a.created_at, 'start_date', s.start_date,
                'owner_seen_at', o.last_seen_at,
                'candidates', (SELECT count(*) FROM public.applications b WHERE b.sit_id = s.id AND b.status::text IN ('pending', 'viewed'))) AS x
              FROM public.applications a JOIN public.sits s ON s.id = a.sit_id LEFT JOIN public.profiles o ON o.id = s.user_id
             WHERE a.sitter_id = p.id AND a.status::text IN ('pending', 'viewed') AND s.status::text = 'published'
               AND (s.start_date IS NULL OR s.start_date::date >= v_today)
             ORDER BY a.created_at LIMIT 3) w), '[]'::jsonb)) AS member
        FROM auth.users u JOIN public.profiles p ON p.id = u.id
       WHERE lower(u.email) = lower(c.email) AND COALESCE(p.account_status, 'active') <> 'deleted' LIMIT 1
    ) m ON true
    -- Preuve de reponse : un email parti d'ici et accepte, ou un message de l'equipe dans les 10 jours.
    LEFT JOIN LATERAL (
      SELECT min(l.created_at) AS at FROM public.email_send_log l
       WHERE l.recipient_email = lower(c.email) AND l.status = 'sent' AND l.bounced_at IS NULL AND l.created_at >= c.created_at
         AND (l.template_name = 'contact-reply'
           OR (l.template_name = 'admin-personal-message' AND l.created_at < c.created_at + interval '10 days'))
    ) rm ON true
    LEFT JOIN LATERAL (
      SELECT min(g.sent_at) AS at FROM public.admin_message_logs g
       WHERE g.recipient_id = m.id AND g.status = 'success' AND g.sent_at >= c.created_at
         AND (g.sent_at < c.created_at + interval '10 days' OR g.sent_at BETWEEN c.resolved_at - interval '5 minutes' AND c.resolved_at + interval '5 minutes')
    ) rs ON true
    LEFT JOIN LATERAL (
      SELECT true AS failed FROM public.email_send_log l
       WHERE l.recipient_email = lower(c.email) AND l.template_name = 'contact-reply' AND l.created_at >= c.created_at
         AND (l.status IN ('suppressed', 'abandoned', 'failed', 'bounced') OR l.bounced_at IS NOT NULL) LIMIT 1
    ) rf ON true
  ), '[]'::jsonb);
END
$fn$;
REVOKE ALL ON FUNCTION public.admin_contact_board() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_contact_board() TO authenticated, service_role;

-- 5. Utilisateurs, « Remettre dans la liste » : le geste compte comme le dernier.
DO $do$
DECLARE
  v_def text := pg_get_functiondef('public.admin_member_facts(uuid[])'::regprocedure);
BEGIN
  IF position('member_back_in_list' IN v_def) = 0 THEN
    IF position($a$IN ('resend_signup_confirmation', 'member_set_aside')$a$ IN v_def) = 0 THEN
      RAISE EXCEPTION 'MC1 : ancre absente dans admin_member_facts';
    END IF;
    EXECUTE replace(v_def, $a$IN ('resend_signup_confirmation', 'member_set_aside')$a$, $b$IN ('resend_signup_confirmation', 'member_set_aside', 'member_back_in_list')$b$);
  END IF;
END
$do$;
