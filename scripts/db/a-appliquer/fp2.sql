-- Lot FP2 : la page d'une personne. Rejouable. Marqueur : fp2_fiche.
-- PRÉPARÉE, à appliquer seulement sur accord de Jérémie.

-- 1. « Montrer mes photos sur ma page publique » : non par défaut, personne n'est concerné sans l'avoir choisi.
ALTER TABLE public.notification_preferences ADD COLUMN IF NOT EXISTS gallery_public boolean NOT NULL DEFAULT false;
COMMENT ON COLUMN public.notification_preferences.gallery_public IS 'fp2_fiche : le membre montre ses photos de gardien aux visiteurs sans compte. Faux par défaut.';

CREATE OR REPLACE FUNCTION public.public_sitter_gallery(p_user_id uuid)
RETURNS TABLE(id uuid, photo_url text, caption text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $$
  -- fp2_fiche : choix du membre, puis visibilité du profil.
  SELECT g.id, g.photo_url, g.caption
    FROM public.sitter_gallery g
    JOIN public.profiles p ON p.id = g.user_id
    JOIN public.notification_preferences np ON np.user_id = g.user_id
   WHERE g.user_id = p_user_id AND p.account_status = 'active' AND np.gallery_public
     AND public.profile_visible_to_viewer(g.user_id, np.profile_visibility)
   ORDER BY g.created_at DESC LIMIT 12
$$;

-- 2. Venu depuis 60 jours : oui ou non, jamais une date. Un membre qui masque sa dernière connexion est dit présent.
CREATE OR REPLACE FUNCTION public.member_around_lately(p_user_id uuid)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $$
  -- fp2_fiche
  SELECT CASE WHEN np.show_last_seen = false THEN true
              ELSE coalesce(p.last_seen_at, p.created_at) > now() - interval '60 days' END
    FROM public.profiles p LEFT JOIN public.notification_preferences np ON np.user_id = p.id
   WHERE p.id = p_user_id AND p.account_status = 'active'
     AND (p.id = auth.uid() OR public.profile_visible_to_viewer(p.id, np.profile_visibility))
$$;

DO $$
BEGIN
  REVOKE ALL ON FUNCTION public.public_sitter_gallery(uuid) FROM PUBLIC;
  GRANT EXECUTE ON FUNCTION public.public_sitter_gallery(uuid) TO anon, authenticated, service_role;
  REVOKE ALL ON FUNCTION public.member_around_lately(uuid) FROM PUBLIC;
  GRANT EXECUTE ON FUNCTION public.member_around_lately(uuid) TO anon, authenticated, service_role;
END $$;

-- 3. L'interrupteur, éteint.
INSERT INTO public.feature_flags (key, enabled, description)
VALUES ('fiche_v2', false, 'Lot FP2 : la page d''une personne (fiche publique d''un membre). Éteint : fiche actuelle.')
ON CONFLICT (key) DO NOTHING;
