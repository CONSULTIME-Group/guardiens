-- ERR3 (22/12/2026, audit claude/lots/audit-erreurs-admin-22-decembre-2026.md, maquettes
-- https://claude.ai/artifact/QfBA56ry2tZ2PpUB8Ea9bG) : err3_erreurs.
-- Constat du 22/12 : 11 dossiers ouverts au meme niveau, 2 chez des membres, 6 chez des robots,
-- 2 essais locaux enregistres en production, 1 sur le compte de l'equipe.
--  * error_audience : qui a rencontre l'erreur ;
--  * log_client_error : essais locaux ignores, une personne l'emporte toujours sur un robot ;
--  * close_quiet_errors : robots et essais clos apres 14 jours sans retour (tous les jours) ;
--  * admin_error_board : la page ;
--  * pastille, vue d'ensemble et sante du site : personnes et service seulement. Rejouable.

ALTER TABLE public.error_logs ADD COLUMN IF NOT EXISTS people uuid[] NOT NULL DEFAULT '{}'::uuid[];
ALTER TABLE public.error_logs ADD COLUMN IF NOT EXISTS last_person_at timestamptz;

-- 1. Qui a rencontre l'erreur.
CREATE OR REPLACE FUNCTION public.error_audience_of(p_user uuid, p_url text, p_user_agent text, p_severity text, p_message text, p_context jsonb)
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $fn$
  -- err3_public
  SELECT CASE
    WHEN p_severity = 'ignored_third_party' OR COALESCE(p_message, '') LIKE '%/\_\_l5e/%'
      OR COALESCE(p_context::text, '') LIKE '%duplicate_small_mission%' THEN 'outside'
    WHEN COALESCE(p_url, '') ~* '^https?://(localhost|127\.|0\.0\.0\.0|\[::1\])|^https?://[^/]*lovable(project)?\.(app|com|dev)' THEN 'test'
    WHEN COALESCE(p_user_agent, '') ~* '(bot|spider|crawl|headless|lighthouse|prerender|externalhit|externalagent|webindexer|PTST)'
      AND p_user_agent !~* 'cubot' THEN 'robot'
    WHEN p_user IS NOT NULL AND public.has_role(p_user, 'admin') THEN 'team'
    WHEN p_user IS NOT NULL THEN 'member'
    WHEN p_user_agent IS NULL THEN 'service'
    ELSE 'visitor' END
$fn$;
REVOKE ALL ON FUNCTION public.error_audience_of(uuid, text, text, text, text, jsonb) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.error_audience(e public.error_logs)
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $fn$
  SELECT public.error_audience_of(e.user_id, e.url, e.user_agent, e.severity, e.message, e.context)
$fn$;
REVOKE ALL ON FUNCTION public.error_audience(public.error_logs) FROM PUBLIC, anon, authenticated;

UPDATE public.error_logs e SET people = ARRAY[e.user_id], last_person_at = e.last_seen_at
 WHERE e.last_person_at IS NULL AND e.user_id IS NOT NULL AND public.error_audience(e) = 'member';

-- 2. L'enregistrement.
CREATE OR REPLACE FUNCTION public.log_client_error(_fingerprint text, _message text, _stack text DEFAULT NULL::text, _source text DEFAULT NULL::text, _line_no integer DEFAULT NULL::integer, _col_no integer DEFAULT NULL::integer, _url text DEFAULT NULL::text, _user_agent text DEFAULT NULL::text, _severity text DEFAULT 'error'::text, _context jsonb DEFAULT NULL::jsonb, _user_email text DEFAULT NULL::text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
-- err3_une_personne_l_emporte
DECLARE
  _row public.error_logs;
  _id uuid;
  _uid uuid := auth.uid();
  _who text := public.error_audience_of(auth.uid(), _url, _user_agent, _severity, _message, _context);
  _ranks text[] := ARRAY['outside', 'robot', 'team', 'service', 'visitor', 'member'];
  _wins boolean;
BEGIN
  IF _who = 'test' THEN RETURN NULL; END IF;

  SELECT * INTO _row FROM error_logs
   WHERE fingerprint = _fingerprint AND resolved_at IS NULL
   ORDER BY last_seen_at DESC LIMIT 1;

  IF _row.id IS NULL THEN
    INSERT INTO error_logs (user_id, user_email, message, stack, source, line_no, col_no, url, user_agent, severity, context, fingerprint, people, last_person_at)
    VALUES (_uid, _user_email, _message, _stack, _source, _line_no, _col_no, _url, _user_agent, _severity, _context, _fingerprint,
      CASE WHEN _who = 'member' THEN ARRAY[_uid] ELSE '{}'::uuid[] END,
      CASE WHEN _who IN ('member', 'visitor') THEN now() END)
    RETURNING id INTO _id;
    RETURN _id;
  END IF;

  _wins := array_position(_ranks, _who) >= COALESCE(array_position(_ranks, public.error_audience(_row)), 0);
  -- Rafale : meme empreinte il y a moins de 5 secondes. Une nouvelle personne compte toujours.
  IF _row.last_seen_at IS NOT NULL AND now() - _row.last_seen_at < interval '5 seconds'
     AND NOT (_who = 'member' AND NOT _uid = ANY (_row.people)) THEN
    RETURN _row.id;
  END IF;

  UPDATE error_logs SET
    occurrences = occurrences + 1,
    last_seen_at = now(),
    url = CASE WHEN _wins THEN COALESCE(_url, url) ELSE url END,
    context = CASE WHEN _wins THEN COALESCE(_context, context) ELSE context END,
    user_agent = CASE WHEN _wins THEN COALESCE(_user_agent, user_agent) ELSE user_agent END,
    severity = CASE WHEN _wins THEN COALESCE(_severity, severity) ELSE severity END,
    user_id = CASE WHEN _wins THEN _uid ELSE user_id END,
    user_email = CASE WHEN _wins THEN _user_email ELSE user_email END,
    people = CASE WHEN _who = 'member' AND NOT _uid = ANY (people) AND cardinality(people) < 200 THEN people || _uid ELSE people END,
    last_person_at = CASE WHEN _who IN ('member', 'visitor') THEN now() ELSE last_person_at END
  WHERE id = _row.id;
  RETURN _row.id;
END;
$function$;

-- 3. Robots et essais : clos apres 14 jours sans retour. L'equipe et les dossiers confies restent.
CREATE OR REPLACE FUNCTION public.close_quiet_errors()
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
DECLARE v_n integer;
BEGIN
  UPDATE public.error_logs e
     SET resolved_at = now(), admin_notes = concat_ws(E'\n', NULLIF(btrim(e.admin_notes), ''), 'Clos automatiquement : 14 jours sans retour, aucune personne concernée.')
   WHERE e.resolved_at IS NULL AND e.fix_requested_at IS NULL
     AND e.last_seen_at < now() - interval '14 days'
     AND public.error_audience(e) IN ('robot', 'test', 'outside');
  GET DIAGNOSTICS v_n = ROW_COUNT;
  RETURN v_n;
END
$fn$;
REVOKE ALL ON FUNCTION public.close_quiet_errors() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.close_quiet_errors() TO service_role;

DO $do$ BEGIN PERFORM cron.unschedule(j.jobid) FROM cron.job j WHERE j.jobname = 'close-quiet-errors'; END $do$;
SELECT cron.schedule('close-quiet-errors', '23 4 * * *',
  $cmd$SELECT public.run_logged_cron('close-quiet-errors', 'SELECT public.close_quiet_errors();', 0);$cmd$);

-- 4. La page.
CREATE OR REPLACE FUNCTION public.admin_error_board()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $fn$
-- err3_tableau
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'ADMIN_ONLY' USING ERRCODE = '42501';
  END IF;
  RETURN jsonb_build_object(
    'rows', COALESCE((
      SELECT jsonb_agg(to_jsonb(r.e) - 'people' || jsonb_build_object(
        'audience', r.audience, 'people_count', cardinality((r.e).people),
        'member', CASE WHEN r.audience = 'member' THEN (
          SELECT jsonb_build_object('id', p.id, 'first_name', NULLIF(btrim(p.first_name), ''), 'role', p.role, 'city', NULLIF(btrim(p.city), ''), 'avatar_url', p.avatar_url)
            FROM public.profiles p WHERE p.id = (r.e).user_id AND COALESCE(p.account_status, 'active') <> 'deleted') END,
        -- Suite de la visite : pages ouvertes dans l'heure qui suit.
        'pages_after', CASE WHEN r.audience = 'member' THEN (
          SELECT count(*) FROM public.analytics_events a
           WHERE a.event_type = 'page_view' AND a.user_id = (r.e).user_id
             AND a.created_at > COALESCE((r.e).last_person_at, (r.e).last_seen_at) + interval '2 seconds'
             AND a.created_at < COALESCE((r.e).last_person_at, (r.e).last_seen_at) + interval '1 hour') END
        ) ORDER BY (r.e).last_seen_at DESC)
      FROM (
        (SELECT e, public.error_audience(e) AS audience FROM public.error_logs e
          WHERE e.resolved_at IS NULL AND e.severity IS DISTINCT FROM 'ignored_third_party' ORDER BY e.last_seen_at DESC LIMIT 500)
        UNION ALL
        (SELECT e, public.error_audience(e) FROM public.error_logs e
          WHERE e.resolved_at IS NOT NULL AND e.severity IS DISTINCT FROM 'ignored_third_party' ORDER BY e.resolved_at DESC LIMIT 200)
      ) r), '[]'::jsonb),
    'closed_total', (SELECT count(*) FROM public.error_logs e WHERE e.resolved_at IS NOT NULL AND e.severity IS DISTINCT FROM 'ignored_third_party'),
    'month', (
      WITH m AS (SELECT e FROM public.error_logs e WHERE COALESCE(e.last_person_at, e.last_seen_at) > now() - interval '30 days' AND public.error_audience(e) = 'member')
      SELECT jsonb_build_object(
        'members', (SELECT count(DISTINCT x) FROM m, unnest((m.e).people) x),
        'errors', (SELECT count(*) FROM m),
        'peak', (SELECT jsonb_build_object('day', d, 'errors', n) FROM (
          SELECT (COALESCE((m.e).last_person_at, (m.e).last_seen_at) AT TIME ZONE 'Europe/Paris')::date d, count(*) n FROM m GROUP BY 1 ORDER BY 2 DESC, 1 DESC LIMIT 1) t))));
END
$fn$;
REVOKE ALL ON FUNCTION public.admin_error_board() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_error_board() TO authenticated, service_role;

-- 5. Pastille, vue d'ensemble, sante du site : personnes et service seulement.
DO $do$
DECLARE
  v record; v_def text; v_new text;
BEGIN
  FOR v IN SELECT * FROM (VALUES
    ('public.admin_menu_badges()', $a$severity IS DISTINCT FROM 'ignored_third_party'$a$, $b$public.error_audience(error_logs) IN ('member', 'visitor', 'service')$b$),
    ('public.admin_human_queues()', $a$severity IS DISTINCT FROM 'ignored_third_party'$a$, $b$public.error_audience(error_logs) IN ('member', 'visitor', 'service')$b$),
    ('public.admin_site_health()', $a$e.severity IS DISTINCT FROM 'ignored_third_party'$a$, $b$public.error_audience(e) IN ('member', 'visitor', 'service')$b$)
  ) t(fn, anchor, repl) LOOP
    v_def := pg_get_functiondef(v.fn::regprocedure);
    IF position('error_audience' IN v_def) > 0 THEN CONTINUE; END IF;
    v_new := replace(v_def, v.anchor, v.repl);
    IF v_new = v_def THEN RAISE EXCEPTION 'ERR3 : ancre absente dans %', v.fn; END IF;
    EXECUTE v_new;
  END LOOP;
END
$do$;

-- 6. Dossiers releves le 22/12 : nos essais locaux, et l'ecran Messages contact repare par la PR 773.
UPDATE public.error_logs e SET resolved_at = now(), admin_notes = concat_ws(E'\n', NULLIF(btrim(e.admin_notes), ''), 'Essai local de l''équipe. Ces essais ne sont plus enregistrés depuis le lot ERR3.')
 WHERE e.resolved_at IS NULL AND e.url LIKE 'http://127.0.0.1%';
UPDATE public.error_logs SET resolved_at = now(), admin_notes = 'Corrigé le 22/12/2026 (PR 773) : la réponse garde chaque lettre, même tapée très vite.'
 WHERE id = '43e6753d-f8ce-4c0c-88e9-cc5ed02f86ca' AND resolved_at IS NULL;
