-- Lot CLE4a (9 décembre 2026) : cartes à débloquer et timbres, en base.
-- Repère : cle4a_cartes.
--
-- Cadre final « Les clés » du 08/12 (sections 5, 6 et 9), GO de Jérémie du
-- 09/12 sur la maquette CLE4 et CLE5 (https://claude.ai/artifact/B5pdvc722AVhJZWzU9j5Wp).
-- Aucun écran dans ce lot. Le drapeau keys_enabled reste fermé : les vues
-- publiques ne rendent rien hors admin tant qu'il l'est.
--
-- 1. keys_cards : catalogue des 25 cartes, points de 10 à 30 réglables.
--    « La fontaine » (premier lieu partagé) et « Le carnet de balades »
--    attendent les balades (CLE5b) et les lieux : inactives ici.
-- 2. keys_member_cards : cartes gagnées, vues ou non, affichées ou non sur le
--    profil (3 au plus).
-- 3. keys_member_stamps : une ligne par commune où le membre a réalisé un fait
--    (garde, coup de main, sortie tenue ou rejointe). Position : centre de la
--    commune lu dans geocode_cache, jamais une adresse. Aucune date en lecture
--    publique.
-- 4. keys_card_conditions : conditions calculées depuis le registre et les
--    tables existantes. keys_refresh_rewards : attribution, rétroactive au
--    premier passage, puis à chaque fait du registre, à la visite et chaque
--    nuit (4 h 11 UTC). « Carte débloquée » paie une fois par carte.
-- 5. Lecture : keys_my_rewards (membre connecté), vues member_cards_public et
--    member_stamps_public (réglage show_stamps, visibilité du profil RGPD1,
--    drapeau), keys_set_profile_cards, keys_mark_cards_seen.

-- 1. Catalogue ------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.keys_cards (
  code text PRIMARY KEY,
  famille text NOT NULL CHECK (famille IN ('garder', 'recevoir', 'entraider', 'sortir', 'partager', 'constance')),
  titre text NOT NULL,
  condition_text text NOT NULL,
  points integer NOT NULL CHECK (points BETWEEN 10 AND 30),
  position integer NOT NULL,
  active boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT ALL ON public.keys_cards TO service_role;
GRANT SELECT ON public.keys_cards TO anon, authenticated;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.keys_cards FROM anon, authenticated;
ALTER TABLE public.keys_cards ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS keys_cards_read ON public.keys_cards;
CREATE POLICY keys_cards_read ON public.keys_cards FOR SELECT TO anon, authenticated USING (true);

INSERT INTO public.keys_cards (code, famille, titre, condition_text, points, position, active) VALUES
  ('cle_confiee',          'garder',    'La clé confiée',          'Première garde réalisée',                                  10,  10, true),
  ('gamelle_a_son_nom',    'garder',    'La gamelle à son nom',    'Première candidature retenue',                             10,  20, true),
  ('chien_garde',          'garder',    'Le chien gardé',          'Première garde avec un chien',                             10,  30, true),
  ('chat_garde',           'garder',    'Le chat gardé',           'Première garde avec un chat',                              10,  40, true),
  ('poules_gardees',       'garder',    'Les poules gardées',      'Première garde avec un autre animal',                      10,  50, true),
  ('maison_retrouvee',     'garder',    'La maison retrouvée',     '3 gardes réalisées',                                       20,  60, true),
  ('trois_clochers',       'garder',    'Les trois clochers',      'Des gardes dans 3 communes',                               20,  70, true),
  ('longues_vacances',     'garder',    'Les longues vacances',    'Une garde de plus de 2 semaines',                          20,  80, true),
  ('retour_maison',        'recevoir',  'Le retour à la maison',   'Première garde reçue',                                     10,  90, true),
  ('lettre_de_reponse',    'recevoir',  'La lettre de réponse',    'Chaque candidat d''une annonce a sa réponse sous 72 h',    20, 100, true),
  ('guide_de_la_maison',   'recevoir',  'Le guide de la maison',   'Guide de la maison rempli',                                10, 110, true),
  ('quatre_saisons',       'recevoir',  'Les quatre saisons',      'Une garde à chaque saison',                                30, 120, true),
  ('gardien_revenu',       'recevoir',  'Le gardien revenu',       'Un même gardien revient garder chez vous',                 30, 130, true),
  ('boite_a_outils',       'entraider', 'La boîte à outils prêtée','Premier coup de main reçu',                                10, 140, true),
  ('trajet_partage',       'entraider', 'Le trajet partagé',       'Premier trajet partagé',                                   10, 150, true),
  ('panier_partage',       'entraider', 'Le panier partagé',       '5 coups de main réalisés',                                 20, 160, true),
  ('affiche',              'sortir',    'L''affiche',              'Première sortie organisée et tenue',                       10, 170, true),
  ('cartes_du_jeudi',      'sortir',    'Les cartes du jeudi',     'Première sortie jeux',                                     10, 180, true),
  ('ballon',               'sortir',    'Le ballon',               'Première sortie sport',                                    10, 190, true),
  ('chaussures_de_marche', 'sortir',    'Les chaussures de marche','Première randonnée ou balade en groupe',                   10, 200, true),
  ('nappe',                'sortir',    'La nappe',                'Premier repas partagé',                                    10, 210, true),
  ('grande_tablee',        'sortir',    'La grande tablée',        'Une sortie à 8 participants',                              20, 220, true),
  ('laisse_et_chemin',     'partager',  'La laisse et le chemin',  'Première balade partagée',                                 10, 230, true),
  ('fontaine',             'partager',  'La fontaine',             'Premier lieu partagé',                                     10, 240, false),
  ('carnet_de_balades',    'partager',  'Le carnet de balades',    'Des balades dans 3 communes',                              20, 250, false),
  ('pot_de_confiture',     'partager',  'Le pot de confiture',     '10 mercis reçus',                                          20, 260, true),
  ('calendrier',           'constance', 'Le calendrier',           '4 semaines de quêtes d''affilée',                          20, 270, true)
ON CONFLICT (code) DO NOTHING;

-- 2. Cartes du membre -----------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.keys_member_cards (
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  card_code text NOT NULL REFERENCES public.keys_cards(code),
  earned_at timestamptz NOT NULL DEFAULT now(),
  seen_at timestamptz,
  shown_on_profile boolean NOT NULL DEFAULT false,
  origin text NOT NULL DEFAULT 'live' CHECK (origin IN ('live', 'backfill', 'daily', 'visit')),
  PRIMARY KEY (user_id, card_code)
);

GRANT ALL ON public.keys_member_cards TO service_role;
REVOKE ALL ON public.keys_member_cards FROM anon, authenticated;
GRANT SELECT ON public.keys_member_cards TO authenticated;
ALTER TABLE public.keys_member_cards ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS keys_member_cards_own ON public.keys_member_cards;
CREATE POLICY keys_member_cards_own ON public.keys_member_cards FOR SELECT TO authenticated USING (user_id = auth.uid());

-- 3. Timbres ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.keys_member_stamps (
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  commune_key text NOT NULL,
  commune text NOT NULL,
  departement_code text,
  region text NOT NULL,
  latitude numeric,
  longitude numeric,
  first_at timestamptz NOT NULL,
  seen_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, commune_key)
);

GRANT ALL ON public.keys_member_stamps TO service_role;
REVOKE ALL ON public.keys_member_stamps FROM anon, authenticated;
GRANT SELECT ON public.keys_member_stamps TO authenticated;
ALTER TABLE public.keys_member_stamps ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS keys_member_stamps_own ON public.keys_member_stamps;
CREATE POLICY keys_member_stamps_own ON public.keys_member_stamps FOR SELECT TO authenticated USING (user_id = auth.uid());

-- Clé d'une commune : minuscules, sans accents, mots séparés par une espace.
CREATE OR REPLACE FUNCTION public.keys_commune_key(p_city text)
RETURNS text
LANGUAGE sql
IMMUTABLE
SET search_path TO 'public'
AS $function$
  -- cle4a_cartes
  SELECT nullif(btrim(regexp_replace(lower(translate(coalesce(p_city, ''),
    'àâäáãåéèêëíìîïóòôöõúùûüçñÀÂÄÁÃÅÉÈÊËÍÌÎÏÓÒÔÖÕÚÙÛÜÇÑœŒæÆ',
    'aaaaaaeeeeiiiiooooouuuucnaaaaaaeeeeiiiiooooouuuucnoOaA')), '[^a-z0-9]+', ' ', 'g')), '');
$function$;

-- Département depuis un code postal (Corse et outre-mer compris).
CREATE OR REPLACE FUNCTION public.keys_dept_from_postal(p_postal text)
RETURNS text
LANGUAGE sql
IMMUTABLE
SET search_path TO 'public'
AS $function$
  -- cle4a_cartes
  SELECT CASE
    WHEN p_postal IS NULL OR btrim(p_postal) !~ '^[0-9]{5}$' THEN NULL
    WHEN left(btrim(p_postal), 2) = '20' THEN CASE WHEN btrim(p_postal) < '20200' THEN '2A' ELSE '2B' END
    WHEN left(btrim(p_postal), 2) IN ('97', '98') THEN left(btrim(p_postal), 3)
    ELSE left(btrim(p_postal), 2)
  END;
$function$;

-- Région d'un département : 13 régions de métropole (un gabarit de timbre
-- chacune), outre-mer à part.
CREATE OR REPLACE FUNCTION public.keys_region(p_dept text)
RETURNS text
LANGUAGE sql
IMMUTABLE
SET search_path TO 'public'
AS $function$
  -- cle4a_cartes
  SELECT CASE
    WHEN p_dept IS NULL THEN 'inconnue'
    WHEN p_dept IN ('01','03','07','15','26','38','42','43','63','69','73','74') THEN 'auvergne_rhone_alpes'
    WHEN p_dept IN ('21','25','39','58','70','71','89','90') THEN 'bourgogne_franche_comte'
    WHEN p_dept IN ('22','29','35','56') THEN 'bretagne'
    WHEN p_dept IN ('18','28','36','37','41','45') THEN 'centre_val_de_loire'
    WHEN p_dept IN ('2A','2B','20') THEN 'corse'
    WHEN p_dept IN ('08','10','51','52','54','55','57','67','68','88') THEN 'grand_est'
    WHEN p_dept IN ('02','59','60','62','80') THEN 'hauts_de_france'
    WHEN p_dept IN ('75','77','78','91','92','93','94','95') THEN 'ile_de_france'
    WHEN p_dept IN ('14','27','50','61','76') THEN 'normandie'
    WHEN p_dept IN ('16','17','19','23','24','33','40','47','64','79','86','87') THEN 'nouvelle_aquitaine'
    WHEN p_dept IN ('09','11','12','30','31','32','34','46','48','65','66','81','82') THEN 'occitanie'
    WHEN p_dept IN ('44','49','53','72','85') THEN 'pays_de_la_loire'
    WHEN p_dept IN ('04','05','06','13','83','84') THEN 'provence_alpes_cote_d_azur'
    WHEN p_dept ~ '^9[78][0-9]$' THEN 'outre_mer'
    ELSE 'inconnue'
  END;
