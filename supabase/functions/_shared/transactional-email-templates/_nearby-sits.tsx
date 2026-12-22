// Forme des annonces de garde transmises aux gabarits gardien (`nearbySits`).
//
// Lot REL4 (22/12/2026) : l'affichage passe par les cartes d'annonce de
// `_relance-parts.tsx` (AnnonceList). Ce fichier garde la forme des données,
// encore envoyées par evaluate-journeys et nudge-sitter-dormant, et servant de
// repli quand la liste mélangée `annonces` est absente (annoncesFromProps).

export interface NearbySitView {
  id: string
  title: string
  city?: string | null
  startDate?: string | null
  endDate?: string | null
  distanceKm?: number | null
  url: string
}
