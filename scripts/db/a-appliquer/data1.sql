-- Lot DATA1 (30/12/2026) : les listes de membres ne se copient plus en masse.
-- Jérémie, 30/12, 15 h 19 puis 15 h 23 : aucun robot n'exploite les données, et aucun effet négatif sur le référencement.
--
-- Principe : un visiteur sans compte lit ces listes à travers le site, qui présente un laissez-passer connu de lui seul
-- (en-tête x-guardiens-pass). Les pages, leurs textes et leurs liens restent identiques, pour Google comme pour un visiteur.
-- Un membre connecté, une fonction serveur (clé de service) et une tâche planifiée lisent comme avant.
--
-- LA PORTE NAÎT OUVERTE : appliquer cette migration ne change rien. Elle se ferme par visitor_gate_set(false), après contrôle
-- en ligne de /api/lecture/etat. Retour arrière immédiat : visitor_gate_set(true). Rejouable. Repère : data1_visiteur.

CREATE TABLE IF NOT EXISTS public.visitor_gate (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  is_open boolean NOT NULL DEFAULT true,
  pass text NOT NULL DEFAULT replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''),
  updated_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO public.visitor_gate (id) VALUES (true) ON CONFLICT (id) DO NOTHING;
ALTER TABLE public.visitor_gate ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.visitor_gate FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.visitor_gate TO service_role;
COMMENT ON TABLE public.visitor_gate IS 'data1_visiteur : porte des listes de membres pour un visiteur sans compte. pass est un secret, lu par le serveur du site.';

-- Vrai pour tout le monde sauf un visiteur sans compte qui passe à côté du site. Un refus est une erreur, jamais une liste vide :
-- une page rendue sur une liste vide pourrait être gardée en cache et montrée à Google.
CREATE OR REPLACE FUNCTION public.visitor_pass_ok() RETURNS boolean
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
-- data1_visiteur
DECLARE v_gate public.visitor_gate; v_role text; v_pass text;
BEGIN
  v_role := coalesce(nullif(current_setting('request.jwt.claims', true), '')::json ->> 'role', current_setting('role', true));
  IF v_role IS DISTINCT FROM 'anon' THEN RETURN true; END IF;
  SELECT * INTO v_gate FROM public.visitor_gate;
  IF NOT FOUND OR v_gate.is_open THEN RETURN true; END IF;
  v_pass := nullif(current_setting('request.headers', true), '')::json ->> 'x-guardiens-pass';
  IF v_pass = v_gate.pass THEN RETURN true; END IF;
  RAISE EXCEPTION 'Cette liste se lit sur guardiens.fr' USING ERRCODE = '42501', HINT = 'data1_visiteur';
END $fn$;
REVOKE ALL ON FUNCTION public.visitor_pass_ok() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.visitor_pass_ok() TO anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.visitor_gate_set(p_open boolean) RETURNS boolean
LANGUAGE sql SECURITY DEFINER SET search_path = public AS $fn$
  -- data1_visiteur
  UPDATE public.visitor_gate SET is_open = p_open, updated_at = now() WHERE id RETURNING is_open;
$fn$;
REVOKE EXECUTE ON FUNCTION public.visitor_gate_set(boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.visitor_gate_set(boolean) TO service_role;

-- Les vues : même contenu, mêmes colonnes, une condition de plus, évaluée une seule fois par lecture.
-- La définition en place est reprise telle quelle : aucune colonne ni règle recopiée ici ne peut être perdue.
DO $do$
DECLARE v text; def text;
BEGIN
  FOREACH v IN ARRAY ARRAY['public_profiles', 'public_sitter_profiles', 'public_owner_profiles', 'public_helpers', 'public_pets'] LOOP
    def := rtrim(btrim(pg_get_viewdef(format('public.%I', v)::regclass)), ';');
    IF position('visitor_pass_ok' IN def) > 0 THEN CONTINUE; END IF;
    EXECUTE format('CREATE OR REPLACE VIEW public.%I AS SELECT * FROM (%s) data1 WHERE (SELECT public.visitor_pass_ok())', v, def);
  END LOOP;
END $do$;

-- Les deux tables lues sans compte : une condition qui s'ajoute aux règles existantes, pour les seuls visiteurs.
DROP POLICY IF EXISTS "data1 visiteurs par le site" ON public.owner_gallery;
CREATE POLICY "data1 visiteurs par le site" ON public.owner_gallery AS RESTRICTIVE FOR SELECT TO anon USING ((SELECT public.visitor_pass_ok()));
DROP POLICY IF EXISTS "data1 visiteurs par le site" ON public.city_guide_places;
CREATE POLICY "data1 visiteurs par le site" ON public.city_guide_places AS RESTRICTIVE FOR SELECT TO anon USING ((SELECT public.visitor_pass_ok()));
