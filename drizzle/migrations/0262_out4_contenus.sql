-- Lot OUT4 (24/12/2026, audit claude/lots/audit-contenus-admin-24-decembre-2026.md, « ok go tout oui » de Jérémie sur les maquettes).
-- Rejouable. Repères : out4_versions, out4_contenus, out4_alerte_juste.
-- 1. content_versions : chaque texte remplacé ou supprimé garde sa version d'avant, qui se remet en un geste.
-- 2. admin_contents_board, admin_content_list : ce que chaque contenu amène, et une liste au même modèle pour tous.
-- 3. Contrôle des textes du lundi : « inscription gratuite » est une phrase juste, une question de FAQ n'est pas une obligation,
--    un chiffre suivi de sa section Sources est sourcé, un article redirigé n'est plus lu. « C'est juste » écarte une alerte pour de bon.
-- 4. Associations : un seul rappel de la demande d'accord.
-- 5. FAQ : deux rubriques en double rejoignent celle du site.

CREATE TABLE IF NOT EXISTS public.content_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_table text NOT NULL,
  row_id uuid NOT NULL,
  snapshot jsonb NOT NULL,
  reason text NOT NULL DEFAULT 'update',
  saved_by uuid,
  saved_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS content_versions_row_idx ON public.content_versions (source_table, row_id, saved_at DESC);
ALTER TABLE public.content_versions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.content_versions FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.content_versions TO service_role;

-- Les textes gardés, table par table.
CREATE OR REPLACE FUNCTION public.content_version_columns(p_table text)
RETURNS text[] LANGUAGE sql IMMUTABLE SET search_path TO 'public', 'pg_temp' AS $fn$
  SELECT CASE p_table
    WHEN 'articles' THEN ARRAY['title','excerpt','content','meta_title','meta_description','cover_image_url','hero_image_alt']
    WHEN 'seo_city_pages' THEN ARRAY['h1_title','intro_text','content','excerpt','meta_title','meta_description','cover_image_url','hero_image_alt']
    WHEN 'seo_department_pages' THEN ARRAY['h1_title','intro_text','highlights','meta_title','meta_description']
    WHEN 'city_guides' THEN ARRAY['intro','ideal_for','leash_rule']
    WHEN 'breed_profiles' THEN ARRAY['temperament','exercise_needs','grooming','stranger_behavior','sitter_tips','ideal_for','alimentation','health_notes','compatibility','difficulty_level','rich_content','image_url','image_credit','image_alt']
    WHEN 'faq_entries' THEN ARRAY['question','answer','category']
  END;
$fn$;
REVOKE ALL ON FUNCTION public.content_version_columns(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.content_version_columns(text) TO service_role;

CREATE OR REPLACE FUNCTION public.keep_content_version()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $fn$
-- out4_versions
DECLARE
  v_cols text[] := public.content_version_columns(TG_TABLE_NAME);
  v_old jsonb; v_new jsonb;
BEGIN
  SELECT jsonb_object_agg(k, v) INTO v_old FROM jsonb_each(to_jsonb(OLD)) e(k, v) WHERE k = ANY (v_cols);
  IF TG_OP = 'UPDATE' THEN
    SELECT jsonb_object_agg(k, v) INTO v_new FROM jsonb_each(to_jsonb(NEW)) e(k, v) WHERE k = ANY (v_cols);
    IF v_old IS NOT DISTINCT FROM v_new THEN RETURN NULL; END IF;
  END IF;
  -- Un texte encore vide n'a rien à garder (guide en cours d'écriture, photo posée après coup).
  IF NOT EXISTS (SELECT 1 FROM jsonb_each_text(v_old) e(k, v) WHERE length(coalesce(v, '')) > 40 AND k NOT LIKE '%image%') THEN RETURN NULL; END IF;
  INSERT INTO public.content_versions (source_table, row_id, snapshot, reason, saved_by)
  VALUES (TG_TABLE_NAME, OLD.id, CASE WHEN TG_OP = 'DELETE' THEN to_jsonb(OLD) ELSE v_old END, lower(TG_OP), auth.uid());
  -- Vingt versions par page, les plus anciennes s'effacent.
  DELETE FROM public.content_versions d USING (
    SELECT id FROM public.content_versions WHERE source_table = TG_TABLE_NAME AND row_id = OLD.id ORDER BY saved_at DESC, id OFFSET 20
  ) o WHERE d.id = o.id;
  RETURN NULL;
END $fn$;
REVOKE ALL ON FUNCTION public.keep_content_version() FROM PUBLIC, anon, authenticated;

