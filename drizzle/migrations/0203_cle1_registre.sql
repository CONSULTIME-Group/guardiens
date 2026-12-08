-- Lot CLE1 (08/12/2026) : registre des points du jeu « Les clés ».
-- Repère : cle1_registre.
--
-- Référence : cadre final du 08/12/2026 (sections 4, 11 et 12), passation de
-- 12 h 05, fiche claude/lots/cle1-fiche-de-lot-08-decembre-2026.md,
-- « ok go tout, je suis tes reco » de Jérémie (12 h 20) sur D1 à D7.
--
-- Livré :
--   1. keys_actions : le barème (points, plafond, période, fait confirmé),
--      réglable par l'équipe.
--   2. keys_ledger : une ligne par attribution, immuable. Une annulation pour
--      fraude est une ligne négative avec motif (keys_revoke). Un même fait ne
--      paie jamais deux fois (geste, membre, source).
--   3. keys_excluded_users : comptes d'équipe et de test, plus les admins et
--      modérateurs (user_roles) et les comptes supprimés, exclus à la lecture.
--   4. member_keys : total et faits confirmés, lus par le membre seul.
--   5. keys_award : seule porte d'écriture (exclusion, unicité, plafond ; au
--      delà du plafond, 0 sans erreur).
--   6. Déclencheurs AFTER sur sits, applications, sit_invitations, reviews,
--      small_missions, small_mission_responses et outings. Toute erreur est
--      rattrapée, écrite dans error_logs, et l'action du membre passe.
--   7. keys_backfill : rattrapage chronologique, plafonds appliqués à la date
--      du fait, rejouable sans doublon. Lancé une fois en fin de migration.
--   8. keys_daily par run_logged_cron à 4 h 41 UTC (après auto-archive) :
--      sorties tenues, profil à 60 %, identité vérifiée, guide de la maison,
--      parrainage, et reprise des 35 derniers jours (filet des déclencheurs).
--   9. Drapeau keys_enabled fermé : le registre se remplit, rien ne s'affiche.
--
-- Décisions (fiche de lot) : D2 garde ou coup de main réalisé = statut terminé
-- avec la personne retenue ; D3 réponse à un candidat = passage de pending ou
-- viewed à discussing ou accepted, ou refus daté par le propriétaire
-- (declined_at) ; un message du propriétaire passe déjà la candidature en
-- discussing (mark_application_discussing_on_owner_message), et un refus sans
-- declined_at vient d'une clôture automatique (base du 08/12/2026 : 12 refus
-- datés, 83 automatiques, dont 20 posés par accept_application) ;
-- D4 semaine du lundi, mois civil, heure de Paris ; D5 sortie tenue = date
-- passée, non annulée, 3 inscrits présents ou plus ; D7 aucun déclencheur sur
-- profiles. Aucune écriture dans profiles. Rejouable.
--
-- Relecture indépendante du 08/12/2026 intégrée : verrou consultatif non
-- bloquant (l'action du membre n'attend jamais, statement_timeout compris),
-- refus automatiques exclus, ligne annulée gardée dans le plafond, avis
-- comptés par avis, parrainage daté de la garde terminée, reprise
-- quotidienne bornée.

-- 1. Barème ------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.keys_actions (
  code text PRIMARY KEY,
  famille text NOT NULL,
  libelle text NOT NULL,
  points integer NOT NULL CHECK (points >= 0),
  points_min integer,
  points_max integer,
  cap_count integer CHECK (cap_count IS NULL OR cap_count > 0),
  cap_period text CHECK (cap_period IS NULL OR cap_period IN ('ever', 'week', 'month', 'year', 'group')),
  is_fact boolean NOT NULL DEFAULT false,
  confirme_par text NOT NULL,
  active boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((cap_count IS NULL) = (cap_period IS NULL)),
  CHECK ((points_min IS NULL) = (points_max IS NULL))
);

INSERT INTO public.keys_actions (code, famille, libelle, points, points_min, points_max, cap_count, cap_period, is_fact, confirme_par) VALUES
  ('profil_60',            'premiers_pas', 'Profil complété à 60 %',                              20, NULL, NULL, 1,    'ever',  false, 'système'),
  ('identite_verifiee',    'premiers_pas', 'Identité vérifiée',                                   30, NULL, NULL, 1,    'ever',  false, 'équipe'),
  ('premiere_annonce',     'proprietaire', 'Première annonce publiée',                            40, NULL, NULL, 1,    'ever',  false, 'système'),
  ('annonce_publiee',      'proprietaire', 'Annonce publiée',                                     15, NULL, NULL, 2,    'month', false, 'système'),
  ('guide_maison',         'proprietaire', 'Guide de la maison rempli',                           15, NULL, NULL, NULL, NULL,    false, 'système'),
  ('invitations_3',        'proprietaire', '3 gardiens proches invités',                          10, NULL, NULL, NULL, NULL,    false, 'système'),
  ('reponse_72h',          'proprietaire', 'Réponse à un candidat sous 72 h',                      5, NULL, NULL, 5,    'group', false, 'système'),
  ('candidature',          'gardien',      'Candidature envoyée',                                  2, NULL, NULL, 3,    'week',  false, 'système'),
  ('candidature_reponse',  'gardien',      'Candidature suivie d''une réponse',                    5, NULL, NULL, 3,    'week',  false, 'propriétaire'),
  ('garde_realisee',       'garde',        'Garde réalisée',                                      30, NULL, NULL, NULL, NULL,    true,  'les deux parties'),
  ('avis_depose',          'garde',        'Avis déposé',                                         10, NULL, NULL, NULL, NULL,    false, 'système'),
  ('avis_recu',            'garde',        'Avis reçu',                                           10, NULL, NULL, NULL, NULL,    false, 'l''autre partie'),
  ('entraide_publiee',     'entraide',     'Besoin ou offre publié',                               5, NULL, NULL, 2,    'month', false, 'système'),
  ('je_peux',              'entraide',     '« Je peux » envoyé',                                   3, NULL, NULL, 3,    'week',  false, 'système'),
  ('coup_de_main_realise', 'entraide',     'Coup de main réalisé',                                15, NULL, NULL, NULL, NULL,    true,  'l''autre partie'),
  ('sortie_publiee',       'sorties',      'Sortie publiée',                                      10, NULL, NULL, 4,    'month', false, 'système'),
  ('sortie_tenue',         'sorties',      'Sortie tenue avec 3 inscrits ou plus',                15, NULL, NULL, NULL, NULL,    true,  '2 participants'),
  ('sortie_rejointe',      'sorties',      'Sortie rejointe et tenue',                             5, NULL, NULL, 8,    'month', false, 'organisateur'),
  ('balade_publiee',       'balades',      'Balade ou lieu publié après relecture',               10, NULL, NULL, 4,    'month', true,  'équipe'),
  ('merci_recu',           'balades',      'Merci reçu sur une contribution',                      1, NULL, NULL, 20,   'group', false, 'membre actif'),
  ('parrainage',           'communaute',   'Membre parrainé qui publie ou réalise une garde',     25, NULL, NULL, 5,    'year',  false, 'système'),
  ('quete_terminee',       'quetes',       'Quête terminée',                                      10, 10,   30,   NULL, NULL,    false, 'système'),
  ('carte_debloquee',      'cartes',       'Carte débloquée',                                     10, 10,   30,   NULL, NULL,    false, 'système')
