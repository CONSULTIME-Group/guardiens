/**
 * Lot ALM14 : pages où Alma ne pose aucune bulle d'elle-même. On lui parle
 * partout, par son portrait en haut ou par le menu.
 *
 * - /dashboard : l'accueil porte déjà sa ligne.
 * - /sits/create et /publier : un choix ou un formulaire est en cours.
 * - une conversation : la place est aux messages.
 */
export function isAlmaBubbleHiddenOn(pathname: string): boolean {
  return ["/dashboard", "/sits/create", "/publier"].includes(pathname) || /^\/messages\/[\w-]+\/?$/.test(pathname);
}
