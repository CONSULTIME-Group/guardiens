-- Lot CLE4c (9 décembre 2026) : la ménagerie de « Les clés ».
-- Repère : cle4c_menagerie.
--
-- Proposition de Jérémie du 09/12 (« le nombre d'animaux gardés, de chats,
-- de chiens, de poules, de races différentes, un truc marrant »), maquette de
-- la page Récompenses mise à jour, « ok go » du 09/12.
--
-- 1. sit_pet_snapshots : les animaux d'une garde, relevés quand elle commence
--    (in_progress) ou, à défaut, quand elle se termine. Les animaux vivent sur
--    le logement : sans relevé, un chat ajouté après la garde compterait dans
--    la ménagerie du gardien. Rattrapage des gardes passées sur les animaux
--    actuels du logement (origin backfill).
-- 2. keys_my_menagerie() : membre connecté, côté gardien (animaux distincts,
--    espèces, races, jours, gardes, communes, trois records) et côté
--    propriétaire (gardiens et jours par animal).
-- 3. Réglage show_menagerie et vue member_menagerie_public (animaux et races
--    seulement), visibilité du profil et drapeau respectés.

CREATE TABLE IF NOT EXISTS public.sit_pet_snapshots (
  sit_id uuid NOT NULL REFERENCES public.sits(id) ON DELETE CASCADE,
  pet_id uuid NOT NULL,
  name text,
  species text NOT NULL,
  breed text,
  captured_at timestamptz NOT NULL DEFAULT now(),
  origin text NOT NULL DEFAULT 'live' CHECK (origin IN ('live', 'backfill')),
  PRIMARY KEY (sit_id, pet_id)
);

COMMENT ON TABLE public.sit_pet_snapshots IS 'cle4c_menagerie : animaux d''une garde, relevés au début ou à la fin de la garde.';

GRANT ALL ON public.sit_pet_snapshots TO service_role;
REVOKE ALL ON public.sit_pet_snapshots FROM anon, authenticated;
ALTER TABLE public.sit_pet_snapshots ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.keys_snapshot_sit_pets(p_sit uuid, p_origin text DEFAULT 'live')
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  -- cle4c_menagerie
  n integer := 0;
BEGIN
  INSERT INTO public.sit_pet_snapshots (sit_id, pet_id, name, species, breed, origin)
  SELECT s.id, pe.id, nullif(btrim(pe.name), ''), pe.species::text, nullif(btrim(pe.breed), ''),
         CASE WHEN p_origin = 'backfill' THEN 'backfill' ELSE 'live' END
  FROM public.sits s
  JOIN public.pets pe ON pe.property_id = s.property_id
  WHERE s.id = p_sit
  ON CONFLICT (sit_id, pet_id) DO NOTHING;
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n;
END;
$function$;

-- Premier relevé gagnant : au début de la garde, sinon à sa fin.
CREATE OR REPLACE FUNCTION public.keys_on_sit_pets()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  -- cle4c_menagerie
  IF NEW.status::text IN ('in_progress', 'completed') AND OLD.status IS DISTINCT FROM NEW.status
     AND NOT EXISTS (SELECT 1 FROM public.sit_pet_snapshots sp WHERE sp.sit_id = NEW.id) THEN
    BEGIN
      PERFORM public.keys_snapshot_sit_pets(NEW.id, 'live');
    EXCEPTION WHEN OTHERS THEN
      PERFORM public.keys_log_error('keys_on_sit_pets', SQLSTATE, SQLERRM, jsonb_build_object('sit_id', NEW.id));
    END;
  END IF;
  RETURN NULL;
END;
$function$;

DROP TRIGGER IF EXISTS trg_keys_sit_pets ON public.sits;
CREATE TRIGGER trg_keys_sit_pets AFTER UPDATE OF status ON public.sits
  FOR EACH ROW WHEN (OLD.status IS DISTINCT FROM NEW.status)
  EXECUTE FUNCTION public.keys_on_sit_pets();

ALTER TABLE public.keys_member_settings ADD COLUMN IF NOT EXISTS show_menagerie boolean NOT NULL DEFAULT true;

-- Ménagerie du membre connecté.
CREATE OR REPLACE FUNCTION public.keys_my_menagerie()
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  -- cle4c_menagerie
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
      'first', (SELECT jsonb_build_object('date', start_date, 'city', city, 'pet', pet) FROM first_g)) END,
    'owner', CASE WHEN NOT EXISTS (SELECT 1 FROM owner_pets) THEN NULL ELSE jsonb_build_object(
      'pets', (SELECT jsonb_agg(jsonb_build_object('name', name, 'species', species, 'sitters', sitters, 'days', days, 'gardes', gardes) ORDER BY days DESC NULLS LAST) FROM owner_pets)) END,
    'show_menagerie', coalesce((SELECT ks.show_menagerie FROM public.keys_member_settings ks, me WHERE ks.user_id = me.id), true)) END;
$function$;

-- Profil public : animaux gardés et races, rien d'autre.
CREATE OR REPLACE VIEW public.member_menagerie_public AS
SELECT x.user_id, x.animals, x.breeds
FROM (
  SELECT l.user_id, count(DISTINCT sp.pet_id)::integer AS animals,
         count(DISTINCT lower(sp.breed)) FILTER (WHERE sp.breed IS NOT NULL)::integer AS breeds
  FROM public.keys_ledger l
  JOIN public.sits s ON s.id = l.source_id AND s.user_id <> l.user_id
  JOIN public.sit_pet_snapshots sp ON sp.sit_id = s.id
  WHERE l.action_code = 'garde_realisee' AND l.reverses_id IS NULL
  GROUP BY l.user_id
) x
JOIN public.profiles p ON p.id = x.user_id AND p.account_status = 'active'
LEFT JOIN public.notification_preferences np ON np.user_id = x.user_id
LEFT JOIN public.keys_member_settings ks ON ks.user_id = x.user_id
WHERE coalesce(ks.show_menagerie, true)
  AND public.profile_visible_to_viewer(x.user_id, np.profile_visibility)
  AND public.keys_rewards_open_for(auth.uid());

COMMENT ON VIEW public.member_menagerie_public IS 'cle4c_menagerie : animaux gardés et races, réglage et visibilité du profil respectés.';

REVOKE ALL ON public.member_menagerie_public FROM PUBLIC;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.member_menagerie_public FROM anon, authenticated;
GRANT SELECT ON public.member_menagerie_public TO anon, authenticated;
GRANT ALL ON public.member_menagerie_public TO service_role;

REVOKE ALL ON FUNCTION public.keys_snapshot_sit_pets(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.keys_snapshot_sit_pets(uuid, text) TO service_role;
REVOKE ALL ON FUNCTION public.keys_on_sit_pets() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.keys_my_menagerie() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.keys_my_menagerie() TO authenticated;

-- Rattrapage : gardes commencées ou passées, animaux actuels du logement.
DO $$
DECLARE
  r record;
BEGIN
  FOR r IN
    SELECT s.id FROM public.sits s
    WHERE s.status::text IN ('in_progress', 'completed', 'archived')
      AND EXISTS (SELECT 1 FROM public.applications a WHERE a.sit_id = s.id AND a.status::text = 'accepted')
      AND NOT EXISTS (SELECT 1 FROM public.sit_pet_snapshots sp WHERE sp.sit_id = s.id)
  LOOP
    PERFORM public.keys_snapshot_sit_pets(r.id, 'backfill');
  END LOOP;
END $$;
