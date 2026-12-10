-- Lot CLE7 « Lancement de Les clés » (10/12/2026, fiche
-- claude/lots/cle7-lancement-fiche-de-lot-10-decembre-2026.md, maquette du
-- canevas CLE7 validée par Jérémie, « ok go »). Repère : cle7_lancement.
--
-- 1. Accueil : keys_member_settings.welcome_seen_at, keys_my_welcome()
--    (grade et historique du membre pour « Vous commencez … »),
--    keys_mark_welcome_seen().
-- 2. Notifications du jeu, drapeau keys_enabled ouvert seulement : grade
--    gagné (niveau 2 et plus), carte (regroupées par jour), timbre, quête
--    terminée, objectif du coin. L'historique rattrapé ne notifie rien
--    (origin backfill, seen_at posé). Le niveau notifié suit en silence tant
--    que le drapeau est fermé : l'ouverture ne déclenche aucune vague.

-- 1. Réglages -------------------------------------------------------------------

ALTER TABLE public.keys_member_settings ADD COLUMN IF NOT EXISTS welcome_seen_at timestamptz;
ALTER TABLE public.keys_member_settings ADD COLUMN IF NOT EXISTS notified_level integer;

COMMENT ON COLUMN public.keys_member_settings.welcome_seen_at IS 'cle7_lancement : écrans d''accueil de Les clés vus (ou « Plus tard »).';

-- Niveau de départ : le grade actuel, sans notification.
INSERT INTO public.keys_member_settings (user_id, notified_level)
SELECT g.user_id, g.level
FROM public.keys_grade_stats g
JOIN public.profiles p ON p.id = g.user_id
ON CONFLICT (user_id) DO UPDATE SET notified_level = EXCLUDED.notified_level;

-- 2. Outils ------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.keys_game_open()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  -- cle7_lancement
  SELECT EXISTS (SELECT 1 FROM public.feature_flags f WHERE f.key = 'keys_enabled' AND f.enabled);
$function$;

CREATE OR REPLACE FUNCTION public.keys_grade_title(p_level integer)
RETURNS text
LANGUAGE sql
IMMUTABLE
SET search_path TO 'public'
AS $function$
  -- cle7_lancement
  SELECT CASE p_level
    WHEN 1 THEN 'Nouvelle tête' WHEN 2 THEN 'Visage connu' WHEN 3 THEN 'Figure du quartier'
    WHEN 4 THEN 'Pilier' WHEN 5 THEN 'Légende' WHEN 6 THEN 'Maire de cœur' END;
$function$;

CREATE OR REPLACE FUNCTION public.keys_season_label(p_start date)
RETURNS text
LANGUAGE sql
IMMUTABLE
SET search_path TO 'public'
AS $function$
  -- cle7_lancement : « hiver 2026-2027 », « printemps 2027 ».
  SELECT CASE extract(month FROM p_start)::int
    WHEN 12 THEN 'hiver ' || extract(year FROM p_start)::int || '-' || (extract(year FROM p_start)::int + 1)
    WHEN 3 THEN 'printemps ' || extract(year FROM p_start)::int
    WHEN 6 THEN 'été ' || extract(year FROM p_start)::int
    ELSE 'automne ' || extract(year FROM p_start)::int END;
$function$;

CREATE OR REPLACE FUNCTION public.keys_notify(p_user uuid, p_type text, p_title text, p_body text, p_link text DEFAULT '/recompenses')
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  -- cle7_lancement : une notification du jeu, drapeau ouvert, membre hors exclusions.
  IF p_user IS NULL OR NOT public.keys_game_open() OR public.keys_is_excluded(p_user) THEN
    RETURN;
  END IF;
  INSERT INTO public.notifications (user_id, type, title, body, link)
  VALUES (p_user, p_type, p_title, p_body, p_link);
END;
$function$;

-- 3. Déclencheurs ---------------------------------------------------------------------

-- Registre : quête terminée, et grade gagné.
CREATE OR REPLACE FUNCTION public.keys_notify_on_ledger()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  -- cle7_lancement
  v_level integer;
  v_known integer;
