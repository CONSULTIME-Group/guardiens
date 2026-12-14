/**
 * Lot LIS8 (14/12/2026, maquette « Candidature · après » du canevas v6) : débuts de phrase que le
 * gardien ajoute d'un toucher au mot de candidature, au téléphone. Il les complète lui-même :
 * rien n'est affirmé à sa place, sauf les dates de l'annonce qu'il a sous les yeux.
 */
export type ApplicationIdea = { label: string; text: string };

export function applicationIdeas(startDate?: string | null, endDate?: string | null): ApplicationIdea[] {
  // Lot LIS8b : le mot prérempli (CAND2) dit déjà les dates ; on n'en propose plus une seconde fois.
  void startDate; void endDate;
  return [
    { label: "Comment je viens", text: "Pour venir, je " },
    { label: "Mon expérience", text: "Avec les animaux, j'ai l'habitude de " },
    { label: "Une question", text: "J'aimerais savoir " },
  ];
}