$function$;

-- 4. Conditions ----------------------------------------------------------------------

-- Plus longue série de semaines d'affilée avec au moins une quête faite.
CREATE OR REPLACE FUNCTION public.keys_quest_best_streak(p_user uuid)
RETURNS integer
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  -- cle4a_cartes
  SELECT coalesce(max(n), 0)::integer FROM (
    SELECT count(*) AS n FROM (
      SELECT w, w - (row_number() OVER (ORDER BY w))::integer * 7 AS grp
      FROM (SELECT DISTINCT week_start AS w FROM public.keys_member_quests
            WHERE user_id = p_user AND status = 'done') d
    ) x GROUP BY grp
  ) y;
$function$;

CREATE OR REPLACE FUNCTION public.keys_card_conditions(p_user uuid)
RETURNS TABLE(code text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  -- cle4a_cartes
  WITH g AS (
    SELECT s.id, s.user_id AS owner_id, s.city, s.start_date, s.end_date, s.property_id, (s.user_id = p_user) AS as_owner
    FROM public.keys_ledger l JOIN public.sits s ON s.id = l.source_id
    WHERE l.user_id = p_user AND l.action_code = 'garde_realisee' AND l.reverses_id IS NULL
  ), gs AS (SELECT * FROM g WHERE NOT as_owner),
  gr AS (SELECT * FROM g WHERE as_owner),
  m AS (
    SELECT sm.id, sm.user_id AS author_id, sm.category::text AS cat, sm.mission_type::text AS kind
    FROM public.keys_ledger l JOIN public.small_missions sm ON sm.id = l.source_id
    WHERE l.user_id = p_user AND l.action_code = 'coup_de_main_realise' AND l.reverses_id IS NULL
  ),
  o AS (
    SELECT ou.id, ou.category, ou.activity, ou.reserved, l.action_code
    FROM public.keys_ledger l JOIN public.outings ou ON ou.id = l.source_id
    WHERE l.user_id = p_user AND l.action_code IN ('sortie_tenue', 'sortie_rejointe') AND l.reverses_id IS NULL
  )
  SELECT 'cle_confiee' WHERE EXISTS (SELECT 1 FROM gs)
  UNION ALL SELECT 'gamelle_a_son_nom' WHERE EXISTS (SELECT 1 FROM public.applications a WHERE a.sitter_id = p_user AND a.status::text = 'accepted')
  UNION ALL SELECT 'chien_garde' WHERE EXISTS (SELECT 1 FROM gs JOIN public.pets pe ON pe.property_id = gs.property_id WHERE pe.species::text = 'dog')
  UNION ALL SELECT 'chat_garde' WHERE EXISTS (SELECT 1 FROM gs JOIN public.pets pe ON pe.property_id = gs.property_id WHERE pe.species::text = 'cat')
  UNION ALL SELECT 'poules_gardees' WHERE EXISTS (SELECT 1 FROM gs JOIN public.pets pe ON pe.property_id = gs.property_id WHERE pe.species::text NOT IN ('dog', 'cat'))
  UNION ALL SELECT 'maison_retrouvee' WHERE (SELECT count(*) FROM gs) >= 3
  UNION ALL SELECT 'trois_clochers' WHERE (SELECT count(DISTINCT public.keys_commune_key(gs.city)) FROM gs WHERE public.keys_commune_key(gs.city) IS NOT NULL) >= 3
  UNION ALL SELECT 'longues_vacances' WHERE EXISTS (SELECT 1 FROM gs WHERE gs.end_date - gs.start_date >= 14)
  UNION ALL SELECT 'retour_maison' WHERE EXISTS (SELECT 1 FROM gr)
  UNION ALL SELECT 'lettre_de_reponse' WHERE EXISTS (
    SELECT 1 FROM public.sits s
    CROSS JOIN LATERAL (SELECT count(*) AS n FROM public.applications a WHERE a.sit_id = s.id AND a.status::text <> 'cancelled') ap
    WHERE s.user_id = p_user AND ap.n > 0
      AND (SELECT count(*) FROM public.keys_ledger l
           WHERE l.user_id = p_user AND l.action_code = 'reponse_72h' AND l.group_id = s.id AND l.reverses_id IS NULL) >= least(5, ap.n))
  UNION ALL SELECT 'guide_de_la_maison' WHERE EXISTS (SELECT 1 FROM public.keys_ledger l WHERE l.user_id = p_user AND l.action_code = 'guide_maison' AND l.reverses_id IS NULL)
  UNION ALL SELECT 'quatre_saisons' WHERE (
    SELECT count(DISTINCT CASE WHEN extract(month FROM gr.start_date) IN (12, 1, 2) THEN 1
                               WHEN extract(month FROM gr.start_date) IN (3, 4, 5) THEN 2
                               WHEN extract(month FROM gr.start_date) IN (6, 7, 8) THEN 3
                               ELSE 4 END)
    FROM gr WHERE gr.start_date IS NOT NULL) = 4
  UNION ALL SELECT 'gardien_revenu' WHERE EXISTS (
    SELECT 1 FROM gr JOIN public.applications a ON a.sit_id = gr.id AND a.status::text = 'accepted'
    GROUP BY a.sitter_id HAVING count(DISTINCT gr.id) >= 2)
  UNION ALL SELECT 'boite_a_outils' WHERE EXISTS (SELECT 1 FROM m WHERE (m.kind = 'besoin' AND m.author_id = p_user) OR (m.kind = 'offre' AND m.author_id <> p_user))
  UNION ALL SELECT 'trajet_partage' WHERE EXISTS (SELECT 1 FROM m WHERE m.cat = 'transport')
  UNION ALL SELECT 'panier_partage' WHERE (SELECT count(*) FROM m) >= 5
  UNION ALL SELECT 'affiche' WHERE EXISTS (SELECT 1 FROM o WHERE o.action_code = 'sortie_tenue')
  UNION ALL SELECT 'cartes_du_jeudi' WHERE EXISTS (SELECT 1 FROM o WHERE o.category = 'jeux')
  UNION ALL SELECT 'ballon' WHERE EXISTS (SELECT 1 FROM o WHERE o.category = 'velo')
  UNION ALL SELECT 'chaussures_de_marche' WHERE EXISTS (SELECT 1 FROM o WHERE o.category = 'balades' OR o.activity IN ('randonnee', 'marche'))
  UNION ALL SELECT 'nappe' WHERE EXISTS (SELECT 1 FROM o WHERE o.category = 'repas' OR o.activity = 'repas_partage')
  UNION ALL SELECT 'grande_tablee' WHERE EXISTS (
    SELECT 1 FROM o WHERE o.reserved + (SELECT count(*) FROM public.outing_attendees a WHERE a.outing_id = o.id AND a.status = 'going') >= 8)
  UNION ALL SELECT 'laisse_et_chemin' WHERE EXISTS (SELECT 1 FROM public.keys_ledger l WHERE l.user_id = p_user AND l.action_code = 'balade_publiee' AND l.reverses_id IS NULL)
  UNION ALL SELECT 'pot_de_confiture' WHERE (SELECT count(*) FROM public.keys_ledger l WHERE l.user_id = p_user AND l.action_code = 'merci_recu' AND l.reverses_id IS NULL) >= 10
  UNION ALL SELECT 'calendrier' WHERE public.keys_quest_best_streak(p_user) >= 4;
$function$;

-- 5. Attribution ------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.keys_refresh_rewards(p_user uuid, p_origin text DEFAULT 'live')
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  -- cle4a_cartes
  r record;
  v_new text[] := ARRAY[]::text[];
  v_stamps integer := 0;
  v_origin text := CASE WHEN p_origin IN ('live', 'backfill', 'daily', 'visit') THEN p_origin ELSE 'live' END;
  v_award_origin text := CASE WHEN p_origin IN ('backfill', 'daily') THEN p_origin ELSE 'live' END;
BEGIN
  IF p_user IS NULL OR NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = p_user) THEN
    RETURN jsonb_build_object('new_cards', '[]'::jsonb, 'new_stamps', 0);
  END IF;

  -- Cartes : une ligne par carte active remplie, une seule fois.
  FOR r IN
    SELECT c.code, c.points FROM public.keys_card_conditions(p_user) k
    JOIN public.keys_cards c ON c.code = k.code AND c.active
    WHERE NOT EXISTS (SELECT 1 FROM public.keys_member_cards mc WHERE mc.user_id = p_user AND mc.card_code = c.code)
  LOOP
    INSERT INTO public.keys_member_cards (user_id, card_code, origin, seen_at)
    VALUES (p_user, r.code, v_origin, CASE WHEN v_origin = 'backfill' THEN now() END)
    ON CONFLICT (user_id, card_code) DO NOTHING;
    IF FOUND THEN
      v_new := v_new || r.code;
      PERFORM public.keys_award(p_user, 'carte_debloquee', 'keys_cards',
        md5('keys_card:' || p_user::text || ':' || r.code)::uuid, now(), NULL, r.points, v_award_origin);
    END IF;
  END LOOP;

  -- Timbres : communes des faits réalisés, sans doublon.
  WITH f AS (
    SELECT s.city AS commune, coalesce(nullif(s.departement_code, ''), NULL) AS dept, l.occurred_at
    FROM public.keys_ledger l JOIN public.sits s ON s.id = l.source_id
    WHERE l.user_id = p_user AND l.action_code = 'garde_realisee' AND l.reverses_id IS NULL
    UNION ALL
    SELECT sm.city, public.keys_dept_from_postal(sm.postal_code), l.occurred_at
    FROM public.keys_ledger l JOIN public.small_missions sm ON sm.id = l.source_id
    WHERE l.user_id = p_user AND l.action_code = 'coup_de_main_realise' AND l.reverses_id IS NULL
    UNION ALL
    SELECT ou.city, public.keys_dept_from_postal(ou.postal_code), l.occurred_at
    FROM public.keys_ledger l JOIN public.outings ou ON ou.id = l.source_id
    WHERE l.user_id = p_user AND l.action_code IN ('sortie_tenue', 'sortie_rejointe') AND l.reverses_id IS NULL
      AND ou.place_kind <> 'online'
  ), k AS (
    SELECT DISTINCT ON (public.keys_commune_key(f.commune))
      public.keys_commune_key(f.commune) AS ckey, btrim(f.commune) AS commune, f.dept, f.occurred_at
    FROM f WHERE public.keys_commune_key(f.commune) IS NOT NULL
    ORDER BY public.keys_commune_key(f.commune), f.occurred_at
  ), ins AS (
    INSERT INTO public.keys_member_stamps (user_id, commune_key, commune, departement_code, region, latitude, longitude, first_at, seen_at)
    SELECT p_user, k.ckey, initcap(lower(k.commune)), k.dept, public.keys_region(k.dept), gc.lat, gc.lng, k.occurred_at,
           CASE WHEN v_origin = 'backfill' THEN now() END
    FROM k
    LEFT JOIN LATERAL (
      SELECT g.lat, g.lng FROM public.geocode_cache g
      WHERE public.keys_commune_key(split_part(g.city_name, ',', 1)) = k.ckey
      ORDER BY g.created_at LIMIT 1
    ) gc ON true
    ON CONFLICT (user_id, commune_key) DO NOTHING
    RETURNING 1
  )
  SELECT count(*) INTO v_stamps FROM ins;

  RETURN jsonb_build_object('new_cards', to_jsonb(v_new), 'new_stamps', v_stamps);
