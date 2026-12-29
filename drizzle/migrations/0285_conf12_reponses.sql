-- Lot CONF12 : politique de confidentialité 12, réponses de l'accueil et parrainage, et réglage de visibilité respecté.
-- Rejouable. Marqueur : conf12_reponses.

-- 1. La fiche ne montre les trois réponses qu'à qui a le droit de voir le profil (« Visibilité de mon profil »),
--    comme public_profiles et public_sitter_profiles. Oubli du lot ACC1, sans effet : aucune réponse enregistrée le 29/12/2026.
CREATE OR REPLACE FUNCTION public.public_member_wishes(p_user_id uuid)
RETURNS TABLE(wishes text[], travel_mode text, dream_place text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $$
  -- acc1_accueil, conf12_reponses
  SELECT w.wishes, w.travel_mode, w.dream_place FROM public.member_welcome w
    JOIN public.profiles p ON p.id = w.user_id
    LEFT JOIN public.notification_preferences np ON np.user_id = w.user_id
   WHERE w.user_id = p_user_id AND p.account_status = 'active'
     AND (w.user_id = auth.uid() OR public.profile_visible_to_viewer(w.user_id, np.profile_visibility))
$$;
DO $$
BEGIN
  REVOKE ALL ON FUNCTION public.public_member_wishes(uuid) FROM PUBLIC;
  GRANT EXECUTE ON FUNCTION public.public_member_wishes(uuid) TO anon, authenticated, service_role;
END $$;

-- 2. La version 12, même date que src/config/legalVersions.ts. Information complétée, aucune acceptation demandée.
INSERT INTO public.legal_document_versions (document, version, published_on, effective_on, requires_reaccept) VALUES
  ('privacy', '12', DATE '2026-12-31', DATE '2026-12-31', false)
ON CONFLICT (document, version) DO UPDATE
  SET published_on = EXCLUDED.published_on, effective_on = EXCLUDED.effective_on, requires_reaccept = EXCLUDED.requires_reaccept;