ON CONFLICT (code) DO NOTHING;

-- 2. Registre ----------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.keys_ledger (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  action_code text NOT NULL REFERENCES public.keys_actions(code),
  points integer NOT NULL,
  source_table text NOT NULL,
  source_id uuid NOT NULL,
  group_id uuid,
  occurred_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  origin text NOT NULL CHECK (origin IN ('live', 'backfill', 'daily', 'admin')),
  reverses_id uuid REFERENCES public.keys_ledger(id) ON DELETE CASCADE,
  reason text,
  created_by uuid,
  CHECK ((reverses_id IS NULL AND points >= 0) OR (reverses_id IS NOT NULL AND points <= 0 AND reason IS NOT NULL))
);

CREATE UNIQUE INDEX IF NOT EXISTS keys_ledger_un_fait
  ON public.keys_ledger (action_code, user_id, source_id) WHERE reverses_id IS NULL;
CREATE UNIQUE INDEX IF NOT EXISTS keys_ledger_un_retrait
  ON public.keys_ledger (reverses_id) WHERE reverses_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS keys_ledger_membre_geste
  ON public.keys_ledger (user_id, action_code, occurred_at);
CREATE INDEX IF NOT EXISTS keys_ledger_source
  ON public.keys_ledger (source_id);

-- 3. Exclusions ----------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.keys_excluded_users (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  reason text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Liste D6 validée le 08/12/2026 (relevé de la base du même jour).
INSERT INTO public.keys_excluded_users (user_id, reason)
SELECT u.id,
       CASE WHEN u.email IN ('jeremie.martinot@gmail.com', 'elisacoyos@gmail.com') THEN 'fondateur'
            WHEN u.email IN ('jeremie.martinot@freelance-informatique.fr', 'rclosset.guardiens@gmail.com') THEN 'équipe'
            ELSE 'compte de test' END
FROM auth.users u
WHERE u.email IN ('jeremie.martinot@gmail.com', 'elisacoyos@gmail.com',
                  'jeremie.martinot@freelance-informatique.fr', 'rclosset.guardiens@gmail.com',
                  'proprio-test@guardiens.fr', 'test-conversion-ads-20261031@guardiens.fr')
   OR u.email ILIKE '%@guardiens-test.fr'
ON CONFLICT (user_id) DO NOTHING;

CREATE OR REPLACE FUNCTION public.keys_is_excluded(p_user uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  -- cle1_registre
  SELECT p_user IS NULL
      OR EXISTS (SELECT 1 FROM public.keys_excluded_users e WHERE e.user_id = p_user)
      OR EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = p_user AND r.role::text IN ('admin', 'moderator'))
      OR EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = p_user AND p.account_status = 'deleted')
      OR NOT EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p_user);
$function$;

-- 4. Journal des erreurs --------------------------------------------------------

CREATE OR REPLACE FUNCTION public.keys_log_error(p_where text, p_state text, p_message text, p_context jsonb DEFAULT '{}'::jsonb, p_severity text DEFAULT 'error')
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  -- cle1_registre : une erreur du jeu ne bloque jamais l'action du membre.
  BEGIN
    INSERT INTO public.error_logs (message, source, severity, context, fingerprint)
    VALUES (left('Les clés, ' || p_where || ' : ' || coalesce(p_message, ''), 500),
            'keys_ledger', coalesce(p_severity, 'error'),
            coalesce(p_context, '{}'::jsonb) || jsonb_build_object('sqlstate', p_state, 'where', p_where),
            'keys:' || p_where || ':' || coalesce(p_state, ''));
  EXCEPTION WHEN OTHERS THEN
    NULL;
  END;
END;
$function$;

-- 5. Attribution ------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.keys_award(
  p_user uuid,
  p_action text,
  p_source_table text,
  p_source_id uuid,
  p_occurred_at timestamptz DEFAULT now(),
  p_group_id uuid DEFAULT NULL,
  p_points integer DEFAULT NULL,
  p_origin text DEFAULT 'live'
)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  -- cle1_registre
  v_action public.keys_actions%ROWTYPE;
  v_at timestamptz := coalesce(p_occurred_at, now());
  v_points integer;
  v_used integer;
  v_inserted integer;
