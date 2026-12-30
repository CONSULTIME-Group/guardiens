-- Lot DEP7 : les gardes qui ont eu lieu, pour les pages département.
-- Rejouable. Marqueur : dep7_gardes_passees.
-- Seulement une garde finie, avec un gardien choisi, hors annonces de l'équipe.
-- Le visiteur lit le mois et l'année, jamais les dates : ni titre ni adresse de page, certains les portent.
CREATE OR REPLACE VIEW public.public_past_sits AS
 SELECT s.id, s.city, nullif(upper(trim(s.country)), '') AS country,
        s.departement_code, s.cover_photo_url,
        to_char(s.start_date, 'YYYY-MM') AS month
   FROM public.sits s
   JOIN public.profiles p ON p.id = s.user_id AND p.account_status = 'active'
  WHERE s.status::text IN ('completed', 'archived')
    AND s.moderation_hidden_at IS NULL
    AND s.end_date < (now() AT TIME ZONE 'Europe/Paris')::date
    AND EXISTS (SELECT 1 FROM public.applications a WHERE a.sit_id = s.id AND a.status::text = 'accepted')
    AND NOT EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = s.user_id AND r.role::text = 'admin');
COMMENT ON VIEW public.public_past_sits IS 'dep7_gardes_passees : gardes finies avec gardien, mois et année seulement';
REVOKE ALL ON public.public_past_sits FROM PUBLIC, anon, authenticated;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.public_past_sits FROM anon, authenticated;
GRANT SELECT ON public.public_past_sits TO anon, authenticated, service_role;
