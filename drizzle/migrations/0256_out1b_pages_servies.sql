-- Lot OUT1b (23/12/2026, recette en ligne d'OUT1) : la page Outils comptait 144 articles et 172 villes, dont 40 et 7 redirigés vers une autre page.
-- Elle compte les pages servies. Rejouable. Repère : out1b_pages_servies. Appliquer après 0255.
DO $do$
DECLARE
  v_def text := pg_get_functiondef('public.admin_tools_summary()'::regprocedure);
  v_art text := $a$FROM public.articles WHERE published)$a$;
  v_city text := $a$FROM public.seo_city_pages WHERE published)$a$;
BEGIN
  IF position('out1b_pages_servies' IN v_def) > 0 THEN RETURN; END IF;
  IF position(v_art IN v_def) = 0 OR position(v_city IN v_def) = 0 THEN RAISE EXCEPTION 'OUT1b : ancre introuvable dans admin_tools_summary'; END IF;
  v_def := replace(v_def, v_art, $b$FROM public.articles a WHERE a.published
                 /* out1b_pages_servies */
                 AND NOT EXISTS (SELECT 1 FROM public.redirects r WHERE r.scope = 'article' AND r.slug_from = a.slug))$b$);
  EXECUTE replace(v_def, v_city, $b$FROM public.seo_city_pages c WHERE c.published
                 AND NOT EXISTS (SELECT 1 FROM public.redirects r WHERE r.scope = 'city' AND r.slug_from = c.slug))$b$);
END $do$;