EXCEPTION WHEN OTHERS THEN
  PERFORM public.keys_log_error('keys_refresh_rewards', SQLSTATE, SQLERRM, jsonb_build_object('user_id', p_user, 'origin', p_origin));
  RETURN jsonb_build_object('new_cards', '[]'::jsonb, 'new_stamps', 0);
END;
$function$;

-- Chaque fait du registre relance l'attribution du membre (hors cartes, pour
-- éviter la boucle). Une erreur ici n'empêche jamais l'écriture du registre.
CREATE OR REPLACE FUNCTION public.keys_on_ledger_rewards()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  -- cle4a_cartes
  IF NEW.reverses_id IS NULL AND NEW.action_code NOT IN ('carte_debloquee', 'quete_terminee') AND NEW.origin = 'live' THEN
    BEGIN
      PERFORM public.keys_refresh_rewards(NEW.user_id, 'live');
      EXCEPTION WHEN OTHERS THEN
      PERFORM public.keys_log_error('keys_on_ledger_rewards', SQLSTATE, SQLERRM, jsonb_build_object('ledger_id', NEW.id));
    END;
  END IF;
  RETURN NULL;
END;
$function$;

DROP TRIGGER IF EXISTS trg_keys_ledger_rewards ON public.keys_ledger;
CREATE TRIGGER trg_keys_ledger_rewards AFTER INSERT ON public.keys_ledger
  FOR EACH ROW EXECUTE FUNCTION public.keys_on_ledger_rewards();

