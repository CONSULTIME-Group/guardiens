/**
 * Lot MENTIONS1 : coordonnées de l'éditeur affichées dans les mentions légales.
 * Le numéro de téléphone est demandé par l'article 1-1 de la LCEN. S'il
 * vaut null, la ligne ne s'affiche pas. Format attendu : "01 23 45 67 89".
 */
export const EDITOR_PHONE: string | null = "04 87 61 09 56";

/** "01 23 45 67 89" devient "tel:+33123456789". */
export function phoneHref(phone: string): string {
  return `tel:+33${phone.replace(/\D/g, "").replace(/^0/, "")}`;
}

/** Marque verbale : demande publiée, enregistrement attendu en 2027. */
export const TRADEMARK = {
  name: "GUARDIENS",
  number: "5320712",
  filedOn: "15 novembre 2026",
} as const;