BEGIN
  IF p_user IS NULL OR p_action IS NULL OR p_source_id IS NULL THEN
    RETURN 0;
  END IF;

  SELECT * INTO v_action FROM public.keys_actions WHERE code = p_action AND active;
  IF NOT FOUND THEN
    RETURN 0;
  END IF;

  IF public.keys_is_excluded(p_user) THEN
    RETURN 0;
  END IF;

  -- Un seul calcul de plafond à la fois par membre et par geste, sans jamais
  -- faire attendre l'action du membre : verrou occupé, rien n'est écrit et la
  -- reprise quotidienne (35 jours) rattrape le fait. Le rattrapage de la
  -- migration se passe de verrou (écritures des membres bloquées par les
  -- CREATE TRIGGER de la même transaction).
  IF coalesce(p_origin, 'live') <> 'backfill'
     AND NOT pg_try_advisory_xact_lock(hashtextextended('keys:' || p_user::text || ':' || p_action, 0)) THEN
    IF coalesce(p_origin, 'live') = 'live' THEN
      PERFORM public.keys_log_error('award_busy', '55P03', p_action,
        jsonb_build_object('user_id', p_user, 'source_id', p_source_id), 'info');
    END IF;
    RETURN 0;
  END IF;

  IF EXISTS (SELECT 1 FROM public.keys_ledger l
             WHERE l.action_code = p_action AND l.user_id = p_user AND l.source_id = p_source_id
               AND l.reverses_id IS NULL) THEN
    RETURN 0;
  END IF;

  IF v_action.cap_count IS NOT NULL THEN
    SELECT count(*) INTO v_used
    FROM public.keys_ledger l
    WHERE l.user_id = p_user
      AND l.action_code = p_action
      AND l.reverses_id IS NULL
      AND CASE v_action.cap_period
            WHEN 'ever'  THEN true
            WHEN 'week'  THEN date_trunc('week',  l.occurred_at AT TIME ZONE 'Europe/Paris') = date_trunc('week',  v_at AT TIME ZONE 'Europe/Paris')
            WHEN 'month' THEN date_trunc('month', l.occurred_at AT TIME ZONE 'Europe/Paris') = date_trunc('month', v_at AT TIME ZONE 'Europe/Paris')
            WHEN 'year'  THEN date_trunc('year',  l.occurred_at AT TIME ZONE 'Europe/Paris') = date_trunc('year',  v_at AT TIME ZONE 'Europe/Paris')
            WHEN 'group' THEN l.group_id IS NOT DISTINCT FROM p_group_id
            ELSE true
          END;
    IF v_used >= v_action.cap_count THEN
      RETURN 0;
    END IF;
  END IF;

  v_points := CASE WHEN v_action.points_min IS NOT NULL AND p_points IS NOT NULL
                   THEN greatest(v_action.points_min, least(v_action.points_max, p_points))
                   ELSE v_action.points END;

  INSERT INTO public.keys_ledger (user_id, action_code, points, source_table, source_id, group_id, occurred_at, origin)
  VALUES (p_user, p_action, v_points, p_source_table, p_source_id, p_group_id, v_at, coalesce(p_origin, 'live'))
  ON CONFLICT (action_code, user_id, source_id) WHERE reverses_id IS NULL DO NOTHING;
  GET DIAGNOSTICS v_inserted = ROW_COUNT;

  RETURN CASE WHEN v_inserted > 0 THEN v_points ELSE 0 END;
END;
$function$;

-- 6. Règles par fait (partagées par les déclencheurs et le rattrapage) -------------

CREATE OR REPLACE FUNCTION public.keys_sit_published(p_sit uuid, p_owner uuid, p_at timestamptz, p_origin text DEFAULT 'live')
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v integer;
BEGIN
  -- Une annonce ne paie qu'une fois : une republication ne compte pas.
  IF EXISTS (SELECT 1 FROM public.keys_ledger l
             WHERE l.source_id = p_sit AND l.action_code IN ('premiere_annonce', 'annonce_publiee')) THEN
    RETURN 0;
  END IF;
  v := public.keys_award(p_owner, 'premiere_annonce', 'sits', p_sit, p_at, NULL, NULL, p_origin);
  IF v = 0 AND NOT EXISTS (SELECT 1 FROM public.keys_ledger l
                           WHERE l.source_id = p_sit AND l.action_code = 'premiere_annonce') THEN
    v := public.keys_award(p_owner, 'annonce_publiee', 'sits', p_sit, p_at, NULL, NULL, p_origin);
  END IF;
  RETURN v;
END;
$function$;

CREATE OR REPLACE FUNCTION public.keys_sit_completed(p_sit uuid, p_owner uuid, p_at timestamptz, p_origin text DEFAULT 'live')
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  r record;
  v integer := 0;
  v_any boolean := false;
BEGIN
  FOR r IN SELECT DISTINCT a.sitter_id FROM public.applications a
           WHERE a.sit_id = p_sit AND a.status::text = 'accepted' LOOP
    v_any := true;
    v := v + public.keys_award(r.sitter_id, 'garde_realisee', 'sits', p_sit, p_at, NULL, NULL, p_origin);
  END LOOP;
  IF v_any THEN
    v := v + public.keys_award(p_owner, 'garde_realisee', 'sits', p_sit, p_at, NULL, NULL, p_origin);
  END IF;
  RETURN v;
END;
$function$;

