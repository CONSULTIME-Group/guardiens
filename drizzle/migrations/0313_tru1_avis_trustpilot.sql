-- Lot TRU1 (01/01/2027) : demande d'avis Trustpilot après une activité qui a
-- eu lieu (demande de Jérémie, 0 h 27 : gardes, coups de main et sorties ;
-- « ok » à 0 h 28 sur les deux garde-fous). Repère : tru1_avis_trustpilot.
--
-- Une activité compte quand quelque chose montre qu'elle a eu lieu :
--   garde         : terminée, candidature acceptée, et un « oui, elle a eu
--                   lieu » (sit_end_checks) ou un avis de garde déposé ;
--   coup de main  : terminé, réponse acceptée, et rencontre confirmée ou
--                   retour déposé. Une clôture automatique ne suffit pas ;
--   sortie        : date passée, non annulée, au moins un inscrit présent sur
--                   la liste. Le site ne demande pas si une sortie a eu lieu.
-- La note et le sens d'un retour ne sont jamais lus : Trustpilot interdit de
-- choisir les personnes satisfaites.
-- Une invitation par personne tous les six mois, emails du 01/01/2027 compris.
--
-- SQL idempotent, rejouable. Interrupteur éteint : rien ne part avant qu'on
-- l'allume.

CREATE OR REPLACE FUNCTION public.trustpilot_invitation_candidates(p_now timestamptz DEFAULT now())
RETURNS TABLE(user_id uuid, email text, first_name text, kind text, activity_id uuid)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $fn$
  -- tru1_avis_trustpilot
  WITH jour AS (SELECT (p_now AT TIME ZONE 'Europe/Paris')::date AS d),
  gardes AS (
    SELECT s.id, s.user_id AS owner_id, a.sitter_id, s.end_date::date AS fin
      FROM public.sits s
      JOIN public.applications a ON a.sit_id = s.id AND a.status::text = 'accepted'
      CROSS JOIN jour
     WHERE s.status::text = 'completed'
       AND s.end_date < jour.d AND s.end_date >= jour.d - 30
       AND NOT EXISTS (SELECT 1 FROM public.sit_end_checks c WHERE c.sit_id = s.id AND c.answer::text <> 'happened')
       AND (EXISTS (SELECT 1 FROM public.sit_end_checks c WHERE c.sit_id = s.id AND c.answer::text = 'happened')
         OR EXISTS (SELECT 1 FROM public.reviews r WHERE r.sit_id = s.id AND r.review_type::text = 'garde'))
  ),
  coups AS (
    SELECT m.id, m.user_id AS owner_id, r.responder_id, (m.closed_at AT TIME ZONE 'Europe/Paris')::date AS fin
      FROM public.small_missions m
      JOIN public.small_mission_responses r ON r.mission_id = m.id AND r.status::text = 'accepted'
      CROSS JOIN jour
     WHERE m.status::text = 'completed'
       AND (m.closed_at AT TIME ZONE 'Europe/Paris')::date BETWEEN jour.d - 30 AND jour.d - 1
       AND m.close_reason IS DISTINCT FROM 'meetup_not_happened'
       AND (m.close_reason = 'meetup_confirmed'
         OR EXISTS (SELECT 1 FROM public.mission_feedbacks f WHERE f.mission_id = m.id))
  ),
  sorties AS (
    SELECT o.id, o.organizer_id, (o.starts_at AT TIME ZONE 'Europe/Paris')::date AS fin
      FROM public.outings o CROSS JOIN jour
     WHERE o.status = 'open' AND o.cancelled_at IS NULL AND o.hidden_at IS NULL
       AND (o.starts_at AT TIME ZONE 'Europe/Paris')::date BETWEEN jour.d - 30 AND jour.d - 1
       AND EXISTS (SELECT 1 FROM public.outing_attendees x
                    WHERE x.outing_id = o.id AND x.status = 'going' AND x.user_id <> o.organizer_id)
  ),
  participants AS (
    SELECT g.owner_id AS uid, 'garde' AS kind, g.id, g.fin FROM gardes g
    UNION SELECT g.sitter_id, 'garde', g.id, g.fin FROM gardes g
    UNION SELECT c.owner_id, 'coup-de-main', c.id, c.fin FROM coups c
    UNION SELECT c.responder_id, 'coup-de-main', c.id, c.fin FROM coups c
    UNION SELECT s.organizer_id, 'sortie', s.id, s.fin FROM sorties s
    UNION SELECT x.user_id, 'sortie', s.id, s.fin
            FROM sorties s JOIN public.outing_attendees x ON x.outing_id = s.id AND x.status = 'going'
  )
  SELECT DISTINCT ON (p.id) p.id, lower(btrim(p.email)), p.first_name, a.kind, a.id
    FROM participants a
    JOIN public.profiles p ON p.id = a.uid
   WHERE btrim(COALESCE(p.email, '')) <> ''
     AND COALESCE(p.account_status::text, 'active') = 'active'
     AND p.suspended_at IS NULL
     AND NOT EXISTS (SELECT 1 FROM public.user_roles u WHERE u.user_id = p.id AND u.role::text = 'admin')
     AND NOT EXISTS (SELECT 1 FROM public.email_preferences e WHERE e.user_id = p.id AND e.product_emails IS FALSE)
     AND NOT EXISTS (SELECT 1 FROM public.suppressed_emails z WHERE lower(z.email) = lower(btrim(p.email)))
     AND NOT EXISTS (
       SELECT 1 FROM public.email_send_log l
        WHERE l.template_name IN ('invitation-trustpilot', 'voeux-2027-avis', 'voeux-2027-actifs')
          AND lower(l.recipient_email) = lower(btrim(p.email))
          AND l.status IN ('sent', 'pending', 'deferred')
          AND l.created_at > p_now - interval '6 months')
   ORDER BY p.id, a.fin DESC, a.id
$fn$;

COMMENT ON FUNCTION public.trustpilot_invitation_candidates(timestamptz) IS
  'tru1_avis_trustpilot : participants d''une activité qui a eu lieu, à inviter sur Trustpilot';
REVOKE ALL ON FUNCTION public.trustpilot_invitation_candidates(timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.trustpilot_invitation_candidates(timestamptz) TO service_role;

INSERT INTO public.feature_flags(key, enabled, description)
VALUES ('avis_trustpilot', false, 'Demande d''avis Trustpilot après une garde, un coup de main ou une sortie (lot TRU1)')
ON CONFLICT (key) DO NOTHING;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'send-invitation-trustpilot') THEN
    PERFORM cron.unschedule('send-invitation-trustpilot');
  END IF;
  PERFORM cron.schedule('send-invitation-trustpilot', '23 9 * * *', $cmd$
SELECT net.http_post(
  url := 'https://erhccyqevdyevpyctsjj.supabase.co/functions/v1/send-invitation-trustpilot',
  headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'supabase_service_role_key' LIMIT 1)),
  body := '{}'::jsonb,
  timeout_milliseconds := 120000
);
$cmd$);
END $$;
