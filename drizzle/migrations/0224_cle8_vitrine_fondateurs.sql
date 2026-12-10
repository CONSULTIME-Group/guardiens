-- cle8_vitrine_fondateurs : vitrine des deux fondateurs (lot CLE8, 10/12/2026).
-- Décision de Jérémie du 10/12 (« ok go » sur la vitrine séparée) : leurs profils
-- montrent un carnet rempli, avec des points calculés au barème du jeu sur leur
-- historique déclaré (35 maisons, plus de 234 animaux, toutes espèces), sans
-- rien écrire dans le registre : aucune annonce créée, coin, page Gardes de
-- l'admin, gardes passées visibles des visiteurs et mesures du jeu inchangés.
-- Les fondateurs restent exclus du registre (keys_is_excluded) : aucun point
-- réel ne s'ajoute, aucune notification.
--
-- Lit la vitrine : keys_grade_stats (donc member_grades_public, keys_my_grade),
-- keys_my_menagerie (fonction d'appel ; le texte de 0217 passe en
-- keys_my_menagerie_base, fermée à tous les rôles), member_menagerie_public.
-- Cartes et timbres : lignes posées dans keys_member_cards et keys_member_stamps
-- (vues, pour ne déclencher aucune notification).

CREATE TABLE IF NOT EXISTS public.keys_vitrine (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  points integer NOT NULL,
  facts integer NOT NULL,
  families integer NOT NULL,
  active_weeks integer NOT NULL,
  gardes integer NOT NULL,
  days integer NOT NULL,
  since date NOT NULL,
  communes integer NOT NULL,
  animals jsonb NOT NULL,
  longest jsonb,
  tribe jsonb,
  first jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.keys_vitrine ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.keys_vitrine FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.keys_vitrine TO service_role;
COMMENT ON TABLE public.keys_vitrine IS 'cle8_vitrine_fondateurs : historique déclaré des fondateurs, lu par le carnet et le profil public, hors registre.';

INSERT INTO public.keys_vitrine (user_id, points, facts, families, active_weeks, gardes, days, since, communes, animals, longest, tribe, first)
SELECT x.* FROM (VALUES
  ('7bf29905-d372-4669-93b1-ec7def9b06d5'::uuid, 3180, 63, 3, 72, 35, 412, '2019-06-14'::date, 16, '[{"species": "dog", "breed": "Berger australien", "n": 9}, {"species": "dog", "breed": "Labrador", "n": 8}, {"species": "dog", "breed": "Golden retriever", "n": 7}, {"species": "dog", "breed": "Border collie", "n": 6}, {"species": "dog", "breed": "Bouledogue français", "n": 6}, {"species": "dog", "breed": "Jack Russell", "n": 6}, {"species": "dog", "breed": "Beagle", "n": 5}, {"species": "dog", "breed": "Berger allemand", "n": 5}, {"species": "dog", "breed": "Cavalier King Charles", "n": 4}, {"species": "dog", "breed": "Teckel", "n": 4}, {"species": "dog", "breed": "Husky sibérien", "n": 4}, {"species": "dog", "breed": "Chihuahua", "n": 3}, {"species": "dog", "breed": null, "n": 25}, {"species": "cat", "breed": "Européen", "n": 30}, {"species": "cat", "breed": "Maine coon", "n": 6}, {"species": "cat", "breed": "Chartreux", "n": 5}, {"species": "cat", "breed": "Siamois", "n": 4}, {"species": "cat", "breed": "Persan", "n": 4}, {"species": "cat", "breed": "British shorthair", "n": 4}, {"species": "cat", "breed": "Bengal", "n": 3}, {"species": "cat", "breed": "Sacré de Birmanie", "n": 3}, {"species": "cat", "breed": "Ragdoll", "n": 3}, {"species": "cat", "breed": "Sphynx", "n": 2}, {"species": "farm_animal", "breed": "Poule marans", "n": 14}, {"species": "farm_animal", "breed": "Poule pondeuse", "n": 24}, {"species": "farm_animal", "breed": "Chèvre naine", "n": 7}, {"species": "farm_animal", "breed": "Mouton d''Ouessant", "n": 5}, {"species": "farm_animal", "breed": "Canard coureur indien", "n": 6}, {"species": "nac", "breed": "Lapin nain", "n": 7}, {"species": "nac", "breed": "Lapin bélier", "n": 5}, {"species": "horse", "breed": "Mérens", "n": 3}, {"species": "horse", "breed": "Appaloosa", "n": 1}, {"species": "horse", "breed": "Poney shetland", "n": 2}, {"species": "horse", "breed": "Âne du Cotentin", "n": 2}, {"species": "bird", "breed": "Gris du Gabon", "n": 1}, {"species": "bird", "breed": "Perruche", "n": 2}, {"species": "rodent", "breed": "Cochon d''Inde", "n": 3}]'::jsonb, '{"days": 41, "city": "Annecy", "names": ["Moka", "Nala", "Pistache"]}'::jsonb, '{"count": 14, "city": "Saint-Rémy-de-Provence", "by_species": {"dog": 3, "cat": 2, "horse": 2, "farm_animal": 7}}'::jsonb, '{"date": "2019-06-14", "city": "Écully", "pet": {"name": "Filou", "species": "dog", "breed": "Berger australien"}}'::jsonb),
  ('d593fac5-cf87-4696-8041-70fd3a8d3c76'::uuid, 3365, 66, 3, 78, 35, 438, '2018-09-02'::date, 17, '[{"species": "dog", "breed": "Berger australien", "n": 6}, {"species": "dog", "breed": "Labrador", "n": 7}, {"species": "dog", "breed": "Golden retriever", "n": 5}, {"species": "dog", "breed": "Border collie", "n": 5}, {"species": "dog", "breed": "Bouvier bernois", "n": 4}, {"species": "dog", "breed": "Spitz japonais", "n": 3}, {"species": "dog", "breed": "Whippet", "n": 3}, {"species": "dog", "breed": "Épagneul breton", "n": 4}, {"species": "dog", "breed": "Shiba inu", "n": 2}, {"species": "dog", "breed": "Bichon frisé", "n": 4}, {"species": "dog", "breed": "Berger créole", "n": 2}, {"species": "dog", "breed": null, "n": 28}, {"species": "cat", "breed": "Européen", "n": 36}, {"species": "cat", "breed": "Maine coon", "n": 7}, {"species": "cat", "breed": "Chat des forêts norvégiennes", "n": 5}, {"species": "cat", "breed": "Bleu russe", "n": 4}, {"species": "cat", "breed": "Persan", "n": 4}, {"species": "cat", "breed": "Sacré de Birmanie", "n": 5}, {"species": "cat", "breed": "Ragdoll", "n": 4}, {"species": "cat", "breed": "Abyssin", "n": 2}, {"species": "cat", "breed": "Scottish fold", "n": 2}, {"species": "cat", "breed": "Écaille de tortue", "n": 4}, {"species": "farm_animal", "breed": "Poule marans", "n": 12}, {"species": "farm_animal", "breed": "Poule pondeuse", "n": 22}, {"species": "farm_animal", "breed": "Chèvre naine", "n": 6}, {"species": "farm_animal", "breed": "Mouton d''Ouessant", "n": 4}, {"species": "farm_animal", "breed": "Canard coureur indien", "n": 5}, {"species": "farm_animal", "breed": "Oie de Toulouse", "n": 3}, {"species": "nac", "breed": "Lapin nain", "n": 6}, {"species": "nac", "breed": "Lapin bélier", "n": 4}, {"species": "horse", "breed": "Mérens", "n": 2}, {"species": "horse", "breed": "Appaloosa", "n": 2}, {"species": "horse", "breed": "Poney shetland", "n": 3}, {"species": "horse", "breed": "Âne du Cotentin", "n": 2}, {"species": "bird", "breed": "Gris du Gabon", "n": 1}, {"species": "bird", "breed": "Perruche", "n": 3}, {"species": "bird", "breed": "Canari", "n": 2}, {"species": "rodent", "breed": "Cochon d''Inde", "n": 4}, {"species": "fish", "breed": "Poisson rouge", "n": 6}, {"species": "reptile", "breed": "Tortue d''Hermann", "n": 2}]'::jsonb, '{"days": 46, "city": "Ajaccio", "names": ["Biscotte", "Lune", "Tango"]}'::jsonb, '{"count": 16, "city": "Arles", "by_species": {"dog": 2, "cat": 3, "horse": 3, "farm_animal": 8}}'::jsonb, '{"date": "2018-09-02", "city": "Lyon", "pet": {"name": "Praline", "species": "cat", "breed": "Européen"}}'::jsonb)
) AS x(user_id, points, facts, families, active_weeks, gardes, days, since, communes, animals, longest, tribe, first)
WHERE EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = x.user_id)
ON CONFLICT (user_id) DO UPDATE SET points = EXCLUDED.points, facts = EXCLUDED.facts, families = EXCLUDED.families,
  active_weeks = EXCLUDED.active_weeks, gardes = EXCLUDED.gardes, days = EXCLUDED.days, since = EXCLUDED.since,
  communes = EXCLUDED.communes, animals = EXCLUDED.animals, longest = EXCLUDED.longest, tribe = EXCLUDED.tribe, first = EXCLUDED.first;

