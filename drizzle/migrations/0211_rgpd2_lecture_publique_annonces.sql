-- Lot RGPD2 (8 décembre 2026), étape 1 : lecture publique des annonces ouvertes.
-- Repère : rgpd2_lecture_publique.
--
-- Pourquoi : RGPD1 réserve les dates exactes d'une annonce ouverte aux membres
-- connectés (« les dates exactes on les voit une fois connecté », décision de
-- Jérémie du 08/12). get_public_sit les masque sur la fiche, mais la règle
-- « Public sits are readable by anon » laisse un visiteur lire start_date et
-- end_date dans la table sits, comme les pages visiteur (liste /annonces,
-- vitrine de la home, gardes à l'étranger, annonces proches, compteurs).
-- Audit : claude/lots/rgpd2-audit-lectures-visiteur-08-decembre-2026.md.
--
-- Étape 1 (ce fichier, ajout seul, rien n'est retiré) : la vue
-- public_open_sits rend les annonces publiées avec une période à la place des
-- dates : period_start est le dernier jour de la tranche du début (10, 20 ou
-- fin du mois, même découpage « début, mi-, fin » que get_public_sit),
-- period_end ajoute la durée réelle ; la période affichée (« fin décembre
-- 2026 · environ 2 semaines ») est donc identique, sans date exacte. has_ended
-- est lu sur la vraie date de fin, au jour de Paris. Le site lit cette vue pour
-- tout visiteur.
-- Étape 2 (fichier suivant, après relecture de la copie Prerender de
-- /annonces) : anon perd start_date, end_date et les champs internes de sits.

CREATE OR REPLACE VIEW public.public_open_sits AS
SELECT
  s.id,
  s.user_id,
  s.property_id,
  s.title,
  s.slug,
  (s.status)::text AS status,
  s.city,
  s.country,
  s.departement_code,
  b.period_start,
  CASE WHEN b.period_start IS NOT NULL AND s.end_date IS NOT NULL AND s.end_date >= s.start_date
       THEN b.period_start + (s.end_date - s.start_date) END AS period_end,
  (s.end_date IS NOT NULL AND s.end_date < (now() AT TIME ZONE 'Europe/Paris')::date) AS has_ended,
  s.created_at,
  s.published_at,
  s.unpublished_at,
  s.environments,
  s.is_urgent,
  s.cover_photo_url,
  s.accepting_applications,
  s.max_applications,
  s.accepts_sitter_pets,
  s.accepts_sitter_children,
  s.daily_routine,
  (SELECT max(f.featured_at) FROM public.home_featured_sit f WHERE f.sit_id = s.id) AS featured_at,
  public.home_cover_score(s) AS cover_score,
  CASE WHEN p.id IS NULL THEN NULL ELSE jsonb_build_object(
    'type', p.type,
    'environment', p.environment,
    'photos', coalesce(to_jsonb(p.photos), '[]'::jsonb),
    'cover_photo_url', p.cover_photo_url
  ) END AS property
FROM public.sits s
LEFT JOIN public.properties p ON p.id = s.property_id
LEFT JOIN LATERAL (
  SELECT CASE
    WHEN s.start_date IS NULL THEN NULL::date
    WHEN extract(day FROM s.start_date) <= 10 THEN make_date(extract(year FROM s.start_date)::int, extract(month FROM s.start_date)::int, 10)
    WHEN extract(day FROM s.start_date) <= 20 THEN make_date(extract(year FROM s.start_date)::int, extract(month FROM s.start_date)::int, 20)
    ELSE (date_trunc('month', s.start_date) + interval '1 month - 1 day')::date
  END AS period_start
) b ON true
WHERE s.status = 'published'::sit_status
  AND s.moderation_hidden_at IS NULL;

COMMENT ON VIEW public.public_open_sits IS
  'rgpd2_lecture_publique : annonces publiées pour les visiteurs, période (fin de tranche du début et durée réelle) à la place des dates exactes';

REVOKE ALL ON public.public_open_sits FROM PUBLIC;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.public_open_sits FROM anon, authenticated;
GRANT SELECT ON public.public_open_sits TO anon, authenticated;
GRANT ALL ON public.public_open_sits TO service_role;
