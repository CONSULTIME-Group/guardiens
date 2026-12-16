/**
 * Lot REJ1 (16/12/2026, « Faudrait par contre informer le proprio qu'une fois
 * qu'il sélectionne quelqu'un les autres sont informés qu'il a fait un choix »,
 * Jérémie) : ce que le propriétaire lit avant de choisir un gardien, partout où
 * il peut le faire (conversation, liste des candidatures, fiche d'une
 * candidature, « J'ai trouvé un gardien via la plateforme »).
 */

/** « Un message préviendra Eliane et Roselyne que vous avez choisi une autre personne. » */
export function otherCandidatesNotice(names?: string[] | null): string {
  const list = (names ?? []).map((n) => n.trim()).filter(Boolean);
  if (list.length === 0) return "Un message préviendra les autres candidats que vous avez choisi une autre personne.";
  const who = list.length === 1 ? list[0] : `${list.slice(0, -1).join(", ")} et ${list[list.length - 1]}`;
  return `Un message préviendra ${who} que vous avez choisi une autre personne.`;
}

/** Lot ANNUL2 : le retour arrière d'une heure, depuis la conversation. */
export const ACCEPT_UNDO_LINE = "Vous pourrez revenir sur ce choix pendant une heure, depuis la conversation.";