-- p_answered_at NULL : réponse sans date connue (rattrapage), le gardien est
-- crédité à la date de sa candidature, le propriétaire ne l'est pas.
CREATE OR REPLACE FUNCTION public.keys_application_answered(p_app uuid, p_sit uuid, p_sitter uuid, p_created_at timestamptz, p_answered_at timestamptz, p_origin text DEFAULT 'live')
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v integer;
  v_owner uuid;
BEGIN
  v := public.keys_award(p_sitter, 'candidature_reponse', 'applications', p_app, coalesce(p_answered_at, p_created_at), NULL, NULL, p_origin);
  IF p_answered_at IS NOT NULL AND p_answered_at - p_created_at <= interval '72 hours' THEN
    SELECT s.user_id INTO v_owner FROM public.sits s WHERE s.id = p_sit;
    v := v + public.keys_award(v_owner, 'reponse_72h', 'applications', p_app, p_answered_at, p_sit, NULL, p_origin);
  END IF;
  RETURN v;
END;
$function$;

CREATE OR REPLACE FUNCTION public.keys_review_published(p_review uuid, p_reviewer uuid, p_reviewee uuid, p_sit uuid, p_at timestamptz, p_origin text DEFAULT 'live')
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  RETURN public.keys_award(p_reviewer, 'avis_depose', 'reviews', p_review, p_at, p_sit, NULL, p_origin)
       + public.keys_award(p_reviewee, 'avis_recu', 'reviews', p_review, p_at, p_sit, NULL, p_origin);
END;
$function$;

CREATE OR REPLACE FUNCTION public.keys_mission_completed(p_mission uuid, p_author uuid, p_at timestamptz, p_origin text DEFAULT 'live')
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  r record;
  v integer := 0;
  v_any boolean := false;
BEGIN
  FOR r IN SELECT DISTINCT x.responder_id FROM public.small_mission_responses x
           WHERE x.mission_id = p_mission AND x.status::text = 'accepted' LOOP
    v_any := true;
    v := v + public.keys_award(r.responder_id, 'coup_de_main_realise', 'small_missions', p_mission, p_at, NULL, NULL, p_origin);
  END LOOP;
  IF v_any THEN
    v := v + public.keys_award(p_author, 'coup_de_main_realise', 'small_missions', p_mission, p_at, NULL, NULL, p_origin);
  END IF;
  RETURN v;
END;
$function$;

-- 7. Déclencheurs (AFTER, erreurs rattrapées) ------------------------------------

CREATE OR REPLACE FUNCTION public.keys_on_sit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  -- cle1_registre
  BEGIN
    IF NEW.published_at IS NOT NULL AND (TG_OP = 'INSERT' OR OLD.published_at IS NULL) THEN
      PERFORM public.keys_sit_published(NEW.id, NEW.user_id, NEW.published_at, 'live');
    END IF;
    IF NEW.status::text = 'completed' AND (TG_OP = 'INSERT' OR OLD.status::text IS DISTINCT FROM 'completed') THEN
      PERFORM public.keys_sit_completed(NEW.id, NEW.user_id, now(), 'live');
    END IF;
  EXCEPTION WHEN OTHERS THEN
    PERFORM public.keys_log_error('sits', SQLSTATE, SQLERRM, jsonb_build_object('sit_id', NEW.id));
  END;
  RETURN NULL;
END;
$function$;

CREATE OR REPLACE FUNCTION public.keys_on_application()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  -- cle1_registre
  BEGIN
    IF TG_OP = 'INSERT' THEN
      PERFORM public.keys_award(NEW.sitter_id, 'candidature', 'applications', NEW.id, NEW.created_at, NULL, NULL, 'live');
    ELSIF OLD.status::text IN ('pending', 'viewed')
      AND (NEW.status::text IN ('discussing', 'accepted')
           OR (NEW.status::text = 'rejected' AND NEW.declined_at IS NOT NULL)) THEN
      -- Un refus sans declined_at vient d'une clôture automatique (acceptation
      -- d'un autre gardien, annonce close) : aucun geste du propriétaire.
      PERFORM public.keys_application_answered(NEW.id, NEW.sit_id, NEW.sitter_id, NEW.created_at, now(), 'live');
    END IF;
  EXCEPTION WHEN OTHERS THEN
    PERFORM public.keys_log_error('applications', SQLSTATE, SQLERRM, jsonb_build_object('application_id', NEW.id));
  END;
  RETURN NULL;
END;
$function$;

CREATE OR REPLACE FUNCTION public.keys_on_invitation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  -- cle1_registre
  BEGIN
    IF NEW.kind = 'invite' AND (SELECT count(*) FROM public.sit_invitations i
                                WHERE i.sit_id = NEW.sit_id AND i.kind = 'invite') >= 3 THEN
      PERFORM public.keys_award(NEW.owner_id, 'invitations_3', 'sits', NEW.sit_id, NEW.created_at, NEW.sit_id, NULL, 'live');
    END IF;
  EXCEPTION WHEN OTHERS THEN
    PERFORM public.keys_log_error('sit_invitations', SQLSTATE, SQLERRM, jsonb_build_object('invitation_id', NEW.id));
  END;
  RETURN NULL;
END;
$function$;

CREATE OR REPLACE FUNCTION public.keys_on_review()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  -- cle1_registre
  BEGIN
    IF coalesce(NEW.published, false) AND NEW.moderation_hidden_at IS NULL AND NEW.sit_id IS NOT NULL
       AND coalesce(NEW.review_type, 'garde') = 'garde' THEN
      PERFORM public.keys_review_published(NEW.id, NEW.reviewer_id, NEW.reviewee_id, NEW.sit_id, now(), 'live');
    END IF;
  EXCEPTION WHEN OTHERS THEN
    PERFORM public.keys_log_error('reviews', SQLSTATE, SQLERRM, jsonb_build_object('review_id', NEW.id));
  END;
  RETURN NULL;
