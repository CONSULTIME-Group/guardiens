-- Lot GSIT1 (30/12/2026) : date de contenu des guides de ville, et alerte IndexNow quand leur texte change.
-- Rejouable. Marqueur : gsit1_date_contenu_guides. Aucun texte modifié.
-- Le plan du site datait un guide de sa dernière recherche de lieux (places_sourced_at) : 101 guides
-- annonçaient le 14/10/2026 alors que leur page a changé le 30/12/2026.
ALTER TABLE public.city_guides ADD COLUMN IF NOT EXISTS content_updated_at timestamptz;
COMMENT ON COLUMN public.city_guides.content_updated_at IS
  'Lot GSIT1 : dernier changement de contenu (lastmod du plan du site). Vide tant qu''aucun changement n''est constaté.';

CREATE OR REPLACE FUNCTION public.trg_city_guide_content_date()
RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public', 'pg_temp' AS $fn$
-- gsit1_date_contenu_guides
BEGIN
  IF TG_OP = 'INSERT' THEN
    NEW.content_updated_at := COALESCE(NEW.content_updated_at, now());
  ELSIF NEW.slug IS DISTINCT FROM OLD.slug
     OR NEW.city IS DISTINCT FROM OLD.city
     OR NEW.intro IS DISTINCT FROM OLD.intro
     OR NEW.ideal_for IS DISTINCT FROM OLD.ideal_for
     OR NEW.leash_rule IS DISTINCT FROM OLD.leash_rule
     OR NEW.leash_rule_source IS DISTINCT FROM OLD.leash_rule_source
     OR NEW.latitude IS DISTINCT FROM OLD.latitude
     OR NEW.longitude IS DISTINCT FROM OLD.longitude
     OR NEW.published IS DISTINCT FROM OLD.published
  THEN
    NEW.content_updated_at := now();
  END IF;
  RETURN NEW;
END $fn$;
REVOKE ALL ON FUNCTION public.trg_city_guide_content_date() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS zz_city_guides_content_date ON public.city_guides;
CREATE TRIGGER zz_city_guides_content_date BEFORE INSERT OR UPDATE ON public.city_guides
  FOR EACH ROW EXECUTE FUNCTION public.trg_city_guide_content_date();

-- Rattrapage : la page de ces guides a changé à la mise en ligne du lot GVIL7. Exclus : les dix témoins GFMT1,
-- inchangés, et les guides écrits dans le code, datés dans src/data/pageContentDates.json.
UPDATE public.city_guides SET content_updated_at = TIMESTAMPTZ '2026-12-30 11:44:00+00'
WHERE published AND content_updated_at IS NULL AND slug <> ALL (ARRAY[
  'aix-les-bains','roanne','echirolles','carpentras','romans-sur-isere','saint-chamond','bourg-en-bresse','annemasse','frejus','begles',
  'lyon','annecy','rennes','clermont-ferrand','nice','toulon','rouen','saint-etienne','villeurbanne','pau','quimper','valence','colmar',
  'thonon-les-bains','paris','nantes','chambery','marseille','toulouse','montpellier','strasbourg','bordeaux','lille','le-havre','dijon',
  'angers','grenoble','reims','saint-denis-reunion']);

-- Bing et les moteurs IndexNow : prévenus aussi quand le texte change, comme pour les articles.
CREATE OR REPLACE FUNCTION public.trg_indexnow_city_guides()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
-- gsit1_date_contenu_guides
BEGIN
  IF NEW.published = true AND (
       TG_OP = 'INSERT'
       OR COALESCE(OLD.published, false) = false
       OR OLD.slug IS DISTINCT FROM NEW.slug
       OR OLD.city IS DISTINCT FROM NEW.city
       OR OLD.intro IS DISTINCT FROM NEW.intro
       OR OLD.ideal_for IS DISTINCT FROM NEW.ideal_for
       OR OLD.leash_rule IS DISTINCT FROM NEW.leash_rule
     ) THEN
    PERFORM public.trigger_indexnow_push('/guides/' || NEW.slug, 'auto-city-guide');
  END IF;
  RETURN NEW;
END $fn$;

DROP TRIGGER IF EXISTS trg_indexnow_city_guides ON public.city_guides;
CREATE TRIGGER trg_indexnow_city_guides AFTER INSERT OR UPDATE OF published, slug, city, intro, ideal_for, leash_rule ON public.city_guides
  FOR EACH ROW EXECUTE FUNCTION public.trg_indexnow_city_guides();