BEGIN
  BEGIN
    IF NEW.action_code = 'quete_terminee' THEN
      PERFORM public.keys_notify(NEW.user_id, 'keys_quest', 'Quête terminée : +' || NEW.points || ' points',
        'Votre quête de la semaine est faite.', '/recompenses');
    END IF;

    SELECT g.level INTO v_level FROM public.keys_grade_stats g WHERE g.user_id = NEW.user_id;
    SELECT s.notified_level INTO v_known FROM public.keys_member_settings s WHERE s.user_id = NEW.user_id;
    IF v_level IS NOT NULL AND v_level > coalesce(v_known, 1) THEN
      INSERT INTO public.keys_member_settings (user_id, notified_level) VALUES (NEW.user_id, v_level)
      ON CONFLICT (user_id) DO UPDATE SET notified_level = EXCLUDED.notified_level;
      IF v_level >= 2 THEN
        PERFORM public.keys_notify(NEW.user_id, 'keys_grade', 'Vous voilà ' || public.keys_grade_title(v_level),
          'La clé est à vous. Elle s''affiche sur votre profil.', '/recompenses');
      END IF;
    END IF;
  EXCEPTION WHEN OTHERS THEN
    PERFORM public.keys_log_error('notify_ledger', SQLSTATE, SQLERRM, jsonb_build_object('ledger_id', NEW.id));
  END;
  RETURN NULL;
END;
$function$;

-- Carte : une ligne par jour, mise à jour quand d'autres cartes arrivent.
CREATE OR REPLACE FUNCTION public.keys_notify_on_card()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  -- cle7_lancement
  v_titles text[];
  v_n integer;
  v_title text;
  v_body text;
  v_existing uuid;
BEGIN
  BEGIN
    IF NOT public.keys_game_open() OR public.keys_is_excluded(NEW.user_id) THEN
      RETURN NULL;
    END IF;
    SELECT array_agg(c.titre ORDER BY mc.earned_at, c.position) INTO v_titles
    FROM public.keys_member_cards mc JOIN public.keys_cards c ON c.code = mc.card_code
    WHERE mc.user_id = NEW.user_id AND mc.seen_at IS NULL
      AND (mc.earned_at AT TIME ZONE 'Europe/Paris')::date = (now() AT TIME ZONE 'Europe/Paris')::date;
    v_n := coalesce(array_length(v_titles, 1), 0);
    IF v_n = 0 THEN
      RETURN NULL;
    END IF;
    IF v_n = 1 THEN
      v_title := 'Nouvelle carte : ' || v_titles[1];
      v_body := 'Elle entre dans votre album.';
    ELSE
      v_title := v_n || ' nouvelles cartes';
      v_body := array_to_string(v_titles[1:v_n - 1], ', ') || ' et ' || v_titles[v_n] || ' entrent dans votre album.';
    END IF;
    SELECT n.id INTO v_existing FROM public.notifications n
    WHERE n.user_id = NEW.user_id AND n.type = 'keys_card' AND n.read_at IS NULL
      AND (n.created_at AT TIME ZONE 'Europe/Paris')::date = (now() AT TIME ZONE 'Europe/Paris')::date
    ORDER BY n.created_at DESC LIMIT 1;
    IF v_existing IS NOT NULL THEN
      UPDATE public.notifications SET title = v_title, body = v_body WHERE id = v_existing;
    ELSE
      PERFORM public.keys_notify(NEW.user_id, 'keys_card', v_title, v_body, '/recompenses');
    END IF;
  EXCEPTION WHEN OTHERS THEN
    PERFORM public.keys_log_error('notify_card', SQLSTATE, SQLERRM, jsonb_build_object('user_id', NEW.user_id, 'card', NEW.card_code));
  END;
  RETURN NULL;
END;
$function$;

CREATE OR REPLACE FUNCTION public.keys_notify_on_stamp()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  -- cle7_lancement
  BEGIN
    PERFORM public.keys_notify(NEW.user_id, 'keys_stamp', 'Nouveau timbre : ' || NEW.commune,
      NEW.commune || ' rejoint votre carte de France.', '/recompenses');
  EXCEPTION WHEN OTHERS THEN
    PERFORM public.keys_log_error('notify_stamp', SQLSTATE, SQLERRM, jsonb_build_object('user_id', NEW.user_id));
  END;
  RETURN NULL;
END;
$function$;

CREATE OR REPLACE FUNCTION public.keys_notify_on_season_stamp()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  -- cle7_lancement
  v_label text := public.keys_season_label(NEW.season_start);
BEGIN
  BEGIN
    PERFORM public.keys_notify(NEW.user_id, 'keys_coin',
      'Le coin de ' || NEW.city || ' a fait son ' || split_part(v_label, ' ', 1),
      '+20 points et le timbre « ' || NEW.city || ', ' || v_label || ' » sont à vous.', '/recompenses');
  EXCEPTION WHEN OTHERS THEN
    PERFORM public.keys_log_error('notify_season', SQLSTATE, SQLERRM, jsonb_build_object('user_id', NEW.user_id));
  END;
  RETURN NULL;
END;
$function$;

COMMENT ON FUNCTION public.keys_notify(uuid, text, text, text, text) IS 'cle7_lancement : notifications du jeu, drapeau ouvert seulement.';