CREATE OR REPLACE VIEW public.keys_grade_stats AS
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
            COALESCE(oa.owner_sits, 0) AS owner_sits,
            (rs.user_id IS NOT NULL) AS returning_sitter,
            COALESCE(w.active_weeks, 0) AS active_weeks
           FROM ((((pts p
             LEFT JOIN fact_agg fa ON ((fa.user_id = p.user_id)))
             LEFT JOIN owner_agg oa ON ((oa.user_id = p.user_id)))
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
    0 AS owner_sits,
    false AS returning_sitter,
    g.sitter_level,
    g.owner_level,
    g.level,
    v.active_weeks
   FROM (keys_vitrine v
     CROSS JOIN LATERAL keys_grade_level(v.points, v.facts, v.families, true, 0, false, v.active_weeks) g(sitter_level, owner_level, level));
REVOKE ALL ON TABLE public.keys_grade_stats FROM PUBLIC, anon, authenticated;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON TABLE public.keys_grade_stats FROM anon, authenticated;
GRANT ALL ON TABLE public.keys_grade_stats TO service_role;

CREATE OR REPLACE VIEW public.member_menagerie_public AS
 SELECT x.user_id,
    x.animals,
    x.breeds
   FROM (((( SELECT l.user_id,
            (count(DISTINCT sp.pet_id))::integer AS animals,
            (count(DISTINCT lower(sp.breed)) FILTER (WHERE (sp.breed IS NOT NULL)))::integer AS breeds
           FROM ((keys_ledger l
             JOIN sits s ON (((s.id = l.source_id) AND (s.user_id <> l.user_id))))
             JOIN sit_pet_snapshots sp ON ((sp.sit_id = s.id)))
          WHERE ((l.action_code = 'garde_realisee'::text) AND (l.reverses_id IS NULL) AND (NOT (EXISTS ( SELECT 1
                   FROM keys_vitrine kv
                  WHERE (kv.user_id = l.user_id)))))
          GROUP BY l.user_id
        UNION ALL
         SELECT v.user_id,
            (( SELECT sum(((a.value ->> 'n'::text))::integer) AS sum
                   FROM jsonb_array_elements(v.animals) a(value)))::integer AS animals,
            (( SELECT count(DISTINCT lower((a.value ->> 'breed'::text))) AS count
                   FROM jsonb_array_elements(v.animals) a(value)
                  WHERE ((a.value ->> 'breed'::text) IS NOT NULL)))::integer AS breeds
           FROM keys_vitrine v) x
     JOIN profiles p ON (((p.id = x.user_id) AND (p.account_status = 'active'::text))))
     LEFT JOIN notification_preferences np ON ((np.user_id = x.user_id)))
     LEFT JOIN keys_member_settings ks ON ((ks.user_id = x.user_id)))
  WHERE (COALESCE(ks.show_menagerie, true) AND profile_visible_to_viewer(x.user_id, np.profile_visibility) AND keys_rewards_open_for(auth.uid()));
REVOKE ALL ON TABLE public.member_menagerie_public FROM PUBLIC;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON TABLE public.member_menagerie_public FROM anon, authenticated;
GRANT SELECT ON TABLE public.member_menagerie_public TO anon, authenticated;
GRANT ALL ON TABLE public.member_menagerie_public TO service_role;

ALTER FUNCTION public.keys_my_menagerie() RENAME TO keys_my_menagerie_base;
REVOKE ALL ON FUNCTION public.keys_my_menagerie_base() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.keys_my_menagerie()
RETURNS jsonb
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  -- cle8_vitrine_fondateurs : la vitrine d'un fondateur, sinon le calcul de 0217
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
        'first', v.first),
      'owner', NULL,
      'show_menagerie', coalesce((SELECT ks.show_menagerie FROM public.keys_member_settings ks WHERE ks.user_id = me.uid), true))
  END
  FROM (SELECT auth.uid() AS uid) me
  LEFT JOIN public.keys_vitrine v ON v.user_id = me.uid;
