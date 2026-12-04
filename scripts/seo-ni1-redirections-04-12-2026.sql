-- Lot SEO-NI1 (04/12/2026), audit claude/audit-non-indexees-04-decembre-2026.md.
-- Données seules (table public.redirects) : exécution SQL directe, sans copie au registre des migrations.
-- 1. Codes de département sans redirection (03, 51 et 82 en ont une, 78 et 64 répondaient 404).
-- 2. Villes réelles en 404, regroupées vers leur page département indexable (même modèle que Bron).
--    Exclues : départements en noindex (ardeche, ain, vosges, yonne, tarn-et-garonne) et villes étrangères.
INSERT INTO public.redirects (scope, slug_from, slug_to, redirect_type, notes) VALUES
  ('department', '78', 'yvelines', 301, 'SEO-NI1 04/12/2026 : code départemental vers le slug'),
  ('department', '64', 'pyrenees-atlantiques', 301, 'SEO-NI1 04/12/2026 : code départemental vers le slug'),
  ('city', 'vienne', '/departement/isere', 301, 'SEO-NI1 04/12/2026 : ville en 404 regroupée vers son département'),
  ('city', 'voiron', '/departement/isere', 301, 'SEO-NI1 04/12/2026 : ville en 404 regroupée vers son département'),
  ('city', 'echirolles', '/departement/isere', 301, 'SEO-NI1 04/12/2026 : ville en 404 regroupée vers son département'),
  ('city', 'saint-martin-d-heres', '/departement/isere', 301, 'SEO-NI1 04/12/2026 : ville en 404 regroupée vers son département'),
  ('city', 'bourgoin-jallieu', '/departement/isere', 301, 'SEO-NI1 04/12/2026 : ville en 404 regroupée vers son département'),
  ('city', 'rillieux-la-pape', '/departement/rhone', 301, 'SEO-NI1 04/12/2026 : ville en 404 regroupée vers son département'),
  ('city', 'saint-chamond', '/departement/loire', 301, 'SEO-NI1 04/12/2026 : ville en 404 regroupée vers son département'),
  ('city', 'noyal-pontivy', '/departement/morbihan', 301, 'SEO-NI1 04/12/2026 : ville en 404 regroupée vers son département'),
  ('city', 'carhaix-plouguer', '/departement/finistere', 301, 'SEO-NI1 04/12/2026 : ville en 404 regroupée vers son département'),
  ('city', 'sonchamp', '/departement/yvelines', 301, 'SEO-NI1 04/12/2026 : ville en 404 regroupée vers son département'),
  ('city', 'isturits', '/departement/pyrenees-atlantiques', 301, 'SEO-NI1 04/12/2026 : ville en 404 regroupée vers son département')
ON CONFLICT DO NOTHING;
