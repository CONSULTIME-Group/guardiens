// Lot REG1 (30/12/2026) : ce qui retient la suppression d'un compte.
// Une candidature compte tant que l'annonce peut encore donner lieu à une
// garde. Avant, une garde terminée depuis des mois bloquait son gardien :
// 13 membres sans aucune issue au 30/12/2026.
// Module pur : lu par la fonction serveur et par l'écran Paramètres.

/** Annonces closes : plus rien à finaliser ni à annuler. */
export const CLOSED_SIT_STATUSES = ["completed", "archived", "cancelled", "expired"] as const;

/** Candidatures qui engagent encore. */
export const COMMITTING_APPLICATION_STATUSES = ["pending", "accepted"] as const;

export function applicationStillCommits(appStatus: unknown, sitStatus: unknown): boolean {
  return (COMMITTING_APPLICATION_STATUSES as readonly string[]).includes(String(appStatus)) &&
    !(CLOSED_SIT_STATUSES as readonly string[]).includes(String(sitStatus));
}