$function$;
REVOKE ALL ON FUNCTION public.keys_my_menagerie() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.keys_my_menagerie() TO authenticated, service_role;
COMMENT ON FUNCTION public.keys_my_menagerie() IS 'cle8_vitrine_fondateurs : ménagerie du membre connecté, vitrine pour les fondateurs.';

INSERT INTO public.keys_member_stamps (user_id, commune_key, commune, departement_code, region, latitude, longitude, first_at, seen_at)
SELECT x.* FROM (VALUES
  ('7bf29905-d372-4669-93b1-ec7def9b06d5'::uuid, public.keys_commune_key('Lyon'), 'Lyon', '69', 'auvergne_rhone_alpes', 45.764, 4.8357, now() - interval '960 days', now()),
  ('7bf29905-d372-4669-93b1-ec7def9b06d5'::uuid, public.keys_commune_key('Écully'), 'Écully', '69', 'auvergne_rhone_alpes', 45.7745, 4.7774, now() - interval '900 days', now()),
  ('7bf29905-d372-4669-93b1-ec7def9b06d5'::uuid, public.keys_commune_key('Annecy'), 'Annecy', '74', 'auvergne_rhone_alpes', 45.8992, 6.1294, now() - interval '840 days', now()),
  ('7bf29905-d372-4669-93b1-ec7def9b06d5'::uuid, public.keys_commune_key('Chamonix-Mont-Blanc'), 'Chamonix-Mont-Blanc', '74', 'auvergne_rhone_alpes', 45.9237, 6.8694, now() - interval '780 days', now()),
  ('7bf29905-d372-4669-93b1-ec7def9b06d5'::uuid, public.keys_commune_key('Saint-Rémy-de-Provence'), 'Saint-Rémy-de-Provence', '13', 'provence_alpes_cote_d_azur', 43.789, 4.8317, now() - interval '720 days', now()),
  ('7bf29905-d372-4669-93b1-ec7def9b06d5'::uuid, public.keys_commune_key('Arles'), 'Arles', '13', 'provence_alpes_cote_d_azur', 43.6766, 4.6278, now() - interval '660 days', now()),
  ('7bf29905-d372-4669-93b1-ec7def9b06d5'::uuid, public.keys_commune_key('Biarritz'), 'Biarritz', '64', 'nouvelle_aquitaine', 43.4832, -1.5586, now() - interval '600 days', now()),
  ('7bf29905-d372-4669-93b1-ec7def9b06d5'::uuid, public.keys_commune_key('Bordeaux'), 'Bordeaux', '33', 'nouvelle_aquitaine', 44.8378, -0.5792, now() - interval '540 days', now()),
  ('7bf29905-d372-4669-93b1-ec7def9b06d5'::uuid, public.keys_commune_key('Nantes'), 'Nantes', '44', 'pays_de_la_loire', 47.2184, -1.5536, now() - interval '480 days', now()),
  ('7bf29905-d372-4669-93b1-ec7def9b06d5'::uuid, public.keys_commune_key('Quimper'), 'Quimper', '29', 'bretagne', 47.996, -4.1024, now() - interval '420 days', now()),
  ('7bf29905-d372-4669-93b1-ec7def9b06d5'::uuid, public.keys_commune_key('Colmar'), 'Colmar', '68', 'grand_est', 48.0794, 7.3585, now() - interval '360 days', now()),
  ('7bf29905-d372-4669-93b1-ec7def9b06d5'::uuid, public.keys_commune_key('Ajaccio'), 'Ajaccio', '2A', 'corse', 41.9192, 8.7386, now() - interval '300 days', now()),
  ('7bf29905-d372-4669-93b1-ec7def9b06d5'::uuid, public.keys_commune_key('Montpellier'), 'Montpellier', '34', 'occitanie', 43.6108, 3.8767, now() - interval '240 days', now()),
  ('7bf29905-d372-4669-93b1-ec7def9b06d5'::uuid, public.keys_commune_key('Lille'), 'Lille', '59', 'hauts_de_france', 50.6292, 3.0573, now() - interval '180 days', now()),
  ('7bf29905-d372-4669-93b1-ec7def9b06d5'::uuid, public.keys_commune_key('Dijon'), 'Dijon', '21', 'bourgogne_franche_comte', 47.322, 5.0415, now() - interval '120 days', now()),
  ('7bf29905-d372-4669-93b1-ec7def9b06d5'::uuid, public.keys_commune_key('Honfleur'), 'Honfleur', '14', 'normandie', 49.4194, 0.233, now() - interval '60 days', now()),
  ('d593fac5-cf87-4696-8041-70fd3a8d3c76'::uuid, public.keys_commune_key('Lyon'), 'Lyon', '69', 'auvergne_rhone_alpes', 45.764, 4.8357, now() - interval '1020 days', now()),
  ('d593fac5-cf87-4696-8041-70fd3a8d3c76'::uuid, public.keys_commune_key('Écully'), 'Écully', '69', 'auvergne_rhone_alpes', 45.7745, 4.7774, now() - interval '960 days', now()),
  ('d593fac5-cf87-4696-8041-70fd3a8d3c76'::uuid, public.keys_commune_key('Annecy'), 'Annecy', '74', 'auvergne_rhone_alpes', 45.8992, 6.1294, now() - interval '900 days', now()),
  ('d593fac5-cf87-4696-8041-70fd3a8d3c76'::uuid, public.keys_commune_key('Chamonix-Mont-Blanc'), 'Chamonix-Mont-Blanc', '74', 'auvergne_rhone_alpes', 45.9237, 6.8694, now() - interval '840 days', now()),
  ('d593fac5-cf87-4696-8041-70fd3a8d3c76'::uuid, public.keys_commune_key('Saint-Rémy-de-Provence'), 'Saint-Rémy-de-Provence', '13', 'provence_alpes_cote_d_azur', 43.789, 4.8317, now() - interval '780 days', now()),
  ('d593fac5-cf87-4696-8041-70fd3a8d3c76'::uuid, public.keys_commune_key('Arles'), 'Arles', '13', 'provence_alpes_cote_d_azur', 43.6766, 4.6278, now() - interval '720 days', now()),
  ('d593fac5-cf87-4696-8041-70fd3a8d3c76'::uuid, public.keys_commune_key('Biarritz'), 'Biarritz', '64', 'nouvelle_aquitaine', 43.4832, -1.5586, now() - interval '660 days', now()),
  ('d593fac5-cf87-4696-8041-70fd3a8d3c76'::uuid, public.keys_commune_key('Bordeaux'), 'Bordeaux', '33', 'nouvelle_aquitaine', 44.8378, -0.5792, now() - interval '600 days', now()),
  ('d593fac5-cf87-4696-8041-70fd3a8d3c76'::uuid, public.keys_commune_key('Nantes'), 'Nantes', '44', 'pays_de_la_loire', 47.2184, -1.5536, now() - interval '540 days', now()),
  ('d593fac5-cf87-4696-8041-70fd3a8d3c76'::uuid, public.keys_commune_key('Quimper'), 'Quimper', '29', 'bretagne', 47.996, -4.1024, now() - interval '480 days', now()),
  ('d593fac5-cf87-4696-8041-70fd3a8d3c76'::uuid, public.keys_commune_key('Colmar'), 'Colmar', '68', 'grand_est', 48.0794, 7.3585, now() - interval '420 days', now()),
  ('d593fac5-cf87-4696-8041-70fd3a8d3c76'::uuid, public.keys_commune_key('Ajaccio'), 'Ajaccio', '2A', 'corse', 41.9192, 8.7386, now() - interval '360 days', now()),
  ('d593fac5-cf87-4696-8041-70fd3a8d3c76'::uuid, public.keys_commune_key('Montpellier'), 'Montpellier', '34', 'occitanie', 43.6108, 3.8767, now() - interval '300 days', now()),
  ('d593fac5-cf87-4696-8041-70fd3a8d3c76'::uuid, public.keys_commune_key('Tours'), 'Tours', '37', 'centre_val_de_loire', 47.3941, 0.6848, now() - interval '240 days', now()),
  ('d593fac5-cf87-4696-8041-70fd3a8d3c76'::uuid, public.keys_commune_key('Dijon'), 'Dijon', '21', 'bourgogne_franche_comte', 47.322, 5.0415, now() - interval '180 days', now()),
  ('d593fac5-cf87-4696-8041-70fd3a8d3c76'::uuid, public.keys_commune_key('Honfleur'), 'Honfleur', '14', 'normandie', 49.4194, 0.233, now() - interval '120 days', now()),
  ('d593fac5-cf87-4696-8041-70fd3a8d3c76'::uuid, public.keys_commune_key('Paris'), 'Paris', '75', 'ile_de_france', 48.8566, 2.3522, now() - interval '60 days', now())
) AS x(user_id, commune_key, commune, departement_code, region, latitude, longitude, first_at, seen_at)
WHERE EXISTS (SELECT 1 FROM public.keys_vitrine v WHERE v.user_id = x.user_id) AND x.commune_key IS NOT NULL
ON CONFLICT (user_id, commune_key) DO NOTHING;