END;
$function$;

CREATE OR REPLACE FUNCTION public.keys_on_mission()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  -- cle1_registre
  BEGIN
    IF TG_OP = 'INSERT' THEN
      PERFORM public.keys_award(NEW.user_id, 'entraide_publiee', 'small_missions', NEW.id, NEW.created_at, NULL, NULL, 'live');
    END IF;
    IF NEW.status::text = 'completed' AND (TG_OP = 'INSERT' OR OLD.status::text IS DISTINCT FROM 'completed') THEN
      PERFORM public.keys_mission_completed(NEW.id, NEW.user_id, now(), 'live');
    END IF;
  EXCEPTION WHEN OTHERS THEN
    PERFORM public.keys_log_error('small_missions', SQLSTATE, SQLERRM, jsonb_build_object('mission_id', NEW.id));
  END;
  RETURN NULL;
END;
$function$;

CREATE OR REPLACE FUNCTION public.keys_on_mission_response()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  -- cle1_registre
  BEGIN
    PERFORM public.keys_award(NEW.responder_id, 'je_peux', 'small_mission_responses', NEW.id, NEW.created_at, NULL, NULL, 'live');
  EXCEPTION WHEN OTHERS THEN
    PERFORM public.keys_log_error('small_mission_responses', SQLSTATE, SQLERRM, jsonb_build_object('response_id', NEW.id));
  END;
  RETURN NULL;
END;
$function$;

CREATE OR REPLACE FUNCTION public.keys_on_outing()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  -- cle1_registre
  BEGIN
    IF NEW.hidden_at IS NULL THEN
      PERFORM public.keys_award(NEW.organizer_id, 'sortie_publiee', 'outings', NEW.id, NEW.created_at, NULL, NULL, 'live');
    END IF;
  EXCEPTION WHEN OTHERS THEN
    PERFORM public.keys_log_error('outings', SQLSTATE, SQLERRM, jsonb_build_object('outing_id', NEW.id));
  END;
  RETURN NULL;
END;
$function$;

DROP TRIGGER IF EXISTS trg_keys_sit_ins ON public.sits;
CREATE TRIGGER trg_keys_sit_ins AFTER INSERT ON public.sits
  FOR EACH ROW EXECUTE FUNCTION public.keys_on_sit();
DROP TRIGGER IF EXISTS trg_keys_sit_upd ON public.sits;
CREATE TRIGGER trg_keys_sit_upd AFTER UPDATE OF published_at, status ON public.sits
  FOR EACH ROW WHEN (OLD.published_at IS DISTINCT FROM NEW.published_at OR OLD.status IS DISTINCT FROM NEW.status)
  EXECUTE FUNCTION public.keys_on_sit();

DROP TRIGGER IF EXISTS trg_keys_application_ins ON public.applications;
CREATE TRIGGER trg_keys_application_ins AFTER INSERT ON public.applications
  FOR EACH ROW EXECUTE FUNCTION public.keys_on_application();
DROP TRIGGER IF EXISTS trg_keys_application_upd ON public.applications;
CREATE TRIGGER trg_keys_application_upd AFTER UPDATE OF status ON public.applications
  FOR EACH ROW WHEN (OLD.status IS DISTINCT FROM NEW.status)
  EXECUTE FUNCTION public.keys_on_application();

DROP TRIGGER IF EXISTS trg_keys_invitation_ins ON public.sit_invitations;
CREATE TRIGGER trg_keys_invitation_ins AFTER INSERT ON public.sit_invitations
  FOR EACH ROW EXECUTE FUNCTION public.keys_on_invitation();

DROP TRIGGER IF EXISTS trg_keys_review ON public.reviews;
CREATE TRIGGER trg_keys_review AFTER INSERT OR UPDATE OF published, moderation_hidden_at ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.keys_on_review();

DROP TRIGGER IF EXISTS trg_keys_mission_ins ON public.small_missions;
CREATE TRIGGER trg_keys_mission_ins AFTER INSERT ON public.small_missions
  FOR EACH ROW EXECUTE FUNCTION public.keys_on_mission();
DROP TRIGGER IF EXISTS trg_keys_mission_upd ON public.small_missions;
CREATE TRIGGER trg_keys_mission_upd AFTER UPDATE OF status ON public.small_missions
  FOR EACH ROW WHEN (OLD.status IS DISTINCT FROM NEW.status)
  EXECUTE FUNCTION public.keys_on_mission();

DROP TRIGGER IF EXISTS trg_keys_mission_response_ins ON public.small_mission_responses;
CREATE TRIGGER trg_keys_mission_response_ins AFTER INSERT ON public.small_mission_responses
  FOR EACH ROW EXECUTE FUNCTION public.keys_on_mission_response();

DROP TRIGGER IF EXISTS trg_keys_outing_ins ON public.outings;
CREATE TRIGGER trg_keys_outing_ins AFTER INSERT ON public.outings
  FOR EACH ROW EXECUTE FUNCTION public.keys_on_outing();

-- 8. Rattrapage et reprise quotidienne ---------------------------------------------

-- p_since NULL : tout l'historique. Les faits sans date (profil, identité,
-- guide, parrainage, sorties tenues) sont toujours relus. Chaque boucle suit
-- l'ordre chronologique, pour que les plafonds s'appliquent à la date du fait.
CREATE OR REPLACE FUNCTION public.keys_backfill(p_since timestamptz DEFAULT NULL, p_origin text DEFAULT 'backfill')
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  -- cle1_registre
  r record;
  v_started timestamptz := clock_timestamp();
  v_since timestamptz := coalesce(p_since, '-infinity'::timestamptz);
