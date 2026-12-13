-- Lot CLE11 (13/12/2026, maquette « Proposition CLE11 (13/12) » du canevas
-- https://claude.ai/artifact/HPTAbXTZHBwaj1A5VYftdR, « ok go » de Jérémie).
-- Repère : cle11_menagerie_balades.
--
-- 1. Une seule échelle de grades, gardien comme propriétaire (base du
--    13/12/2026 : 215 « Visage connu », dont 209 sans aucun geste confirmé,
--    montés par le profil, l'identité ou la première annonce ; retours de
--    Jérémie : « pour devenir Visage connu il faudra déjà faire une première
--    garde », « Pilier dès une garde, c'est trop facile », les propriétaires
--    font aussi balades, sorties et coups de main). Chaque clé demande des
--    points et des gestes confirmés (garde notée par l'autre membre, coup de
--    main réalisé, sortie tenue, balade publiée) : Visage connu 50 points et
--    1 geste ; Figure du quartier 150 points, 3 gestes, 4 semaines actives ;
--    Pilier 400 points, 6 gestes dont 2 gardes ; Légende 1 000 points,
--    12 gestes dont 5 gardes, 2 familles ; Maire de cœur 2 000 points,
--    25 gestes dont 10 gardes, 3 familles. Le cinquième paramètre de
--    keys_grade_level (nom p_owner_sits gardé, PostgreSQL ne renomme pas un
--    paramètre) porte désormais les gardes confirmées, chez soi ou ailleurs ;
--    keys_grade_stats.owner_sits aussi. sitter_level et owner_level valent le
--    même niveau. Drapeau keys_enabled fermé : notified_level suit en silence
--    (CLE7), aucune notification de grade ; un membre qui redescend ne reçoit
--    rien. Drapeau keys_enabled fermé : notified_level suit en
--    silence (CLE7), aucune notification de grade.
-- 2. Ménagerie : keys_my_menagerie_base gagne trois records (farthest :
--    distance entre le point du profil du gardien et celui du propriétaire ;
--    species_mix : le plus d'espèces en une garde ; loyal : le plus de gardes
--    chez un même propriétaire). La fonction d'appel keys_my_menagerie garde sa
--    vitrine et ajoute farthest pour un fondateur, lu sur ses timbres.
-- 3. Balade en fin de garde : walk_sit_context(garde) pour le gardien accepté
--    (chien gardé, guide de la commune, trois balades publiées les plus proches
--    du logement, balades déjà remerciées) ; walk_thank_from_sit(balade, garde)
--    reprend walk_thank et prévient le propriétaire ; déclencheur
--    trg_walks_notify_sit_owner : le propriétaire est prévenu quand le gardien
--    envoie une balade née de sa garde, puis quand elle est publiée.
-- Rejouable.

CREATE OR REPLACE FUNCTION public.keys_grade_level(
  p_points integer, p_facts integer, p_families integer,
  p_published boolean, p_owner_sits integer, p_returning boolean, p_weeks integer)
RETURNS TABLE (sitter_level integer, owner_level integer, level integer)
LANGUAGE sql
IMMUTABLE
SET search_path TO 'public'
AS $function$
  -- cle11_menagerie_balades : une seule échelle ; p_owner_sits = gardes confirmées, chez soi ou ailleurs
  WITH s AS (
    SELECT
      CASE
        WHEN p_points >= 2000 AND p_facts >= 25 AND p_owner_sits >= 10 AND p_families >= 3 THEN 6
        WHEN p_points >= 1000 AND p_facts >= 12 AND p_owner_sits >= 5 AND p_families >= 2 THEN 5
        WHEN p_points >= 400 AND p_facts >= 6 AND p_owner_sits >= 2 THEN 4
        WHEN p_points >= 150 AND p_facts >= 3 AND p_weeks >= 4 THEN 3
        WHEN p_points >= 50 AND p_facts >= 1 THEN 2
        ELSE 1
      END AS lv
  )
  SELECT lv, lv, lv FROM s;
$function$;

REVOKE ALL ON FUNCTION public.keys_grade_level(integer, integer, integer, boolean, integer, boolean, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.keys_grade_level(integer, integer, integer, boolean, integer, boolean, integer) TO anon, authenticated;
COMMENT ON FUNCTION public.keys_grade_level(integer, integer, integer, boolean, integer, boolean, integer) IS 'cle11_menagerie_balades : une seule échelle, points et gestes confirmés ; le cinquième paramètre porte les gardes confirmées.';

CREATE OR REPLACE VIEW public.keys_grade_stats AS
 -- cle11_menagerie_balades : owner_sits = gardes confirmées, chez soi ou ailleurs
 WITH live AS (
         SELECT l.user_id,
            l.action_code,
            l.source_id
           FROM keys_ledger l
          WHERE ((l.reverses_id IS NULL) AND (NOT (EXISTS ( SELECT 1
                   FROM keys_ledger r
                  WHERE (r.reverses_id = l.id)))))
        ), pts AS (
         SELECT l.user_id,
            (sum(l.points))::integer AS points
           FROM keys_ledger l
          GROUP BY l.user_id
        ), facts AS (
         SELECT f.user_id,
            f.action_code,
            f.source_id
           FROM live f
          WHERE ((f.action_code = ANY (ARRAY['coup_de_main_realise'::text, 'sortie_tenue'::text, 'balade_publiee'::text])) OR ((f.action_code = 'garde_realisee'::text) AND (EXISTS ( SELECT 1
                   FROM reviews v
                  WHERE ((v.sit_id = f.source_id) AND (v.reviewee_id = f.user_id) AND (v.reviewer_id <> f.user_id) AND COALESCE(v.published, false) AND (v.moderation_hidden_at IS NULL) AND (COALESCE(v.review_type, 'garde'::text) = 'garde'::text))))))
        ), fact_agg AS (
         SELECT f.user_id,
            (count(*))::integer AS facts,
            (count(DISTINCT
                CASE f.action_code
                    WHEN 'garde_realisee'::text THEN 'garde'::text
                    WHEN 'coup_de_main_realise'::text THEN 'entraide'::text
                    ELSE 'sorties'::text
                END))::integer AS families
           FROM facts f
          GROUP BY f.user_id
        ), owner_sits AS (
         SELECT f.user_id,
            f.source_id AS sit_id
           FROM (facts f
             JOIN sits s ON (((s.id = f.source_id) AND (s.user_id = f.user_id))))
          WHERE (f.action_code = 'garde_realisee'::text)
        ), owner_agg AS (
         SELECT o.user_id,
            (count(*))::integer AS owner_sits
           FROM owner_sits o
          GROUP BY o.user_id
        ), gardes_agg AS (
         SELECT f.user_id,
            (count(*))::integer AS gardes
           FROM facts f
          WHERE (f.action_code = 'garde_realisee'::text)
          GROUP BY f.user_id
        ), returning_sitter AS (
         SELECT DISTINCT x.user_id
           FROM ( SELECT o.user_id,
                    a.sitter_id,
                    count(DISTINCT o.sit_id) AS n
                   FROM (owner_sits o
                     JOIN applications a ON (((a.sit_id = o.sit_id) AND ((a.status)::text = 'accepted'::text))))
                  GROUP BY o.user_id, a.sitter_id) x
          WHERE (x.n >= 2)
        ), weeks AS (
         SELECT l.user_id,
            (count(DISTINCT date_trunc('week'::text, (l.occurred_at AT TIME ZONE 'Europe/Paris'::text))))::integer AS active_weeks
           FROM keys_ledger l
          WHERE ((l.reverses_id IS NULL) AND (NOT (EXISTS ( SELECT 1
                   FROM keys_ledger r
                  WHERE (r.reverses_id = l.id)))))
          GROUP BY l.user_id
        ), base AS (
         SELECT p.user_id,
            p.points,
            COALESCE(fa.facts, 0) AS facts,
            COALESCE(fa.families, 0) AS families,
            (EXISTS ( SELECT 1
                   FROM sits s
                  WHERE ((s.user_id = p.user_id) AND (s.published_at IS NOT NULL)))) AS published,
            COALESCE(ga.gardes, 0) AS owner_sits,
            (rs.user_id IS NOT NULL) AS returning_sitter,
            COALESCE(w.active_weeks, 0) AS active_weeks
           FROM ((((pts p
             LEFT JOIN fact_agg fa ON ((fa.user_id = p.user_id)))
             LEFT JOIN gardes_agg ga ON ((ga.user_id = p.user_id)))
             LEFT JOIN returning_sitter rs ON ((rs.user_id = p.user_id)))
             LEFT JOIN weeks w ON ((w.user_id = p.user_id)))
        )
 SELECT b.user_id,
    b.points,
    b.facts,
    b.families,
    b.published,
    b.owner_sits,
    b.returning_sitter,
    g.sitter_level,
    g.owner_level,
    g.level,
    b.active_weeks
   FROM (base b
     CROSS JOIN LATERAL keys_grade_level(b.points, b.facts, b.families, b.published, b.owner_sits, b.returning_sitter, b.active_weeks) g(sitter_level, owner_level, level))
  WHERE (NOT (EXISTS ( SELECT 1
           FROM keys_vitrine kv
          WHERE (kv.user_id = b.user_id))))
UNION ALL
 SELECT v.user_id,
    v.points,
    v.facts,
    v.families,
    true AS published,
    v.gardes AS owner_sits,
    false AS returning_sitter,
    g.sitter_level,
    g.owner_level,
    g.level,
    v.active_weeks
   FROM (keys_vitrine v
     CROSS JOIN LATERAL keys_grade_level(v.points, v.facts, v.families, true, v.gardes, false, v.active_weeks) g(sitter_level, owner_level, level));
REVOKE ALL ON TABLE public.keys_grade_stats FROM PUBLIC, anon, authenticated;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON TABLE public.keys_grade_stats FROM anon, authenticated;
GRANT ALL ON TABLE public.keys_grade_stats TO service_role;

CREATE OR REPLACE FUNCTION public.keys_my_menagerie_base()
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  -- cle4c_menagerie, puis cle11_menagerie_balades (records : la plus loin, le plus d'espèces, la famille fidèle)
  WITH me AS (SELECT auth.uid() AS id),
  g AS (
    SELECT s.id, s.city, s.start_date, s.end_date, s.user_id AS owner_id,
           greatest(1, coalesce(s.end_date - s.start_date + 1, 1)) AS days
    FROM public.keys_ledger l JOIN public.sits s ON s.id = l.source_id, me
    WHERE l.user_id = me.id AND l.action_code = 'garde_realisee' AND l.reverses_id IS NULL AND s.user_id <> me.id
  ),
  a AS (SELECT sp.* FROM public.sit_pet_snapshots sp JOIN g ON g.id = sp.sit_id),
  longest AS (
    SELECT g.days, g.city, (SELECT array_agg(x.name ORDER BY x.name) FROM (SELECT name FROM a WHERE a.sit_id = g.id AND name IS NOT NULL LIMIT 3) x) AS names
    FROM g ORDER BY g.days DESC, g.start_date LIMIT 1
  ),
  tribe AS (
    SELECT g.city, count(a.pet_id) AS n,
           (SELECT jsonb_object_agg(y.species, y.c) FROM (SELECT species, count(*) AS c FROM a a2 WHERE a2.sit_id = g.id GROUP BY species) y) AS by_species
    FROM g JOIN a ON a.sit_id = g.id GROUP BY g.id, g.city ORDER BY count(a.pet_id) DESC, min(g.start_date) LIMIT 1
  ),
  first_g AS (
    SELECT g.start_date, g.city,
           (SELECT jsonb_build_object('name', a.name, 'species', a.species, 'breed', a.breed) FROM a WHERE a.sit_id = g.id ORDER BY a.name NULLS LAST LIMIT 1) AS pet
    FROM g ORDER BY g.start_date NULLS LAST LIMIT 1
  ),
  far AS (
    SELECT round(public.haversine_km(mp.latitude, mp.longitude, op.latitude, op.longitude))::integer AS km, g.city
    FROM g JOIN public.profiles op ON op.id = g.owner_id, public.profiles mp, me
    WHERE mp.id = me.id AND mp.latitude IS NOT NULL AND mp.longitude IS NOT NULL AND op.latitude IS NOT NULL AND op.longitude IS NOT NULL
    ORDER BY 1 DESC, g.start_date LIMIT 1
  ),
  mix AS (
    SELECT g.city, count(DISTINCT a.species) AS n, to_jsonb(array_agg(DISTINCT a.species)) AS species
    FROM g JOIN a ON a.sit_id = g.id
    GROUP BY g.id, g.city, g.start_date
    HAVING count(DISTINCT a.species) >= 2
    ORDER BY count(DISTINCT a.species) DESC, g.start_date LIMIT 1
  ),
  loyal AS (
    SELECT count(*) AS n, max(op.first_name) AS first_name, max(g.city) AS city
    FROM g JOIN public.profiles op ON op.id = g.owner_id
    GROUP BY g.owner_id
    HAVING count(*) >= 2
    ORDER BY count(*) DESC, min(g.start_date) LIMIT 1
  ),
  og AS (
    SELECT s.id, greatest(1, coalesce(s.end_date - s.start_date + 1, 1)) AS days
    FROM public.keys_ledger l JOIN public.sits s ON s.id = l.source_id, me
    WHERE l.user_id = me.id AND l.action_code = 'garde_realisee' AND l.reverses_id IS NULL AND s.user_id = me.id
  ),
  owner_pets AS (
    SELECT sp.pet_id, max(sp.name) AS name, max(sp.species) AS species,
           count(DISTINCT ap.sitter_id) AS sitters, count(DISTINCT og.id) AS gardes,
           (SELECT sum(og2.days) FROM og og2 WHERE og2.id IN (SELECT sp2.sit_id FROM public.sit_pet_snapshots sp2 WHERE sp2.pet_id = sp.pet_id)) AS days
    FROM og JOIN public.sit_pet_snapshots sp ON sp.sit_id = og.id
    LEFT JOIN public.applications ap ON ap.sit_id = og.id AND ap.status::text = 'accepted'
    GROUP BY sp.pet_id
  )
  SELECT CASE WHEN (SELECT id FROM me) IS NULL OR NOT public.keys_rewards_open_for((SELECT id FROM me)) THEN NULL ELSE jsonb_build_object(
    'sitter', CASE WHEN NOT EXISTS (SELECT 1 FROM g) THEN NULL ELSE jsonb_build_object(
      'animals', (SELECT count(DISTINCT pet_id) FROM a),
      'by_species', coalesce((SELECT jsonb_object_agg(species, c) FROM (SELECT species, count(DISTINCT pet_id) AS c FROM a GROUP BY species) x), '{}'::jsonb),
      'breeds', (SELECT count(DISTINCT lower(breed)) FROM a WHERE breed IS NOT NULL),
      'days', (SELECT coalesce(sum(days), 0) FROM g),
      'gardes', (SELECT count(*) FROM g),
      'communes', (SELECT count(DISTINCT public.keys_commune_key(city)) FROM g WHERE public.keys_commune_key(city) IS NOT NULL),
      'since', (SELECT min(start_date) FROM g),
      'longest', (SELECT jsonb_build_object('days', days, 'city', city, 'names', coalesce(to_jsonb(names), '[]'::jsonb)) FROM longest),
      'tribe', (SELECT jsonb_build_object('count', n, 'city', city, 'by_species', by_species) FROM tribe WHERE n >= 2),
      'first', (SELECT jsonb_build_object('date', start_date, 'city', city, 'pet', pet) FROM first_g),
      'farthest', (SELECT jsonb_build_object('km', km, 'city', city) FROM far WHERE km >= 1),
      'species_mix', (SELECT jsonb_build_object('count', n, 'city', city, 'species', species) FROM mix),
      'loyal', (SELECT jsonb_build_object('count', n, 'first_name', first_name, 'city', city) FROM loyal)) END,
    'owner', CASE WHEN NOT EXISTS (SELECT 1 FROM owner_pets) THEN NULL ELSE jsonb_build_object(
      'pets', (SELECT jsonb_agg(jsonb_build_object('name', name, 'species', species, 'sitters', sitters, 'days', days, 'gardes', gardes) ORDER BY days DESC NULLS LAST) FROM owner_pets)) END,
    'show_menagerie', coalesce((SELECT ks.show_menagerie FROM public.keys_member_settings ks, me WHERE ks.user_id = me.id), true)) END;
$function$;
REVOKE ALL ON FUNCTION public.keys_my_menagerie_base() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.keys_my_menagerie_base() TO service_role;

CREATE OR REPLACE FUNCTION public.keys_my_menagerie()
RETURNS jsonb
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  -- cle8_vitrine_fondateurs : la vitrine d'un fondateur, sinon le calcul de 0217
  -- cle11_menagerie_balades : la vitrine gagne « la plus loin », lue sur ses timbres
  SELECT CASE
    WHEN v.user_id IS NULL THEN public.keys_my_menagerie_base()
    WHEN NOT public.keys_rewards_open_for(me.uid) THEN NULL
    ELSE jsonb_build_object(
      'sitter', jsonb_build_object(
        'animals', (SELECT coalesce(sum((a->>'n')::int), 0) FROM jsonb_array_elements(v.animals) a),
        'by_species', coalesce((SELECT jsonb_object_agg(y.sp, y.c) FROM (SELECT a->>'species' AS sp, sum((a->>'n')::int) AS c FROM jsonb_array_elements(v.animals) a GROUP BY 1) y), '{}'::jsonb),
        'breeds', (SELECT count(DISTINCT lower(a->>'breed')) FROM jsonb_array_elements(v.animals) a WHERE a->>'breed' IS NOT NULL),
        'days', v.days,
        'gardes', v.gardes,
        'communes', v.communes,
        'since', v.since,
        'longest', v.longest,
        'tribe', v.tribe,
        'first', v.first,
        'farthest', (SELECT jsonb_build_object('km', round(public.haversine_km(p.latitude, p.longitude, st.latitude, st.longitude))::integer, 'city', st.commune)
                     FROM public.keys_member_stamps st JOIN public.profiles p ON p.id = me.uid
                     WHERE st.user_id = me.uid AND st.latitude IS NOT NULL AND p.latitude IS NOT NULL
                     ORDER BY public.haversine_km(p.latitude, p.longitude, st.latitude, st.longitude) DESC LIMIT 1)),
      'owner', NULL,
      'show_menagerie', coalesce((SELECT ks.show_menagerie FROM public.keys_member_settings ks WHERE ks.user_id = me.uid), true))
  END
  FROM (SELECT auth.uid() AS uid) me
  LEFT JOIN public.keys_vitrine v ON v.user_id = me.uid;
$function$;
REVOKE ALL ON FUNCTION public.keys_my_menagerie() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.keys_my_menagerie() TO authenticated, service_role;
COMMENT ON FUNCTION public.keys_my_menagerie() IS 'cle11_menagerie_balades : ménagerie du membre connecté (records ajoutés), vitrine pour les fondateurs.';

ALTER TABLE public.walk_thanks ADD COLUMN IF NOT EXISTS sit_id uuid REFERENCES public.sits(id) ON DELETE SET NULL;
COMMENT ON COLUMN public.walk_thanks.sit_id IS 'cle11_menagerie_balades : garde pendant laquelle le gardien a fait la balade remerciée.';

CREATE OR REPLACE FUNCTION public.walk_sit_context(p_sit uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  -- cle11_menagerie_balades
  v_user uuid := auth.uid();
  v_sit record;
  v_guide text;
BEGIN
  IF v_user IS NULL THEN
    RETURN NULL;
  END IF;
  SELECT s.id, s.city, s.property_id, s.user_id AS owner_id, op.latitude AS lat, op.longitude AS lng, op.city AS owner_city
    INTO v_sit
  FROM public.sits s JOIN public.profiles op ON op.id = s.user_id
  WHERE s.id = p_sit
    AND s.status::text IN ('in_progress', 'completed', 'archived')
    AND EXISTS (SELECT 1 FROM public.applications a WHERE a.sit_id = s.id AND a.sitter_id = v_user AND a.status::text = 'accepted');
  IF v_sit.id IS NULL THEN
    RETURN NULL;
  END IF;
  v_guide := public.walk_guide_for(coalesce(nullif(btrim(v_sit.city), ''), v_sit.owner_city), v_sit.lat, v_sit.lng);
  RETURN jsonb_build_object(
    'has_dog', EXISTS (SELECT 1 FROM public.sit_pet_snapshots sp WHERE sp.sit_id = p_sit AND sp.species = 'dog')
               OR (NOT EXISTS (SELECT 1 FROM public.sit_pet_snapshots sp WHERE sp.sit_id = p_sit)
                   AND EXISTS (SELECT 1 FROM public.pets pe WHERE pe.property_id = v_sit.property_id AND pe.species::text = 'dog')),
    'dog_names', coalesce((SELECT to_jsonb(array_agg(x.name ORDER BY x.name)) FROM (
        SELECT DISTINCT sp.name FROM public.sit_pet_snapshots sp WHERE sp.sit_id = p_sit AND sp.species = 'dog' AND sp.name IS NOT NULL
        UNION SELECT DISTINCT nullif(btrim(pe.name), '') FROM public.pets pe
          WHERE pe.property_id = v_sit.property_id AND pe.species::text = 'dog' AND nullif(btrim(pe.name), '') IS NOT NULL
            AND NOT EXISTS (SELECT 1 FROM public.sit_pet_snapshots sp WHERE sp.sit_id = p_sit)) x), '[]'::jsonb),
    'owner_first_name', (SELECT p.first_name FROM public.profiles p WHERE p.id = v_sit.owner_id),
    'guide_slug', v_guide,
    'guide_city', (SELECT g.city FROM public.city_guides g WHERE g.slug = v_guide LIMIT 1),
    'walks', coalesce((SELECT jsonb_agg(x.j ORDER BY x.km NULLS LAST, x.thanks DESC) FROM (
        SELECT jsonb_build_object('id', w.id, 'slug', w.slug, 'guide_slug', w.guide_slug, 'name', coalesce(w.name, w.start_label),
          'city', w.city, 'duration_min', w.duration_min, 'shape', w.shape, 'water', w.water, 'shade', w.shade,
          'thanked', EXISTS (SELECT 1 FROM public.walk_thanks t WHERE t.walk_id = w.id AND t.user_id = v_user),
          'own', w.author_id = v_user) AS j,
          CASE WHEN v_sit.lat IS NOT NULL THEN public.haversine_km(w.start_lat, w.start_lng, v_sit.lat, v_sit.lng) END AS km,
          w.thanks_count AS thanks
        FROM public.walks w
        WHERE w.status = 'publiee' AND w.slug IS NOT NULL AND w.guide_slug IS NOT NULL AND v_guide IS NOT NULL
          AND (w.guide_slug = v_guide OR (v_sit.lat IS NOT NULL AND public.haversine_km(w.start_lat, w.start_lng, v_sit.lat, v_sit.lng) <= 15))
        ORDER BY 2 NULLS LAST, w.thanks_count DESC LIMIT 3) x), '[]'::jsonb));
END;
$function$;
REVOKE ALL ON FUNCTION public.walk_sit_context(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.walk_sit_context(uuid) TO authenticated, service_role;
COMMENT ON FUNCTION public.walk_sit_context(uuid) IS 'cle11_menagerie_balades : chien gardé, guide et trois balades proches, pour le gardien accepté d''une garde commencée ou passée.';

CREATE OR REPLACE FUNCTION public.walk_thank_from_sit(p_walk uuid, p_sit uuid)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  -- cle11_menagerie_balades
  v_user uuid := auth.uid();
  v_owner uuid;
  v_count integer;
  v_was boolean;
  v_name text;
  v_link text;
  v_sitter text;
BEGIN
  IF v_user IS NULL THEN
    RAISE EXCEPTION 'WALK_NOT_SIGNED_IN' USING ERRCODE = 'P0001';
  END IF;
  SELECT s.user_id INTO v_owner FROM public.sits s
  WHERE s.id = p_sit AND s.status::text IN ('in_progress', 'completed', 'archived')
    AND EXISTS (SELECT 1 FROM public.applications a WHERE a.sit_id = s.id AND a.sitter_id = v_user AND a.status::text = 'accepted');
  IF v_owner IS NULL THEN
    RAISE EXCEPTION 'WALK_SIT_NOT_YOURS' USING ERRCODE = 'P0001';
  END IF;
  v_was := EXISTS (SELECT 1 FROM public.walk_thanks t WHERE t.walk_id = p_walk AND t.user_id = v_user);
  v_count := public.walk_thank(p_walk);
  IF NOT v_was THEN
    UPDATE public.walk_thanks t SET sit_id = p_sit WHERE t.walk_id = p_walk AND t.user_id = v_user AND t.sit_id IS NULL;
    IF v_owner <> v_user THEN
      SELECT coalesce(w.name, w.start_label), '/guides/' || w.guide_slug || '/balades/' || w.slug INTO v_name, v_link
      FROM public.walks w WHERE w.id = p_walk;
      SELECT coalesce(nullif(btrim(p.first_name), ''), 'Votre gardien') INTO v_sitter FROM public.profiles p WHERE p.id = v_user;
      INSERT INTO public.notifications (user_id, type, title, body, link)
      VALUES (v_owner, 'walk_sit', v_sitter || ' a aimé une balade pendant votre garde', v_name, v_link);
    END IF;
  END IF;
  RETURN v_count;
END;
$function$;
REVOKE ALL ON FUNCTION public.walk_thank_from_sit(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.walk_thank_from_sit(uuid, uuid) TO authenticated, service_role;
COMMENT ON FUNCTION public.walk_thank_from_sit(uuid, uuid) IS 'cle11_menagerie_balades : merci d''une balade par le gardien d''une garde, propriétaire prévenu une fois.';

CREATE OR REPLACE FUNCTION public.walks_notify_sit_owner()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  -- cle11_menagerie_balades
  v_owner uuid;
  v_sitter text;
  v_name text;
BEGIN
  IF NEW.kind <> 'membre' OR NEW.source_sit_id IS NULL THEN
    RETURN NEW;
  END IF;
  IF TG_OP = 'UPDATE' AND NEW.status IS NOT DISTINCT FROM OLD.status THEN
    RETURN NEW;
  END IF;
  BEGIN
    SELECT s.user_id INTO v_owner FROM public.sits s WHERE s.id = NEW.source_sit_id;
    IF v_owner IS NULL OR v_owner = NEW.author_id THEN
      RETURN NEW;
    END IF;
    SELECT coalesce(nullif(btrim(p.first_name), ''), 'Votre gardien') INTO v_sitter FROM public.profiles p WHERE p.id = NEW.author_id;
    v_name := coalesce(NEW.name, NEW.start_label);
    IF NEW.status = 'en_relecture' AND (TG_OP = 'INSERT' OR OLD.status IN ('prive', 'a_corriger') OR OLD.status IS NULL)
       AND NOT EXISTS (SELECT 1 FROM public.notifications n WHERE n.user_id = v_owner AND n.type = 'walk_sit_shared' AND n.link = '/sits/' || NEW.source_sit_id::text AND n.body = v_name) THEN
      INSERT INTO public.notifications (user_id, type, title, body, link)
      VALUES (v_owner, 'walk_sit_shared', v_sitter || ' a partagé une balade de votre garde',
              '« ' || v_name || ' » rejoindra le guide après relecture.', '/sits/' || NEW.source_sit_id::text);
    ELSIF NEW.status = 'publiee' AND NEW.slug IS NOT NULL AND NEW.guide_slug IS NOT NULL THEN
      INSERT INTO public.notifications (user_id, type, title, body, link)
      VALUES (v_owner, 'walk_sit_published', 'La balade de ' || v_sitter || ' est en ligne',
              '« ' || v_name || ' » est dans le guide.', '/guides/' || NEW.guide_slug || '/balades/' || NEW.slug);
    END IF;
  EXCEPTION WHEN OTHERS THEN
    PERFORM public.keys_log_error('walks_notify_sit_owner', SQLSTATE, SQLERRM, jsonb_build_object('walk_id', NEW.id));
  END;
  RETURN NEW;
END;
$function$;
REVOKE ALL ON FUNCTION public.walks_notify_sit_owner() FROM PUBLIC, anon, authenticated;
COMMENT ON FUNCTION public.walks_notify_sit_owner() IS 'cle11_menagerie_balades : prévient le propriétaire quand le gardien de sa garde envoie puis publie une balade.';

DROP TRIGGER IF EXISTS trg_walks_notify_sit_owner ON public.walks;
CREATE TRIGGER trg_walks_notify_sit_owner
  AFTER INSERT OR UPDATE OF status ON public.walks
  FOR EACH ROW EXECUTE FUNCTION public.walks_notify_sit_owner();