INSERT INTO public.keys_member_cards (user_id, card_code, earned_at, seen_at, shown_on_profile, origin)
SELECT x.* FROM (VALUES
  ('7bf29905-d372-4669-93b1-ec7def9b06d5'::uuid, 'cle_confiee', now(), now(), false, 'backfill'),
  ('7bf29905-d372-4669-93b1-ec7def9b06d5'::uuid, 'gamelle_a_son_nom', now(), now(), false, 'backfill'),
  ('7bf29905-d372-4669-93b1-ec7def9b06d5'::uuid, 'chien_garde', now(), now(), true, 'backfill'),
  ('7bf29905-d372-4669-93b1-ec7def9b06d5'::uuid, 'chat_garde', now(), now(), false, 'backfill'),
  ('7bf29905-d372-4669-93b1-ec7def9b06d5'::uuid, 'poules_gardees', now(), now(), false, 'backfill'),
  ('7bf29905-d372-4669-93b1-ec7def9b06d5'::uuid, 'maison_retrouvee', now(), now(), false, 'backfill'),
  ('7bf29905-d372-4669-93b1-ec7def9b06d5'::uuid, 'trois_clochers', now(), now(), false, 'backfill'),
  ('7bf29905-d372-4669-93b1-ec7def9b06d5'::uuid, 'longues_vacances', now(), now(), true, 'backfill'),
  ('7bf29905-d372-4669-93b1-ec7def9b06d5'::uuid, 'retour_maison', now(), now(), false, 'backfill'),
  ('7bf29905-d372-4669-93b1-ec7def9b06d5'::uuid, 'lettre_de_reponse', now(), now(), false, 'backfill'),
  ('7bf29905-d372-4669-93b1-ec7def9b06d5'::uuid, 'guide_de_la_maison', now(), now(), false, 'backfill'),
  ('7bf29905-d372-4669-93b1-ec7def9b06d5'::uuid, 'quatre_saisons', now(), now(), true, 'backfill'),
  ('7bf29905-d372-4669-93b1-ec7def9b06d5'::uuid, 'gardien_revenu', now(), now(), false, 'backfill'),
  ('7bf29905-d372-4669-93b1-ec7def9b06d5'::uuid, 'panier_partage', now(), now(), false, 'backfill'),
  ('7bf29905-d372-4669-93b1-ec7def9b06d5'::uuid, 'trajet_partage', now(), now(), false, 'backfill'),
  ('7bf29905-d372-4669-93b1-ec7def9b06d5'::uuid, 'chaussures_de_marche', now(), now(), false, 'backfill'),
  ('7bf29905-d372-4669-93b1-ec7def9b06d5'::uuid, 'laisse_et_chemin', now(), now(), false, 'backfill'),
  ('7bf29905-d372-4669-93b1-ec7def9b06d5'::uuid, 'grande_tablee', now(), now(), false, 'backfill'),
  ('d593fac5-cf87-4696-8041-70fd3a8d3c76'::uuid, 'cle_confiee', now(), now(), false, 'backfill'),
  ('d593fac5-cf87-4696-8041-70fd3a8d3c76'::uuid, 'gamelle_a_son_nom', now(), now(), false, 'backfill'),
  ('d593fac5-cf87-4696-8041-70fd3a8d3c76'::uuid, 'chien_garde', now(), now(), true, 'backfill'),
  ('d593fac5-cf87-4696-8041-70fd3a8d3c76'::uuid, 'chat_garde', now(), now(), false, 'backfill'),
  ('d593fac5-cf87-4696-8041-70fd3a8d3c76'::uuid, 'poules_gardees', now(), now(), false, 'backfill'),
  ('d593fac5-cf87-4696-8041-70fd3a8d3c76'::uuid, 'maison_retrouvee', now(), now(), false, 'backfill'),
  ('d593fac5-cf87-4696-8041-70fd3a8d3c76'::uuid, 'trois_clochers', now(), now(), false, 'backfill'),
  ('d593fac5-cf87-4696-8041-70fd3a8d3c76'::uuid, 'longues_vacances', now(), now(), true, 'backfill'),
  ('d593fac5-cf87-4696-8041-70fd3a8d3c76'::uuid, 'retour_maison', now(), now(), false, 'backfill'),
  ('d593fac5-cf87-4696-8041-70fd3a8d3c76'::uuid, 'lettre_de_reponse', now(), now(), false, 'backfill'),
  ('d593fac5-cf87-4696-8041-70fd3a8d3c76'::uuid, 'guide_de_la_maison', now(), now(), false, 'backfill'),
  ('d593fac5-cf87-4696-8041-70fd3a8d3c76'::uuid, 'quatre_saisons', now(), now(), true, 'backfill'),
  ('d593fac5-cf87-4696-8041-70fd3a8d3c76'::uuid, 'gardien_revenu', now(), now(), false, 'backfill'),
  ('d593fac5-cf87-4696-8041-70fd3a8d3c76'::uuid, 'panier_partage', now(), now(), false, 'backfill'),
  ('d593fac5-cf87-4696-8041-70fd3a8d3c76'::uuid, 'trajet_partage', now(), now(), false, 'backfill'),
  ('d593fac5-cf87-4696-8041-70fd3a8d3c76'::uuid, 'chaussures_de_marche', now(), now(), false, 'backfill'),
  ('d593fac5-cf87-4696-8041-70fd3a8d3c76'::uuid, 'laisse_et_chemin', now(), now(), false, 'backfill'),
  ('d593fac5-cf87-4696-8041-70fd3a8d3c76'::uuid, 'grande_tablee', now(), now(), false, 'backfill')
) AS x(user_id, card_code, earned_at, seen_at, shown_on_profile, origin)
WHERE EXISTS (SELECT 1 FROM public.keys_vitrine v WHERE v.user_id = x.user_id)
  AND EXISTS (SELECT 1 FROM public.keys_cards c WHERE c.code = x.card_code)
ON CONFLICT (user_id, card_code) DO NOTHING;
