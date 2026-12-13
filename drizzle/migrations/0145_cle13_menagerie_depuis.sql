-- Lot CLE13 (13/12/2026, « comme tu me recommandes, enchaîne » de Jérémie).
-- Repère : cle13_menagerie_depuis.
--
-- Profils des fondateurs : « 238 animaux gardés » à côté de « Membre depuis
-- mars 2026 » se lisait comme une incohérence (relevé du 12/12, audit du
-- 13/12). member_menagerie_public gagne since en dernière colonne : date de
-- la première garde comptée (première garde réalisée hors de ses annonces
-- au registre, ou date déclarée de la vitrine des fondateurs). Le profil
-- affiche « depuis 2019 » quand la première garde précède l'inscription.
-- Rejouable ; aucune donnée modifiée.

CREATE OR REPLACE VIEW public.member_menagerie_public AS
 SELECT x.user_id,
    x.animals,
    x.breeds,
    x.since
   FROM ( SELECT l.user_id,
            count(DISTINCT sp.pet_id)::integer AS animals,
            count(DISTINCT lower(sp.breed)) FILTER (WHERE sp.breed IS NOT NULL)::integer AS breeds,
            min(s.start_date)::date AS since
           FROM keys_ledger l
             JOIN sits s ON s.id = l.source_id AND s.user_id <> l.user_id
             JOIN sit_pet_snapshots sp ON sp.sit_id = s.id
          WHERE l.action_code = 'garde_realisee'::text AND l.reverses_id IS NULL AND NOT (EXISTS ( SELECT 1
                   FROM keys_vitrine kv
                  WHERE kv.user_id = l.user_id))
          GROUP BY l.user_id
        UNION ALL
         SELECT v.user_id,
            (( SELECT sum((a.value ->> 'n'::text)::integer) AS sum
                   FROM jsonb_array_elements(v.animals) a(value)))::integer AS animals,
            (( SELECT count(DISTINCT lower(a.value ->> 'breed'::text)) AS count
                   FROM jsonb_array_elements(v.animals) a(value)
                  WHERE (a.value ->> 'breed'::text) IS NOT NULL))::integer AS breeds,
            v.since::date AS since
           FROM keys_vitrine v) x
     JOIN profiles p ON p.id = x.user_id AND p.account_status = 'active'::text
     LEFT JOIN notification_preferences np ON np.user_id = x.user_id
     LEFT JOIN keys_member_settings ks ON ks.user_id = x.user_id
  WHERE COALESCE(ks.show_menagerie, true) AND profile_visible_to_viewer(x.user_id, np.profile_visibility) AND keys_rewards_open_for(auth.uid());

REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON TABLE public.member_menagerie_public FROM anon, authenticated;
GRANT SELECT ON TABLE public.member_menagerie_public TO anon, authenticated;
COMMENT ON VIEW public.member_menagerie_public IS 'cle13_menagerie_depuis : animaux gardés, races et date de la première garde, lecture seule ; réglage, visibilité du profil, drapeau.';
