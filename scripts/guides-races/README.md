# Guides pratiques par race (lot RACE7)

Génère `public/guides-races/guide-<slug>-guardiens.pdf` (4 pages : conseils, fiche propriétaire, fiche gardien).

- Contenu : `data_all.py` (sources officielles d'abord : Service-public.fr, I-CAD, ministère de l'Agriculture, standards FCI, LOOF ; puis Dogs Trust 2024, Teng et al. 2024, PDSA, WSAVA).
- Polices attendues dans `/tmp/fnt` : `Playfair-700.ttf` (converti depuis @fontsource/playfair-display), `Outfit-Regular.ttf`, `Outfit-Bold.ttf`.
- Commande : `cd scripts/guides-races && python3 -c "import data_all; from guide import build_guide; [build_guide(s) for s in data_all.GUIDES]"` puis copier les PDF dans `public/guides-races/` et déclarer chaque race dans `src/data/breedGuides.ts`.
- Règles éditoriales : aucun tiret long, aucune construction négative, « Guardiens est gratuit », rencontre facultative, gardiens à proximité.
