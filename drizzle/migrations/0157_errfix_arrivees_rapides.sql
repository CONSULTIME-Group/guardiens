-- Lot ERRFIX du 21/12/2026 (dossier /admin/errors 6051ca37, empreinte 2ll47q : POST
-- rpc/admin_landing_outcomes en 500, 57014 « canceling statement due to statement timeout »
-- sur /admin/traffic?periode=30&tab=seo). Mesure en production le 21/12 : sur 30 jours, la
-- seule lecture des visites prenait 6,5 s pour un plafond de 8 s (rôle authenticated) :
-- trf2_page_view_source (fonction SQL à search_path fixé, jamais en ligne, environ 0,24 ms)
-- tournait sur les 22 938 pages vues avant le dédoublonnage par visite, et has_role sur
-- chaque ligne. Correctif : admins lus une fois, dédoublonnage d'abord avec les trois champs
-- lus par trf2_page_view_source, et pour les canaux recherche_naturelle et ia (les deux
-- lus par l'onglet SEO) une condition nécessaire avant l'appel. Relevé du 21/12 : 1,1 s,
-- mêmes visites par page que l'ancienne requête (183 pages et 779 visites pour Google, 76 et
-- 544 pour les assistants, aucun écart). Corps repris de 0172 (même texte en production,
-- ancres vérifiées le 21/12), mêmes droits. Rejouable. Repère : errfix_arrivees_rapides.

CREATE OR REPLACE FUNCTION public.admin_landing_outcomes(p_from date, p_to date, p_channel text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_from timestamptz := (p_from::timestamp AT TIME ZONE 'Europe/Paris');
  v_to timestamptz := ((p_to + 1)::timestamp AT TIME ZONE 'Europe/Paris');
  v_templates jsonb;
  v_pages jsonb;
BEGIN
  -- Repère : seob_arrivees. Repère : errfix_arrivees_rapides.
  IF coalesce(auth.role(), '') <> 'service_role'
     AND (auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin'::public.app_role)) THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;

  WITH admins AS MATERIALIZED (
    SELECT ur.user_id FROM public.user_roles ur WHERE ur.role = 'admin'::public.app_role
  ),
  first_views AS (
    -- Seuls les champs lus par trf2_page_view_source (search, referrer, ap) suivent le tri.
    SELECT DISTINCT ON (e.metadata ->> 'visit_id')
           e.source AS path,
           e.metadata ->> 'search' AS s,
           e.metadata ->> 'referrer' AS r,
           e.metadata ->> 'ap' AS ap
    FROM public.analytics_events e
    WHERE e.event_type = 'page_view'
      AND e.created_at >= v_from AND e.created_at < v_to
      AND e.metadata ? 'visit_id'
      AND coalesce(e.metadata ->> 'visit_id', '') <> ''
      AND (e.user_id IS NULL OR e.user_id NOT IN (SELECT a.user_id FROM admins a))
    ORDER BY e.metadata ->> 'visit_id', e.created_at
  ),
  visits AS (
    SELECT regexp_replace(regexp_replace(coalesce(path, ''), '[?#].*$', ''), '(.)/$', '\1') AS path
    FROM first_views
    -- Condition nécessaire, sans appel de fonction : une visite n'est rangée en
    -- recherche_naturelle ou en ia que si son référent nomme le moteur ou l'assistant,
    -- ou si son adresse porte un utm_source (derive_signup_channel).
    WHERE (p_channel NOT IN ('recherche_naturelle', 'ia')
           OR lower(coalesce(r, '')) ~ '(google|bing|qwant|duckduckgo|ecosia|chatgpt|openai|perplexity|gemini|claude|copilot)'
           OR coalesce(s, '') ~* 'utm_source=')
      AND public.derive_signup_channel(public.trf2_page_view_source(
            jsonb_strip_nulls(jsonb_build_object('search', s, 'referrer', r, 'ap', ap)))) = p_channel
  ),
  cohort AS (
    SELECT pr.id,
           regexp_replace(regexp_replace(coalesce(s.landing_path, ''), '[?#].*$', ''), '(.)/$', '\1') AS path,
           EXISTS (SELECT 1 FROM public.sits st WHERE st.user_id = pr.id AND st.published_at IS NOT NULL) AS published
    FROM public.profiles pr
    JOIN public.profile_signup_sources s ON s.user_id = pr.id
    WHERE pr.created_at >= v_from AND pr.created_at < v_to
      AND s.channel = p_channel
      AND (pr.account_status IS NULL OR pr.account_status::text <> 'deleted')
      AND NOT public.has_role(pr.id, 'admin'::public.app_role)
  ),
  v_t AS (SELECT public.seob_page_template(path) AS template, count(*) AS visits FROM visits GROUP BY 1),
  s_t AS (
    SELECT public.seob_page_template(path) AS template, count(*) AS signups,
           count(*) FILTER (WHERE published) AS published_members
    FROM cohort GROUP BY 1
  ),
  t AS (
    SELECT coalesce(v.template, s.template) AS template,
           coalesce(v.visits, 0) AS visits,
           coalesce(s.signups, 0) AS signups,
           coalesce(s.published_members, 0) AS published_members
    FROM v_t v FULL JOIN s_t s ON s.template = v.template
  ),
  v_p AS (SELECT path, count(*) AS visits FROM visits GROUP BY 1),
  s_p AS (
    SELECT path, count(*) AS signups, count(*) FILTER (WHERE published) AS published_members
    FROM cohort GROUP BY 1
  ),
  p AS (
    SELECT coalesce(v.path, s.path) AS path,
           coalesce(v.visits, 0) AS visits,
           coalesce(s.signups, 0) AS signups,
           coalesce(s.published_members, 0) AS published_members
    FROM v_p v FULL JOIN s_p s ON s.path = v.path
  )
  SELECT
    (SELECT coalesce(jsonb_agg(to_jsonb(t) ORDER BY t.signups DESC, t.visits DESC, t.template), '[]'::jsonb) FROM t),
    (SELECT coalesce(jsonb_agg(to_jsonb(x) ORDER BY x.signups DESC, x.visits DESC, x.path), '[]'::jsonb)
       FROM (SELECT * FROM p ORDER BY signups DESC, visits DESC, path LIMIT 10) x)
  INTO v_templates, v_pages;

  RETURN jsonb_build_object('templates', v_templates, 'pages', v_pages);
END;
$function$;

REVOKE ALL ON FUNCTION public.admin_landing_outcomes(date, date, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_landing_outcomes(date, date, text) TO authenticated, service_role;
