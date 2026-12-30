-- ERR4 (30/12/2026) : un robot qui se presente comme un navigateur ordinaire n'est pas une personne.
-- Constat : 6 des 13 dossiers « A regarder » du 30/12 viennent de navigateurs automatiques. Signature
-- relevee sur tous les dossiers : ecran de 800 x 600 sur ordinateur, ou ecran carre (1 600 x 1 600,
-- 2 000 x 2 000). Aucun membre connecte n'a jamais eu l'une d'elles ; un membre reste un membre.
-- Une page ouverte d'avance et jamais affichee (0 x 0, masquee) n'a gene personne : hors du site.
-- Repris de 0250 (err3), deux lignes ajoutees. Aucune donnee modifiee. Rejouable.
CREATE OR REPLACE FUNCTION public.error_audience_of(p_user uuid, p_url text, p_user_agent text, p_severity text, p_message text, p_context jsonb)
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $fn$
  -- err3_public err4_robots_deguises
  SELECT CASE
    WHEN p_severity = 'ignored_third_party' OR COALESCE(p_message, '') LIKE '%/\_\_l5e/%'
      OR COALESCE(p_context::text, '') LIKE '%duplicate_small_mission%' THEN 'outside'
    WHEN COALESCE(p_url, '') ~* '^https?://(localhost|127\.|0\.0\.0\.0|\[::1\])|^https?://[^/]*lovable(project)?\.(app|com|dev)' THEN 'test'
    WHEN COALESCE(p_user_agent, '') ~* '(bot|spider|crawl|headless|lighthouse|prerender|externalhit|externalagent|webindexer|PTST)'
      AND p_user_agent !~* 'cubot' THEN 'robot'
    WHEN p_user IS NOT NULL AND public.has_role(p_user, 'admin') THEN 'team'
    WHEN p_user IS NOT NULL THEN 'member'
    WHEN p_user_agent IS NULL THEN 'service'
    WHEN p_context->>'screen' ~ '^([0-9]{3,5})x\1$'
      OR (p_context->>'screen' = '800x600' AND p_user_agent !~* '(android|iphone|ipad|mobile)') THEN 'robot'
    WHEN p_context->>'viewport' = '0x0' AND p_context->>'visibility' = 'hidden' THEN 'outside'
    ELSE 'visitor' END
$fn$;
REVOKE ALL ON FUNCTION public.error_audience_of(uuid, text, text, text, text, jsonb) FROM PUBLIC, anon, authenticated;
