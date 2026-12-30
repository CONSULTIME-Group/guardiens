-- Lot ASSO-5c : prévenir les volontaires qui l'ont demandé, un email par mois au plus, avec son propre arrêt.
-- Rejouable. Marqueur : asso5c_envoi. Rien ne part de cette migration ni d'une tâche planifiée.
-- La trace suit la déclaration : effacer ses réponses efface aussi l'historique.
CREATE TABLE IF NOT EXISTS public.association_calls (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  association_id uuid NOT NULL REFERENCES public.animal_associations(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.volunteer_availability(user_id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS association_calls_user_idx ON public.association_calls (user_id, created_at DESC);
ALTER TABLE public.association_calls ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.association_calls FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.association_calls TO service_role;

-- Qui prévenir pour une association : accord donné, compte actif, département et cause choisis, rien reçu depuis 30 jours.
CREATE OR REPLACE FUNCTION public.association_call_recipients(p_association uuid)
RETURNS TABLE (user_id uuid, first_name text, email text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $fn$
  -- asso5c_envoi
  WITH a AS (
    SELECT s.id, s.departement_code,
      CASE
        WHEN s.association_type IN ('familles_accueil', 'faune_sauvage', 'refuge', 'sanctuaire') THEN 'Les animaux'
        WHEN s.association_type IN ('nature', 'randonnee') THEN 'La nature'
        WHEN s.association_type = 'solidarite' THEN 'Les personnes isolées ou en difficulté'
        WHEN s.association_type IN ('chantier', 'partage') THEN 'Les chantiers et le réemploi'
      END AS cause,
      EXISTS (SELECT 1 FROM jsonb_array_elements(coalesce(s.needs_details, '[]'::jsonb)) n WHERE (n ->> 'nationwide') = 'true') AS nationwide,
      ARRAY(SELECT jsonb_array_elements_text(n -> 'areas') FROM jsonb_array_elements(coalesce(s.needs_details, '[]'::jsonb)) n WHERE jsonb_typeof(n -> 'areas') = 'array') AS areas
    FROM public.animal_associations s
    WHERE s.id = p_association AND s.status = 'published'
  )
  SELECT p.id, p.first_name, p.email
  FROM a
  JOIN public.volunteer_availability v ON v.available AND v.notify_email AND v.notify_consented_at IS NOT NULL
  JOIN public.profiles p ON p.id = v.user_id AND p.account_status = 'active' AND coalesce(p.email, '') <> ''
  WHERE (a.nationwide OR a.departement_code = ANY(v.departments) OR a.areas && v.departments)
    AND (cardinality(coalesce(v.causes, ARRAY['Les animaux'])) = 0 OR a.cause = ANY(coalesce(v.causes, ARRAY['Les animaux'])))
    AND NOT EXISTS (SELECT 1 FROM public.association_calls c WHERE c.user_id = v.user_id AND c.created_at > now() - interval '30 days')
  ORDER BY p.id
$fn$;

-- Réserve l'envoi d'une personne juste avant qu'il parte. Deux clics ne font pas deux emails.
CREATE OR REPLACE FUNCTION public.association_call_claim(p_association uuid, p_user uuid)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $fn$
DECLARE v_id uuid;
BEGIN
  -- asso5c_envoi
  PERFORM pg_advisory_xact_lock(hashtextextended('association_call:' || p_user::text, 0));
  INSERT INTO public.association_calls (association_id, user_id)
  SELECT p_association, r.user_id FROM public.association_call_recipients(p_association) r WHERE r.user_id = p_user
  RETURNING id INTO v_id;
  RETURN v_id;
END $fn$;

-- Arrêt depuis l'email, sans connexion : ne touche que ces messages.
CREATE OR REPLACE FUNCTION public.association_calls_stop_by_token(p_token text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $fn$
DECLARE v_user uuid;
BEGIN
  -- asso5c_envoi
  IF p_token IS NULL OR length(p_token) < 32 THEN RETURN jsonb_build_object('ok', false); END IF;
  SELECT p.id INTO v_user FROM public.email_unsubscribe_tokens t
    JOIN public.profiles p ON lower(p.email) = lower(t.email) WHERE t.token = p_token LIMIT 1;
  IF v_user IS NULL THEN RETURN jsonb_build_object('ok', false); END IF;
  UPDATE public.volunteer_availability SET notify_email = false WHERE user_id = v_user;
  RETURN jsonb_build_object('ok', true);
END $fn$;

REVOKE ALL ON FUNCTION public.association_call_recipients(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.association_call_claim(uuid, uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.association_calls_stop_by_token(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.association_call_recipients(uuid) TO service_role;
GRANT EXECUTE ON FUNCTION public.association_call_claim(uuid, uuid) TO service_role;
GRANT EXECUTE ON FUNCTION public.association_calls_stop_by_token(text) TO anon, authenticated, service_role;
