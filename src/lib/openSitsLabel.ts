/** Lien vers les annonces, avec le nombre de gardes ouvertes quand il est connu (page guide, accueil). */
export const openSitsLabel = (n: number | null) =>
  n && n > 1 ? `Voir les ${n.toLocaleString("fr-FR")} gardes ouvertes` : "Voir les gardes ouvertes";
