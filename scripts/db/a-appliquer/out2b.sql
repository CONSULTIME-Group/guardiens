-- Lot OUT2b (23/12/2026, accord de Jérémie) : le compte signalé pour arnaque le 03/09/2026 est suspendu jusqu'en 2036, son statut était resté « active ».
-- 0257 attendait une suspension sans date de fin et ne l'a pas touché. Un seul compte, rejouable. Repère : out2b_compte_suspendu.
-- Retour en arrière : « Réactiver » depuis la fiche du membre.
DO $do$
BEGIN
  PERFORM set_config('app.allow_internal_profile_update', 'on', true);
  UPDATE public.profiles p SET account_status = 'suspended', suspension_reason = coalesce(p.suspension_reason, 'Signalement du 03/09/2026 : arnaque au don de chatons')
   WHERE p.account_status = 'active' AND p.suspended_at IS NOT NULL AND (p.suspended_until IS NULL OR p.suspended_until > now())
     AND p.id = (SELECT r.target_id FROM public.reports r WHERE r.id = 'a4f3558b-2c31-4910-8256-0e76a5806e6b');
  PERFORM set_config('app.allow_internal_profile_update', 'off', true);
END $do$;
