-- Lot CLE5a (9 décembre 2026) : activité facultative d'une sortie.
-- Repère : cle5a_activite.
--
-- Cadre final « Les clés » du 08/12 (section 8) et GO de Jérémie du 09/12
-- (maquette CLE4 et CLE5) : une sortie peut préciser son activité, dans une
-- liste fermée, ou en texte libre avec « autre ». La catégorie « Sport »
-- existe déjà (valeur interne velo, libellé « Sport » depuis SORT1) : aucune
-- catégorie n'est ajoutée. Base du 09/12 : 0 sortie publiée.
-- Les cartes de la famille « Sortir » (CLE4) lisent catégorie et activité.

ALTER TABLE public.outings ADD COLUMN IF NOT EXISTS activity text;
ALTER TABLE public.outings ADD COLUMN IF NOT EXISTS activity_note text;

ALTER TABLE public.outings DROP CONSTRAINT IF EXISTS outings_activity;
ALTER TABLE public.outings ADD CONSTRAINT outings_activity CHECK (
  activity IS NULL OR activity = ANY (ARRAY[
    'belote', 'tarot', 'echecs', 'jeux_societe', 'petanque',
    'randonnee', 'marche', 'course', 'velo', 'football', 'rugby', 'basket', 'tennis', 'badminton', 'tennis_table', 'natation', 'yoga',
    'balade_chiens', 'jardinage',
    'repas_partage', 'cuisine', 'bricolage', 'couture',
    'visite', 'cinema', 'lecture',
    'autre'
  ])
);
ALTER TABLE public.outings DROP CONSTRAINT IF EXISTS outings_activity_note;
ALTER TABLE public.outings ADD CONSTRAINT outings_activity_note CHECK (
  activity_note IS NULL OR (activity = 'autre' AND char_length(btrim(activity_note)) BETWEEN 2 AND 40)
);

COMMENT ON COLUMN public.outings.activity IS 'cle5a_activite : activité facultative, liste fermée ; autre avec activity_note.';

-- La vue publique gagne les deux colonnes, à la fin (mêmes colonnes avant).
CREATE OR REPLACE VIEW public.public_outings AS
SELECT o.id,
    o.slug,
    o.organizer_id,
    o.title,
    o.description,
    o.category,
    o.starts_at,
    o.place_kind,
    o.place_label,
    o.setting,
    o.city,
    o.postal_code,
    o.capacity,
    o.reserved,
    o.participation_eur,
    o.status,
    o.cancel_note,
    o.cancelled_at,
    o.created_at,
    (o.reserved + (( SELECT count(*) AS count
           FROM public.outing_attendees a
          WHERE a.outing_id = o.id AND a.status = 'going'::text)))::integer AS taken,
    p.first_name AS organizer_first_name,
    p.created_at AS organizer_member_since,
    COALESCE(p.identity_verified, false) AS organizer_identity_verified,
    o.activity,
    o.activity_note
   FROM public.outings o
     JOIN public.profiles p ON p.id = o.organizer_id
  WHERE o.hidden_at IS NULL;

REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.public_outings FROM anon, authenticated;
GRANT SELECT ON public.public_outings TO anon, authenticated;
GRANT ALL ON public.public_outings TO service_role;
