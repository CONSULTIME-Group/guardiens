-- Lot GVIL6 : noms de communes bien écrits (référentiel geo.api.gouv.fr, lu le 30/12/2026) et guide en double de Saint-Étienne.
-- À lancer juste après la mise en ligne du code, sur accord de Jérémie. Rejouable.
-- L'ancienne version de chaque texte de guide est gardée dans content_versions (déclencheur out4_keep_version).
-- Retour arrière : échanger les colonnes ancien et officiel ci-dessous, et remettre st-etienne à published = true.
BEGIN;
CREATE TEMP TABLE gvil6 (slug text PRIMARY KEY, ancien text, variante text, officiel text) ON COMMIT DROP;
INSERT INTO gvil6 VALUES
  ('barjols', 'barjols', NULL, 'Barjols'),
  ('bidart', 'BIDART', NULL, 'Bidart'),
  ('canet-en-roussillon', 'Canet en roussillon', 'Canet en Roussillon', 'Canet-en-Roussillon'),
  ('le-val', 'Le val', NULL, 'Le Val'),
  ('licq-atherey', 'Licq Atherey', NULL, 'Licq-Athérey'),
  -- Commune devenue « Malemort » en 2016 : le guide garde le nom qui la situe, bien écrit.
  ('malemort-sur-correze', 'Malemort sur Corrèze', NULL, 'Malemort-sur-Corrèze'),
  ('mezos', 'Mezos', NULL, 'Mézos'),
  ('mirepoix', 'MIREPOIX', NULL, 'Mirepoix'),
  ('plechatel', 'PLECHATEL', NULL, 'Pléchâtel'),
  ('pusignan', 'pusignan', NULL, 'Pusignan'),
  ('quissac-en-quercy', 'Quissac en quercy', 'Quissac en Quercy', 'Quissac-en-Quercy'),
  ('saint-arroumex', 'Saint arroumex', 'Saint Arroumex', 'Saint-Arroumex'),
  ('saint-ludger', 'Saint Ludger', NULL, 'Saint-Ludger'),
  ('santeny', 'SANTENY', NULL, 'Santeny'),
  ('st-cyr-au-mont-d-or', 'ST CYR AU MONT D OR', 'Saint Cyr au Mont d''Or', 'Saint-Cyr-au-Mont-d''Or'),
  ('st-cyr-sur-mer', 'St cyr sur mer', NULL, 'Saint-Cyr-sur-Mer'),
  ('vialas', 'VIALAS', NULL, 'Vialas');

UPDATE public.city_guide_places p SET
  description = replace(p.description, n.ancien, n.officiel),
  address = replace(p.address, n.ancien, n.officiel),
  tips = replace(p.tips, n.ancien, n.officiel)
FROM gvil6 n JOIN public.city_guides g ON g.slug = n.slug
WHERE p.city_guide_id = g.id
  AND position(n.ancien IN concat_ws(' ', p.description, p.address, p.tips)) > 0;

UPDATE public.city_guides g SET
  city = n.officiel,
  intro = replace(replace(g.intro, n.ancien, n.officiel), coalesce(n.variante, n.ancien), n.officiel),
  ideal_for = replace(replace(g.ideal_for, n.ancien, n.officiel), coalesce(n.variante, n.ancien), n.officiel)
FROM gvil6 n WHERE g.slug = n.slug AND g.city = n.ancien;

-- Le code redirige /guides/st-etienne vers /guides/saint-etienne. Sans attente de relecture : la tâche quotidienne ne le reprend pas.
UPDATE public.city_guides SET published = false, publish_when_sourced = false WHERE slug = 'st-etienne' AND published;

DO $verif$
DECLARE v integer;
BEGIN
  SELECT count(*) INTO v FROM gvil6 n JOIN public.city_guides g USING (slug) WHERE g.city = n.officiel;
  IF v <> 17 THEN RAISE EXCEPTION 'gvil6 : % noms justes sur 17, rien n''est écrit', v; END IF;
  SELECT count(*) INTO v FROM gvil6 n JOIN public.city_guides g USING (slug) JOIN public.city_guide_places p ON p.city_guide_id = g.id
    WHERE position(n.ancien IN concat_ws(' ', p.description, p.address, p.tips)) > 0;
  IF v > 0 THEN RAISE EXCEPTION 'gvil6 : % lieux gardent l''ancien nom, rien n''est écrit', v; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.city_guides WHERE slug = 'saint-etienne' AND published) THEN RAISE EXCEPTION 'gvil6 : le guide saint-etienne doit être en ligne'; END IF;
END $verif$;
COMMIT;
