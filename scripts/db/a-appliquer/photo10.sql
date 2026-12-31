-- Lot PHOTO10 (31/12/2026) : chaque photo du foyer porte le nom de ce qu'elle montre.
-- Rejouable. Aucune légende écrite par un membre n'est modifiée. Marqueur : photo10_noms.
-- Retour arrière : le site d'avant ignore ces deux colonnes, elles peuvent rester.
ALTER TABLE public.owner_gallery ADD COLUMN IF NOT EXISTS shows text;
ALTER TABLE public.owner_gallery ADD COLUMN IF NOT EXISTS seen_at timestamptz;

DO $$ BEGIN
  ALTER TABLE public.owner_gallery ADD CONSTRAINT owner_gallery_shows_known CHECK (shows IS NULL OR shows IN (
    'salon', 'cuisine', 'salle_a_manger', 'chambre', 'salle_de_bain', 'bureau', 'interieur', 'facade',
    'jardin', 'terrasse', 'piscine', 'alentours', 'animal', 'personne', 'autre'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

COMMENT ON COLUMN public.owner_gallery.shows IS 'photo10_noms : ce que montre la photo, reconnu par l''analyse ou choisi par le membre.';
COMMENT ON COLUMN public.owner_gallery.seen_at IS 'photo10_noms : vide tant que ni l''analyse ni le membre n''ont nommé la photo. Rempli, l''analyse n''y revient plus.';

CREATE INDEX IF NOT EXISTS owner_gallery_to_name_idx ON public.owner_gallery (created_at DESC) WHERE seen_at IS NULL;

-- Les photos déjà analysées depuis novembre prennent leur nom général ; seen_at reste vide,
-- le passage de l'analyse précisera la pièce.
UPDATE public.owner_gallery g SET shows = CASE i.subject WHEN 'exterieur' THEN 'facade' ELSE i.subject END
FROM public.owner_gallery_insights i
WHERE i.photo_url = g.photo_url AND i.user_id = g.user_id AND g.shows IS NULL AND g.seen_at IS NULL
  AND NOT ('analyse_impossible' = ANY (i.issues));