BEGIN
  -- Annonces publiées.
  FOR r IN SELECT s.id, s.user_id, s.published_at FROM public.sits s
           WHERE s.published_at IS NOT NULL AND s.published_at >= v_since
             AND NOT EXISTS (SELECT 1 FROM public.keys_ledger l WHERE l.source_id = s.id
                             AND l.action_code IN ('premiere_annonce', 'annonce_publiee'))
           ORDER BY s.published_at, s.id LOOP
    PERFORM public.keys_sit_published(r.id, r.user_id, r.published_at, p_origin);
  END LOOP;

  -- Gardes terminées (statut completed, ou passée par completed avant l'archivage).
  FOR r IN SELECT s.id, s.user_id,
                  coalesce((SELECT min(h.changed_at) FROM public.sit_status_history h
                            WHERE h.sit_id = s.id AND h.new_status::text = 'completed'),
                           s.end_date::timestamptz, s.updated_at) AS done_at
           FROM public.sits s
           WHERE (s.status::text = 'completed'
                  OR EXISTS (SELECT 1 FROM public.sit_status_history h
                             WHERE h.sit_id = s.id AND h.new_status::text = 'completed'))
             AND EXISTS (SELECT 1 FROM public.applications a WHERE a.sit_id = s.id AND a.status::text = 'accepted')
             AND (p_since IS NULL OR s.updated_at >= v_since
                  OR EXISTS (SELECT 1 FROM public.sit_status_history h
                             WHERE h.sit_id = s.id AND h.new_status::text = 'completed' AND h.changed_at >= v_since))
           ORDER BY 3, s.id LOOP
    PERFORM public.keys_sit_completed(r.id, r.user_id, r.done_at, p_origin);
  END LOOP;

  -- Candidatures envoyées.
  FOR r IN SELECT a.id, a.sitter_id, a.created_at FROM public.applications a
           WHERE a.created_at >= v_since
             AND NOT EXISTS (SELECT 1 FROM public.keys_ledger l WHERE l.source_id = a.id AND l.action_code = 'candidature')
           ORDER BY a.created_at, a.id LOOP
    PERFORM public.keys_award(r.sitter_id, 'candidature', 'applications', r.id, r.created_at, NULL, NULL, p_origin);
  END LOOP;

  -- Candidatures suivies d'une réponse : premier message du propriétaire après
  -- la candidature, refus daté, ou confirmation de la garde pour une acceptée.
  FOR r IN SELECT x.* FROM (
             SELECT a.id, a.sit_id, a.sitter_id, a.created_at,
                    least(
                      (SELECT min(m.created_at) FROM public.conversations c
                         JOIN public.messages m ON m.conversation_id = c.id
                       WHERE c.sit_id = a.sit_id AND c.sitter_id = a.sitter_id
                         AND c.owner_id = s.user_id AND m.sender_id = s.user_id
                         AND NOT coalesce(m.is_system, false) AND m.created_at >= a.created_at),
                      CASE WHEN a.status::text = 'rejected' THEN a.declined_at END,
                      CASE WHEN a.status::text = 'accepted' THEN
                        (SELECT min(h.changed_at) FROM public.sit_status_history h
                         WHERE h.sit_id = a.sit_id AND h.new_status::text = 'confirmed' AND h.changed_at >= a.created_at) END
                    ) AS answered_at
             FROM public.applications a
             JOIN public.sits s ON s.id = a.sit_id
             WHERE (a.status::text IN ('discussing', 'accepted')
                    OR (a.status::text = 'rejected' AND a.declined_at IS NOT NULL))
               AND (p_since IS NULL OR a.created_at >= p_since - interval '30 days')
               AND NOT EXISTS (SELECT 1 FROM public.keys_ledger l WHERE l.source_id = a.id AND l.action_code = 'candidature_reponse')
           ) x
           WHERE coalesce(x.answered_at, x.created_at) >= v_since
           ORDER BY coalesce(x.answered_at, x.created_at), x.id LOOP
    PERFORM public.keys_application_answered(r.id, r.sit_id, r.sitter_id, r.created_at, r.answered_at, p_origin);
  END LOOP;

  -- Trois invitations sur une annonce : date de la troisième.
  FOR r IN SELECT y.sit_id, y.owner_id, y.created_at FROM (
             SELECT i.sit_id, i.owner_id, i.created_at,
                    row_number() OVER (PARTITION BY i.sit_id ORDER BY i.created_at, i.id) AS rn
             FROM public.sit_invitations i WHERE i.kind = 'invite') y
           WHERE y.rn = 3 AND y.created_at >= v_since
           ORDER BY y.created_at LOOP
    PERFORM public.keys_award(r.owner_id, 'invitations_3', 'sits', r.sit_id, r.created_at, r.sit_id, NULL, p_origin);
  END LOOP;

  -- Avis de garde publiés.
  FOR r IN SELECT v.id, v.reviewer_id, v.reviewee_id, v.sit_id, v.created_at FROM public.reviews v
           WHERE coalesce(v.published, false) AND v.moderation_hidden_at IS NULL AND v.sit_id IS NOT NULL
             AND coalesce(v.review_type, 'garde') = 'garde' AND v.created_at >= v_since
           ORDER BY v.created_at, v.id LOOP
    PERFORM public.keys_review_published(r.id, r.reviewer_id, r.reviewee_id, r.sit_id, r.created_at, p_origin);
  END LOOP;

  -- Besoins et offres publiés.
  FOR r IN SELECT m.id, m.user_id, m.created_at FROM public.small_missions m
           WHERE m.created_at >= v_since
             AND NOT EXISTS (SELECT 1 FROM public.keys_ledger l WHERE l.source_id = m.id AND l.action_code = 'entraide_publiee')
           ORDER BY m.created_at, m.id LOOP
    PERFORM public.keys_award(r.user_id, 'entraide_publiee', 'small_missions', r.id, r.created_at, NULL, NULL, p_origin);
  END LOOP;

  -- Coups de main réalisés.
  FOR r IN SELECT m.id, m.user_id, coalesce(m.closed_at, m.updated_at) AS done_at FROM public.small_missions m
           WHERE m.status::text = 'completed' AND coalesce(m.closed_at, m.updated_at) >= v_since
           ORDER BY 3, m.id LOOP
    PERFORM public.keys_mission_completed(r.id, r.user_id, r.done_at, p_origin);
  END LOOP;

  -- « Je peux » envoyés.
  FOR r IN SELECT x.id, x.responder_id, x.created_at FROM public.small_mission_responses x
           WHERE x.created_at >= v_since
             AND NOT EXISTS (SELECT 1 FROM public.keys_ledger l WHERE l.source_id = x.id AND l.action_code = 'je_peux')
           ORDER BY x.created_at, x.id LOOP
    PERFORM public.keys_award(r.responder_id, 'je_peux', 'small_mission_responses', r.id, r.created_at, NULL, NULL, p_origin);
  END LOOP;

  -- Sorties publiées.
  FOR r IN SELECT o.id, o.organizer_id, o.created_at FROM public.outings o
           WHERE o.hidden_at IS NULL AND o.created_at >= v_since
           ORDER BY o.created_at, o.id LOOP
    PERFORM public.keys_award(r.organizer_id, 'sortie_publiee', 'outings', r.id, r.created_at, NULL, NULL, p_origin);
  END LOOP;

  -- Sorties tenues : date passée, non annulée, 3 inscrits présents ou plus.
  FOR r IN SELECT o.id, o.organizer_id, o.starts_at FROM public.outings o
           WHERE o.status = 'open' AND o.hidden_at IS NULL AND o.cancelled_at IS NULL
             AND o.starts_at < now()
             AND (SELECT count(*) FROM public.outing_attendees t
                  WHERE t.outing_id = o.id AND t.status = 'going' AND t.user_id <> o.organizer_id) >= 3
           ORDER BY o.starts_at, o.id LOOP
    PERFORM public.keys_award(r.organizer_id, 'sortie_tenue', 'outings', r.id, r.starts_at, NULL, NULL, p_origin);
    PERFORM public.keys_award(t.user_id, 'sortie_rejointe', 'outings', r.id, r.starts_at, NULL, NULL, p_origin)
    FROM public.outing_attendees t
    WHERE t.outing_id = r.id AND t.status = 'going' AND t.user_id <> r.organizer_id;
  END LOOP;

  -- Profil complété à 60 % (date du relevé, aucune date connue avant).
  FOR r IN SELECT p.id FROM public.profiles p
           WHERE coalesce(p.profile_completion, 0) >= 60 AND p.account_status = 'active'
             AND NOT EXISTS (SELECT 1 FROM public.keys_ledger l WHERE l.user_id = p.id AND l.action_code = 'profil_60')
           ORDER BY p.created_at, p.id LOOP
    PERFORM public.keys_award(r.id, 'profil_60', 'profiles', r.id, now(), NULL, NULL, p_origin);
  END LOOP;

  -- Identité vérifiée.
  FOR r IN SELECT p.id FROM public.profiles p
           WHERE coalesce(p.identity_verified, false) AND p.account_status = 'active'
             AND NOT EXISTS (SELECT 1 FROM public.keys_ledger l WHERE l.user_id = p.id AND l.action_code = 'identite_verifiee')
           ORDER BY p.created_at, p.id LOOP
    PERFORM public.keys_award(r.id, 'identite_verifiee', 'profiles', r.id, now(), NULL, NULL, p_origin);
  END LOOP;

  -- Guide de la maison rempli (publié), une fois par logement.
  FOR r IN SELECT g.user_id, g.property_id, g.updated_at FROM public.house_guides g
           WHERE coalesce(g.published, false)
             AND NOT EXISTS (SELECT 1 FROM public.keys_ledger l WHERE l.source_id = g.property_id AND l.action_code = 'guide_maison')
           ORDER BY g.updated_at, g.id LOOP
    PERFORM public.keys_award(r.user_id, 'guide_maison', 'properties', r.property_id, r.updated_at, NULL, NULL, p_origin);
  END LOOP;

  -- Parrainage : le membre parrainé a publié une annonce ou réalisé une garde.
  FOR r IN SELECT f.referrer_id, f.referred_id,
                  coalesce((SELECT min(s.published_at) FROM public.sits s WHERE s.user_id = f.referred_id),
                           (SELECT min(h.changed_at) FROM public.applications a
                              JOIN public.sit_status_history h ON h.sit_id = a.sit_id AND h.new_status::text = 'completed'
                            WHERE a.sitter_id = f.referred_id AND a.status::text = 'accepted'),
                           now()) AS done_at
           FROM public.referrals f
           WHERE f.referrer_id IS NOT NULL AND f.referred_id IS NOT NULL
             AND (EXISTS (SELECT 1 FROM public.sits s WHERE s.user_id = f.referred_id AND s.published_at IS NOT NULL)
                  OR EXISTS (SELECT 1 FROM public.applications a
                             JOIN public.sits s ON s.id = a.sit_id
                             WHERE a.sitter_id = f.referred_id AND a.status::text = 'accepted'
                               AND s.status::text IN ('completed', 'archived')))
           ORDER BY 3 LOOP
    PERFORM public.keys_award(r.referrer_id, 'parrainage', 'referrals', r.referred_id, r.done_at, NULL, NULL, p_origin);
  END LOOP;

  RETURN jsonb_build_object(
    'origin', p_origin,
    'since', p_since,
    'lines', (SELECT count(*) FROM public.keys_ledger l WHERE l.origin = p_origin AND l.created_at >= v_started),
    'points', (SELECT coalesce(sum(l.points), 0) FROM public.keys_ledger l WHERE l.origin = p_origin AND l.created_at >= v_started),
    'duration_ms', round(extract(epoch FROM clock_timestamp() - v_started) * 1000));
END;
$function$;

CREATE OR REPLACE FUNCTION public.keys_daily()
RETURNS jsonb
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  -- cle1_registre : faits sans déclencheur et filet des 35 derniers jours.
  SELECT public.keys_backfill(now() - interval '35 days', 'daily');
$function$;

-- 9. Annulation par l'équipe (fraude) ----------------------------------------------

CREATE OR REPLACE FUNCTION public.keys_revoke(p_ledger_id uuid, p_reason text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  -- cle1_registre
  v_line public.keys_ledger%ROWTYPE;
  v_id uuid;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin'::app_role) THEN
    RAISE EXCEPTION 'Réservé à l''équipe' USING ERRCODE = '42501';
  END IF;
  IF p_reason IS NULL OR char_length(btrim(p_reason)) < 3 THEN
    RAISE EXCEPTION 'Motif obligatoire' USING ERRCODE = '22023', HINT = 'keys_reason_required';
  END IF;
  SELECT * INTO v_line FROM public.keys_ledger WHERE id = p_ledger_id AND reverses_id IS NULL;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Ligne introuvable' USING ERRCODE = 'P0002';
  END IF;
  INSERT INTO public.keys_ledger (user_id, action_code, points, source_table, source_id, group_id, occurred_at, origin, reverses_id, reason, created_by)
  VALUES (v_line.user_id, v_line.action_code, -v_line.points, v_line.source_table, v_line.source_id, v_line.group_id,
          now(), 'admin', v_line.id, btrim(p_reason), auth.uid())
  ON CONFLICT (reverses_id) WHERE reverses_id IS NOT NULL DO NOTHING
  RETURNING id INTO v_id;
  RETURN v_id;
END;
$function$;

-- 10. Lecture : le membre seul ------------------------------------------------------

CREATE OR REPLACE VIEW public.member_keys
WITH (security_invoker = true) AS
SELECT l.user_id,
       sum(l.points)::integer AS points,
       count(*) FILTER (WHERE a.is_fact AND l.reverses_id IS NULL
                         AND NOT EXISTS (SELECT 1 FROM public.keys_ledger r WHERE r.reverses_id = l.id))::integer AS confirmed_facts,
       max(l.occurred_at) AS last_event_at
FROM public.keys_ledger l
JOIN public.keys_actions a ON a.code = l.action_code
GROUP BY l.user_id;

ALTER TABLE public.keys_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.keys_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.keys_excluded_users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS keys_actions_lecture_membres ON public.keys_actions;
CREATE POLICY keys_actions_lecture_membres ON public.keys_actions
  FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS keys_actions_equipe ON public.keys_actions;
CREATE POLICY keys_actions_equipe ON public.keys_actions
  FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS keys_ledger_lecture_membre ON public.keys_ledger;
CREATE POLICY keys_ledger_lecture_membre ON public.keys_ledger
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS keys_excluded_equipe ON public.keys_excluded_users;
CREATE POLICY keys_excluded_equipe ON public.keys_excluded_users
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

REVOKE ALL ON public.keys_actions, public.keys_ledger, public.keys_excluded_users, public.member_keys FROM PUBLIC, anon, authenticated;
GRANT SELECT, UPDATE ON public.keys_actions TO authenticated;
GRANT SELECT ON public.keys_ledger TO authenticated;
GRANT SELECT, INSERT, DELETE ON public.keys_excluded_users TO authenticated;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.member_keys FROM anon, authenticated;
GRANT SELECT ON public.member_keys TO authenticated;
GRANT ALL ON public.keys_actions, public.keys_ledger, public.keys_excluded_users, public.member_keys TO service_role;

REVOKE ALL ON FUNCTION public.keys_is_excluded(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.keys_log_error(text, text, text, jsonb, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.keys_award(uuid, text, text, uuid, timestamptz, uuid, integer, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.keys_sit_published(uuid, uuid, timestamptz, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.keys_sit_completed(uuid, uuid, timestamptz, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.keys_application_answered(uuid, uuid, uuid, timestamptz, timestamptz, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.keys_review_published(uuid, uuid, uuid, uuid, timestamptz, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.keys_mission_completed(uuid, uuid, timestamptz, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.keys_on_sit() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.keys_on_application() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.keys_on_invitation() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.keys_on_review() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.keys_on_mission() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.keys_on_mission_response() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.keys_on_outing() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.keys_backfill(timestamptz, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.keys_daily() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.keys_revoke(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.keys_revoke(uuid, text) TO authenticated;

-- 11. Drapeau fermé ---------------------------------------------------------------

INSERT INTO public.feature_flags (key, enabled, description)
VALUES ('keys_enabled', false, 'Jeu « Les clés » : affichage des points, grades, quêtes et récompenses (lot CLE1, 08/12/2026). Le registre se remplit drapeau fermé.')
ON CONFLICT (key) DO NOTHING;

-- 12. Tâche quotidienne -----------------------------------------------------------

DO $$
BEGIN
  PERFORM cron.unschedule(j.jobid) FROM cron.job j WHERE j.jobname = 'keys-daily';
END $$;

SELECT cron.schedule(
  'keys-daily',
  '41 4 * * *',
  $cmd$SELECT public.run_logged_cron('keys-daily', 'SELECT public.keys_daily();', 0);$cmd$
);

-- 13. Rattrapage de l'historique ---------------------------------------------------

SELECT public.keys_backfill(NULL, 'backfill');