DROP TRIGGER IF EXISTS trg_keys_notify_ledger ON public.keys_ledger;
CREATE TRIGGER trg_keys_notify_ledger AFTER INSERT ON public.keys_ledger
  FOR EACH ROW WHEN (NEW.reverses_id IS NULL AND NEW.origin <> 'backfill')
  EXECUTE FUNCTION public.keys_notify_on_ledger();
DROP TRIGGER IF EXISTS trg_keys_notify_card ON public.keys_member_cards;
CREATE TRIGGER trg_keys_notify_card AFTER INSERT ON public.keys_member_cards
  FOR EACH ROW WHEN (NEW.seen_at IS NULL)
  EXECUTE FUNCTION public.keys_notify_on_card();
DROP TRIGGER IF EXISTS trg_keys_notify_stamp ON public.keys_member_stamps;
CREATE TRIGGER trg_keys_notify_stamp AFTER INSERT ON public.keys_member_stamps
  FOR EACH ROW WHEN (NEW.seen_at IS NULL)
  EXECUTE FUNCTION public.keys_notify_on_stamp();
DROP TRIGGER IF EXISTS trg_keys_notify_season ON public.keys_member_season_stamps;
CREATE TRIGGER trg_keys_notify_season AFTER INSERT ON public.keys_member_season_stamps
  FOR EACH ROW EXECUTE FUNCTION public.keys_notify_on_season_stamp();

-- 4. Accueil ----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.keys_my_welcome()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  -- cle7_lancement
  v_user uuid := auth.uid();
  v_seen timestamptz;
  v_level integer;
BEGIN
  IF v_user IS NULL OR NOT public.keys_rewards_open_for(v_user) THEN
    RETURN NULL;
  END IF;
  SELECT s.welcome_seen_at INTO v_seen FROM public.keys_member_settings s WHERE s.user_id = v_user;
  SELECT g.level INTO v_level FROM public.keys_grade_stats g WHERE g.user_id = v_user;
  RETURN jsonb_build_object(
    'seen_at', v_seen,
    'level', coalesce(v_level, 1),
    'gardes', (SELECT count(*) FROM public.keys_ledger l WHERE l.user_id = v_user AND l.reverses_id IS NULL AND l.action_code = 'garde_realisee'),
    'annonces', (SELECT count(*) FROM public.keys_ledger l WHERE l.user_id = v_user AND l.reverses_id IS NULL AND l.action_code IN ('premiere_annonce', 'annonce_publiee')),
    'coups_de_main', (SELECT count(*) FROM public.keys_ledger l WHERE l.user_id = v_user AND l.reverses_id IS NULL AND l.action_code = 'coup_de_main_realise'),
    'sorties', (SELECT count(*) FROM public.keys_ledger l WHERE l.user_id = v_user AND l.reverses_id IS NULL AND l.action_code IN ('sortie_tenue', 'sortie_rejointe')),
    'profil', EXISTS (SELECT 1 FROM public.keys_ledger l WHERE l.user_id = v_user AND l.reverses_id IS NULL AND l.action_code = 'profil_60'),
    'identite', EXISTS (SELECT 1 FROM public.keys_ledger l WHERE l.user_id = v_user AND l.reverses_id IS NULL AND l.action_code = 'identite_verifiee'));
END;
$function$;

CREATE OR REPLACE FUNCTION public.keys_mark_welcome_seen()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  -- cle7_lancement
  v_user uuid := auth.uid();
BEGIN
  IF v_user IS NULL THEN
    RETURN;
  END IF;
  INSERT INTO public.keys_member_settings (user_id, welcome_seen_at) VALUES (v_user, now())
  ON CONFLICT (user_id) DO UPDATE SET welcome_seen_at = coalesce(public.keys_member_settings.welcome_seen_at, now()), updated_at = now();
END;
$function$;

-- 5. Droits ---------------------------------------------------------------------------------

REVOKE ALL ON FUNCTION public.keys_game_open() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.keys_game_open() TO service_role;
REVOKE ALL ON FUNCTION public.keys_grade_title(integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.keys_grade_title(integer) TO anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.keys_season_label(date) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.keys_season_label(date) TO anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.keys_notify(uuid, text, text, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.keys_notify(uuid, text, text, text, text) TO service_role;
REVOKE ALL ON FUNCTION public.keys_notify_on_ledger() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.keys_notify_on_card() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.keys_notify_on_stamp() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.keys_notify_on_season_stamp() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.keys_my_welcome() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.keys_my_welcome() TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.keys_mark_welcome_seen() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.keys_mark_welcome_seen() TO authenticated, service_role;