-- Passage de la nuit : membres avec un fait au registre, quêtes comprises.
CREATE OR REPLACE FUNCTION public.keys_rewards_daily()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  -- cle4a_cartes
  r record;
  n integer := 0;
BEGIN
  FOR r IN
    SELECT DISTINCT u.user_id FROM (
      SELECT l.user_id FROM public.keys_ledger l WHERE l.reverses_id IS NULL
      UNION SELECT q.user_id FROM public.keys_member_quests q WHERE q.status = 'done'
      UNION SELECT a.sitter_id FROM public.applications a WHERE a.status::text = 'accepted'
    ) u
  LOOP
    PERFORM public.keys_refresh_rewards(r.user_id, 'daily');
    n := n + 1;
  END LOOP;
  RETURN n;
END;
$function$;

-- 6. Lecture -------------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.keys_rewards_open_for(p_viewer uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  -- cle4a_cartes
  SELECT EXISTS (SELECT 1 FROM public.feature_flags f WHERE f.key = 'keys_enabled' AND f.enabled)
      OR (p_viewer IS NOT NULL AND public.has_role(p_viewer, 'admin'));
$function$;

-- Le membre connecté : catalogue avec ses cartes, ses timbres, nouveautés.
CREATE OR REPLACE FUNCTION public.keys_my_rewards()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  -- cle4a_cartes
  v_user uuid := auth.uid();
BEGIN
  IF v_user IS NULL OR NOT public.keys_rewards_open_for(v_user) THEN
    RETURN NULL;
  END IF;
  PERFORM public.keys_refresh_rewards(v_user, 'visit');
  RETURN jsonb_build_object(
    'cards', coalesce((
      SELECT jsonb_agg(jsonb_build_object(
        'code', c.code, 'famille', c.famille, 'titre', c.titre, 'condition', c.condition_text,
        'points', c.points, 'earned', mc.card_code IS NOT NULL, 'earned_at', mc.earned_at,
        'new', mc.card_code IS NOT NULL AND mc.seen_at IS NULL, 'shown', coalesce(mc.shown_on_profile, false))
        ORDER BY c.position)
      FROM public.keys_cards c
      LEFT JOIN public.keys_member_cards mc ON mc.card_code = c.code AND mc.user_id = v_user
      WHERE c.active OR mc.card_code IS NOT NULL), '[]'::jsonb),
    'stamps', coalesce((
      SELECT jsonb_agg(jsonb_build_object(
        'commune', s.commune, 'region', s.region, 'lat', s.latitude, 'lng', s.longitude, 'new', s.seen_at IS NULL)
        ORDER BY s.first_at)
      FROM public.keys_member_stamps s WHERE s.user_id = v_user), '[]'::jsonb),
    'show_stamps', coalesce((SELECT ks.show_stamps FROM public.keys_member_settings ks WHERE ks.user_id = v_user), true));
END;
$function$;

-- Cartes vues (efface le moment « carte gagnée ») et timbres vus.
CREATE OR REPLACE FUNCTION public.keys_mark_rewards_seen()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  -- cle4a_cartes
  v_user uuid := auth.uid();
  n integer := 0;
  m integer := 0;
BEGIN
  IF v_user IS NULL THEN
    RETURN 0;
  END IF;
  UPDATE public.keys_member_cards SET seen_at = now() WHERE user_id = v_user AND seen_at IS NULL;
  GET DIAGNOSTICS n = ROW_COUNT;
  UPDATE public.keys_member_stamps SET seen_at = now() WHERE user_id = v_user AND seen_at IS NULL;
  GET DIAGNOSTICS m = ROW_COUNT;
  RETURN n + m;
END;
$function$;

-- Trois cartes gagnées au plus sur le profil, au choix du membre.
CREATE OR REPLACE FUNCTION public.keys_set_profile_cards(p_codes text[])
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  -- cle4a_cartes
  v_user uuid := auth.uid();
  v_codes text[] := (SELECT coalesce(array_agg(DISTINCT c), ARRAY[]::text[]) FROM unnest(coalesce(p_codes, ARRAY[]::text[])) c);
  n integer := 0;
BEGIN
  IF v_user IS NULL THEN
    RAISE EXCEPTION 'KEYS_NOT_SIGNED_IN' USING ERRCODE = 'P0001';
  END IF;
  IF cardinality(v_codes) > 3 THEN
    RAISE EXCEPTION 'KEYS_PROFILE_CARDS_MAX_3' USING ERRCODE = 'P0001';
  END IF;
  UPDATE public.keys_member_cards SET shown_on_profile = (card_code = ANY (v_codes)) WHERE user_id = v_user;
  SELECT count(*) INTO n FROM public.keys_member_cards WHERE user_id = v_user AND shown_on_profile;
  RETURN n;
END;
$function$;

-- Profil public : cartes choisies (titre seul), timbres (commune et région,
-- jamais de date), selon le réglage, la visibilité du profil et le drapeau.
CREATE OR REPLACE VIEW public.member_cards_public AS
SELECT mc.user_id, c.code AS card_code, c.titre, c.famille, c.position
FROM public.keys_member_cards mc
JOIN public.keys_cards c ON c.code = mc.card_code
JOIN public.profiles p ON p.id = mc.user_id AND p.account_status = 'active'
LEFT JOIN public.notification_preferences np ON np.user_id = mc.user_id
WHERE mc.shown_on_profile
  AND public.profile_visible_to_viewer(mc.user_id, np.profile_visibility)
  AND public.keys_rewards_open_for(auth.uid());

CREATE OR REPLACE VIEW public.member_stamps_public AS
SELECT s.user_id, s.commune, s.region, round(s.latitude, 2) AS latitude, round(s.longitude, 2) AS longitude
FROM public.keys_member_stamps s
JOIN public.profiles p ON p.id = s.user_id AND p.account_status = 'active'
LEFT JOIN public.notification_preferences np ON np.user_id = s.user_id
LEFT JOIN public.keys_member_settings ks ON ks.user_id = s.user_id
WHERE coalesce(ks.show_stamps, true)
  AND public.profile_visible_to_viewer(s.user_id, np.profile_visibility)
  AND public.keys_rewards_open_for(auth.uid());

COMMENT ON VIEW public.member_stamps_public IS 'cle4a_cartes : timbres publics, commune et région, aucune date.';

REVOKE ALL ON public.member_cards_public FROM PUBLIC;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.member_cards_public FROM anon, authenticated;
GRANT SELECT ON public.member_cards_public TO anon, authenticated;
GRANT ALL ON public.member_cards_public TO service_role;
REVOKE ALL ON public.member_stamps_public FROM PUBLIC;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.member_stamps_public FROM anon, authenticated;
GRANT SELECT ON public.member_stamps_public TO anon, authenticated;
GRANT ALL ON public.member_stamps_public TO service_role;

-- 7. Droits des fonctions -------------------------------------------------------------------

REVOKE ALL ON FUNCTION public.keys_commune_key(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.keys_commune_key(text) TO anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.keys_dept_from_postal(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.keys_dept_from_postal(text) TO anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.keys_region(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.keys_region(text) TO anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.keys_rewards_open_for(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.keys_rewards_open_for(uuid) TO anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.keys_quest_best_streak(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.keys_quest_best_streak(uuid) TO service_role;
REVOKE ALL ON FUNCTION public.keys_card_conditions(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.keys_card_conditions(uuid) TO service_role;
REVOKE ALL ON FUNCTION public.keys_refresh_rewards(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.keys_refresh_rewards(uuid, text) TO service_role;
REVOKE ALL ON FUNCTION public.keys_on_ledger_rewards() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.keys_rewards_daily() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.keys_rewards_daily() TO service_role;
REVOKE ALL ON FUNCTION public.keys_my_rewards() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.keys_my_rewards() TO authenticated;
REVOKE ALL ON FUNCTION public.keys_mark_rewards_seen() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.keys_mark_rewards_seen() TO authenticated;
REVOKE ALL ON FUNCTION public.keys_set_profile_cards(text[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.keys_set_profile_cards(text[]) TO authenticated;

-- 8. Rattrapage de l'historique et tâche de la nuit ---------------------------------------------

DO $$
DECLARE
  r record;
BEGIN
  FOR r IN
    SELECT DISTINCT u.user_id FROM (
      SELECT l.user_id FROM public.keys_ledger l WHERE l.reverses_id IS NULL
      UNION SELECT q.user_id FROM public.keys_member_quests q WHERE q.status = 'done'
      UNION SELECT a.sitter_id FROM public.applications a WHERE a.status::text = 'accepted'
    ) u
  LOOP
    PERFORM public.keys_refresh_rewards(r.user_id, 'backfill');
  END LOOP;
END $$;

DO $$
BEGIN
  PERFORM cron.unschedule(j.jobid) FROM cron.job j WHERE j.jobname = 'keys-rewards-daily';
END $$;

SELECT cron.schedule(
  'keys-rewards-daily',
  '11 4 * * *',
  $cmd$SELECT public.run_logged_cron('keys-rewards-daily', 'SELECT public.keys_rewards_daily();', 0);$cmd$
);