DO $do$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['articles','seo_city_pages','seo_department_pages','city_guides','breed_profiles','faq_entries'] LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS out4_keep_version ON public.%I', t);
    EXECUTE format('CREATE TRIGGER out4_keep_version AFTER UPDATE OR DELETE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.keep_content_version()', t);
  END LOOP;
END $do$;

CREATE OR REPLACE FUNCTION public.admin_content_versions(p_table text, p_id uuid)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $fn$
BEGIN
  IF NOT coalesce(public.has_role(auth.uid(), 'admin'::public.app_role), false) THEN RAISE EXCEPTION 'ADMIN_ONLY' USING ERRCODE = '42501'; END IF;
  RETURN (SELECT coalesce(jsonb_agg(jsonb_build_object('id', v.id, 'saved_at', v.saved_at, 'by', p.first_name, 'snapshot', v.snapshot) ORDER BY v.saved_at DESC), '[]'::jsonb)
          FROM public.content_versions v LEFT JOIN public.profiles p ON p.id = v.saved_by
          WHERE v.source_table = p_table AND v.row_id = p_id AND v.reason = 'update');
END $fn$;
REVOKE ALL ON FUNCTION public.admin_content_versions(text, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_content_versions(text, uuid) TO authenticated, service_role;

-- Remettre une ancienne version : la version en ligne est gardée à son tour par le déclencheur.
CREATE OR REPLACE FUNCTION public.admin_restore_content_version(p_version uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $fn$
DECLARE v public.content_versions; v_cols text[]; v_set text; v_n int;
BEGIN
  IF NOT coalesce(public.has_role(auth.uid(), 'admin'::public.app_role), false) THEN RAISE EXCEPTION 'ADMIN_ONLY' USING ERRCODE = '42501'; END IF;
  SELECT * INTO v FROM public.content_versions WHERE id = p_version AND reason = 'update';
  IF v.id IS NULL THEN RAISE EXCEPTION 'VERSION_NOT_FOUND' USING ERRCODE = 'P0002'; END IF;
  v_cols := public.content_version_columns(v.source_table);
  IF v_cols IS NULL THEN RAISE EXCEPTION 'TABLE_NOT_ALLOWED' USING ERRCODE = '22023'; END IF;
  SELECT string_agg(format('%1$I = s.%1$I', c), ', ') INTO v_set FROM unnest(v_cols) c WHERE v.snapshot ? c;
  EXECUTE format('UPDATE public.%1$I t SET %2$s FROM jsonb_populate_record(NULL::public.%1$I, $1) s WHERE t.id = $2', v.source_table, v_set) USING v.snapshot, v.row_id;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n = 0 THEN RAISE EXCEPTION 'ROW_NOT_FOUND' USING ERRCODE = 'P0002'; END IF;
  INSERT INTO public.admin_action_logs (admin_id, action, target_type, target_id, metadata)
  VALUES (auth.uid(), 'content_restore', v.source_table, v.row_id, jsonb_build_object('version', v.id, 'saved_at', v.saved_at));
END $fn$;
REVOKE ALL ON FUNCTION public.admin_restore_content_version(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_restore_content_version(uuid) TO authenticated, service_role;

-- Toutes les pages de contenu, un seul modèle. Interne : lu par les deux fonctions d'admin ci-dessous.
CREATE OR REPLACE FUNCTION public.content_pages()
RETURNS TABLE (kind text, id uuid, path text, label text, detail text, state text, extra int)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $fn$
  -- out4_contenus
  SELECT 'articles', a.id, '/actualites/' || a.slug, a.title, a.category,
         CASE WHEN EXISTS (SELECT 1 FROM public.redirects r WHERE r.scope = 'article' AND r.slug_from = a.slug) THEN 'redirected'
              WHEN NOT coalesce(a.published, false) THEN 'hidden' WHEN coalesce(a.noindex, false) THEN 'noindex' ELSE 'online' END, NULL::int
  FROM public.articles a
  UNION ALL
  SELECT 'cities', c.id, '/house-sitting/' || c.slug, c.city, c.department,
         CASE WHEN EXISTS (SELECT 1 FROM public.redirects r WHERE r.scope = 'city' AND r.slug_from = c.slug) THEN 'redirected'
              WHEN NOT coalesce(c.published, false) THEN 'hidden' WHEN coalesce(c.noindex, false) THEN 'noindex' ELSE 'online' END, coalesce(c.sitter_count, 0)
  FROM public.seo_city_pages c
  UNION ALL
  SELECT 'departments', d.id, '/departement/' || d.slug, d.department, d.region,
         CASE WHEN NOT coalesce(d.published, false) THEN 'hidden' WHEN coalesce(d.noindex, false) THEN 'noindex' ELSE 'online' END, coalesce(d.sitter_count, 0)
  FROM public.seo_department_pages d
  UNION ALL
  SELECT 'guides', g.id, '/guides/' || g.slug, g.city, g.department,
         CASE WHEN coalesce(g.published, false) THEN 'online' ELSE 'hidden' END,
         (SELECT count(*)::int FROM public.city_guide_places p WHERE p.city_guide_id = g.id)
  FROM public.city_guides g
  UNION ALL
  SELECT 'breeds', b.id,
         '/races/' || b.species || '-' || trim(BOTH '-' FROM regexp_replace(translate(lower(b.breed), 'àâäáãéèêëîïíôöóùûüúçñÿ', 'aaaaaeeeeiiiooouuuucny'), '[^a-z0-9]+', '-', 'g')),
         b.breed, b.species::text, 'online', CASE WHEN b.image_url IS NULL THEN 0 ELSE 1 END
  FROM public.breed_profiles b
  UNION ALL
  SELECT 'associations', s.id, '/associations/' || s.slug, s.name, s.city, CASE WHEN s.status = 'published' THEN 'online' ELSE 'hidden' END, NULL
  FROM public.animal_associations s
  UNION ALL
  SELECT 'faq', f.id, '/faq', f.question, f.category, CASE WHEN coalesce(f.published, false) THEN 'online' ELSE 'hidden' END, NULL
  FROM public.faq_entries f;
$fn$;
REVOKE ALL ON FUNCTION public.content_pages() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.content_pages() TO service_role;

-- Premières pages vues par des visiteurs (hors membres), 28 jours glissants.
CREATE OR REPLACE FUNCTION public.content_landings()
RETURNS TABLE (path text, visits int, google int, ai int)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $fn$
  SELECT CASE WHEN length(v.landing_path) > 1 THEN rtrim(v.landing_path, '/') ELSE v.landing_path END, count(*)::int,
         (count(*) FILTER (WHERE v.channel = 'recherche_naturelle'))::int, (count(*) FILTER (WHERE v.channel = 'ia'))::int
  FROM public.site_visits v
  WHERE v.started_at > now() - interval '28 days' AND NOT v.member AND v.landing_path IS NOT NULL
  GROUP BY 1;
$fn$;
REVOKE ALL ON FUNCTION public.content_landings() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.content_landings() TO service_role;

CREATE OR REPLACE FUNCTION public.admin_content_list(p_kind text DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $fn$
BEGIN
  IF NOT coalesce(public.has_role(auth.uid(), 'admin'::public.app_role), false) THEN RAISE EXCEPTION 'ADMIN_ONLY' USING ERRCODE = '42501'; END IF;
  RETURN (SELECT coalesce(jsonb_agg(jsonb_build_object('kind', p.kind, 'id', p.id, 'path', p.path, 'label', p.label, 'detail', p.detail, 'state', p.state, 'extra', p.extra,
                   'visits', coalesce(l.visits, 0), 'google', coalesce(l.google, 0), 'ai', coalesce(l.ai, 0))
                 ORDER BY coalesce(l.visits, 0) DESC, coalesce(l.google, 0) DESC, p.label), '[]'::jsonb)
          FROM public.content_pages() p LEFT JOIN public.content_landings() l ON l.path = p.path AND p.kind <> 'faq'
          WHERE p_kind IS NULL OR p.kind = p_kind);
END $fn$;
REVOKE ALL ON FUNCTION public.admin_content_list(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_content_list(text) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.admin_contents_board()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $fn$
BEGIN
  IF NOT coalesce(public.has_role(auth.uid(), 'admin'::public.app_role), false) THEN RAISE EXCEPTION 'ADMIN_ONLY' USING ERRCODE = '42501'; END IF;
  RETURN jsonb_build_object(
    'kinds', (WITH l AS MATERIALIZED (SELECT * FROM public.content_landings()),
                   p AS MATERIALIZED (SELECT DISTINCT ON (kind, path) kind, path, state FROM public.content_pages() ORDER BY kind, path, state = 'online' DESC),
                   n AS (SELECT kind, count(*) FILTER (WHERE state IN ('online', 'noindex')) AS online FROM public.content_pages() GROUP BY kind)
              SELECT jsonb_agg(jsonb_build_object('kind', n.kind, 'online', n.online, 'visits', coalesce(x.visits, 0), 'google', coalesce(x.google, 0), 'ai', coalesce(x.ai, 0)))
              FROM n LEFT JOIN (SELECT p.kind, sum(l.visits) AS visits, sum(l.google) AS google, sum(l.ai) AS ai FROM p JOIN l USING (path) WHERE p.state IN ('online', 'noindex') GROUP BY p.kind) x USING (kind)),
    'guides', (SELECT coalesce(jsonb_agg(jsonb_build_object('id', g.id, 'city', g.city, 'country', g.country, 'sits', g.active_sits_count, 'since', g.first_requested_at,
                        'creating', EXISTS (SELECT 1 FROM public.city_guides c WHERE c.slug = g.slug AND NOT coalesce(c.published, false) AND coalesce(c.publish_when_sourced, false))) ORDER BY g.active_sits_count DESC), '[]'::jsonb)
               FROM public.guide_requests g WHERE g.status = 'pending'),
    'consents', (SELECT jsonb_build_object('waiting', count(*), 'first', min(consent_requested_at), 'last', max(consent_requested_at)) FROM public.animal_associations WHERE consent_status = 'requested' AND status <> 'archived'),
    'alerts', (SELECT coalesce(jsonb_agg(jsonb_build_object('id', a.id, 'table', a.source_table, 'row_id', a.article_id, 'slug', a.slug, 'rule', a.rule_code, 'excerpt', a.excerpt, 'since', a.detected_at) ORDER BY a.source_table, a.slug, a.id), '[]'::jsonb)
               FROM (SELECT * FROM public.content_quality_alerts WHERE resolved_at IS NULL ORDER BY detected_at DESC LIMIT 60) a),
    'checked_at', (SELECT max(started_at) FROM public.cron_run_log WHERE edge_name = 'check-content-quality' AND status <> 'failed'));
END $fn$;
REVOKE ALL ON FUNCTION public.admin_contents_board() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_contents_board() TO authenticated, service_role;

-- « C'est juste » : l'alerte se ferme et ne revient plus sur le même passage.
CREATE TABLE IF NOT EXISTS public.content_quality_accepted (
  source_table text NOT NULL, slug text NOT NULL, rule_code text NOT NULL, excerpt text NOT NULL,
  accepted_by uuid, accepted_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (source_table, slug, rule_code, excerpt)
);
ALTER TABLE public.content_quality_accepted ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.content_quality_accepted FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.content_quality_accepted TO service_role;

CREATE OR REPLACE FUNCTION public.content_alert_is_moot(p_table text, p_slug text, p_rule text, p_excerpt text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $fn$
  SELECT EXISTS (SELECT 1 FROM public.content_quality_accepted a WHERE a.source_table = p_table AND a.slug = p_slug AND a.rule_code = p_rule AND a.excerpt = p_excerpt)
      OR (p_table = 'articles' AND EXISTS (SELECT 1 FROM public.redirects r WHERE r.scope = 'article' AND r.slug_from = p_slug))
      OR (p_table = 'seo_city_pages' AND EXISTS (SELECT 1 FROM public.redirects r WHERE r.scope = 'city' AND r.slug_from = p_slug));
$fn$;
REVOKE ALL ON FUNCTION public.content_alert_is_moot(text, text, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.content_alert_is_moot(text, text, text, text) TO service_role;

CREATE OR REPLACE FUNCTION public.skip_moot_content_alert()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $fn$
BEGIN
  IF public.content_alert_is_moot(NEW.source_table, NEW.slug, NEW.rule_code, NEW.excerpt) THEN RETURN NULL; END IF;
  RETURN NEW;
END $fn$;
REVOKE ALL ON FUNCTION public.skip_moot_content_alert() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS out4_skip_moot ON public.content_quality_alerts;
CREATE TRIGGER out4_skip_moot BEFORE INSERT ON public.content_quality_alerts FOR EACH ROW EXECUTE FUNCTION public.skip_moot_content_alert();

CREATE OR REPLACE FUNCTION public.admin_accept_content_alert(p_id bigint)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $fn$
DECLARE a public.content_quality_alerts;
BEGIN
  IF NOT coalesce(public.has_role(auth.uid(), 'admin'::public.app_role), false) THEN RAISE EXCEPTION 'ADMIN_ONLY' USING ERRCODE = '42501'; END IF;
  SELECT * INTO a FROM public.content_quality_alerts WHERE id = p_id;
  IF a.id IS NULL THEN RAISE EXCEPTION 'ALERT_NOT_FOUND' USING ERRCODE = 'P0002'; END IF;
  INSERT INTO public.content_quality_accepted (source_table, slug, rule_code, excerpt, accepted_by)
  VALUES (a.source_table, coalesce(a.slug, ''), a.rule_code, coalesce(a.excerpt, ''), auth.uid()) ON CONFLICT DO NOTHING;
  UPDATE public.content_quality_alerts SET resolved_at = now() WHERE id = p_id AND resolved_at IS NULL;
  INSERT INTO public.admin_action_logs (admin_id, action, target_type, target_id, metadata)
  VALUES (auth.uid(), 'content_alert_accept', a.source_table, a.article_id, jsonb_build_object('slug', a.slug, 'rule', a.rule_code, 'excerpt', left(a.excerpt, 160)));
END $fn$;
REVOKE ALL ON FUNCTION public.admin_accept_content_alert(bigint) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_accept_content_alert(bigint) TO authenticated, service_role;

-- Règles du contrôle : quatre passages remplacés, le reste de la fonction reste tel quel.
DO $do$
DECLARE
  v_def text := pg_get_functiondef('public.detect_content_defects(text)'::regprocedure);
  v_free text := 'annonce gratuite|inscription gratuite|';
  v_meet text := $a$'(.{0,40}(?:rencontre[^.]{0,50}(?:est\s+)?obligatoire|$a$;
  v_stat text := $a$  AND p !~ '^\s*#{1,6}\s'$a$;
  v_link text := $a$AND a.published AND NOT coalesce(a.noindex,false))$a$;
BEGIN
  IF position('out4_alerte_juste' IN v_def) > 0 THEN RETURN; END IF;
  IF position(v_free IN v_def) = 0 OR position(v_meet IN v_def) = 0 OR position(v_stat IN v_def) = 0 OR position(v_link IN v_def) = 0 THEN
    RAISE EXCEPTION 'OUT4 : ancre introuvable dans detect_content_defects';
  END IF;
  v_def := replace(v_def, v_free, '');
  v_def := replace(v_def, v_meet, $b$'(.{0,40}(?:rencontre[^.?\n]{0,50}(?:est\s+)?obligatoire(?![^.!\n]{0,40}\?)|$b$);
  v_def := replace(v_def, v_stat, v_stat || $b$
  /* out4_alerte_juste */
  AND p !~ '^\s*<' AND p !~* 'profil|intervalle de confiance'
  AND NOT EXISTS (SELECT 1 FROM src s WHERE s.c ~* '(^|\n)[#* ]*sources?\M[^\n]*(\n+[^\n]+){0,2}\]\(http')$b$);
  v_def := replace(v_def, v_link, v_link || $b$
  AND NOT EXISTS (SELECT 1 FROM public.redirects r WHERE r.scope = 'article' AND '/actualites/' || r.slug_from = x.l)$b$);
  EXECUTE v_def;
END $do$;
UPDATE public.content_defect_test_cases SET doit_matcher = false, origine = 'OUT4 : phrase conforme, Guardiens est gratuit'
WHERE regle_attendue = 'promesse_hors_baseline' AND texte = 'Publiez une annonce gratuite en deux minutes.' AND doit_matcher;
INSERT INTO public.content_defect_test_cases (regle_attendue, doit_matcher, texte, origine)
SELECT * FROM (VALUES
  ('promesse_hors_baseline', false, 'L''inscription gratuite prend deux minutes.', 'OUT4 pages villes'),
  ('rencontre_obligatoire', false, E'### La rencontre est-elle obligatoire ?\nNon, elle est possible si vous le souhaitez.', 'OUT4 question de FAQ'),
  ('stat_non_sourcee', false, E'La race vit 13,4 ans, 15,7 % ont mal aux dents.\n\n## Sources\n\n- [VetCompass](https://exemple.org)', 'OUT4 section Sources')
) x(r, d, t, o) WHERE NOT EXISTS (SELECT 1 FROM public.content_defect_test_cases c WHERE c.texte = x.t);

UPDATE public.content_quality_alerts a SET resolved_at = now()
WHERE a.resolved_at IS NULL AND (public.content_alert_is_moot(a.source_table, a.slug, a.rule_code, a.excerpt)
  OR NOT EXISTS (SELECT 1 FROM public.v_content_defects v WHERE v.source_table = a.source_table AND v.label IS NOT DISTINCT FROM a.slug AND v.rule_code = a.rule_code AND v.excerpt IS NOT DISTINCT FROM a.excerpt));

ALTER TABLE public.animal_associations ADD COLUMN IF NOT EXISTS consent_reminded_at timestamptz;

-- 5. FAQ : deux rubriques écrites hors de la liste du site rejoignent la leur (« general », et « Petites missions » devenue « Entraide »).
UPDATE public.faq_entries SET category = 'Fonctionnement' WHERE category = 'general';
UPDATE public.faq_entries SET category = 'Entraide' WHERE category = 'Petites missions';
