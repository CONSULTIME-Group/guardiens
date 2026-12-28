/**
 * Dit si le champ libre `medication` décrit un vrai traitement.
 * Beaucoup de propriétaires y écrivent « Aucune », « Non », « Rien ».
 * Seules des réponses entières et connues valent « aucun » : au moindre doute,
 * le texte s'affiche, car le gardien en a besoin.
 */
import { normalize } from "@/lib/normalize";

const NONE = new Set([
  "aucun", "aucune", "aucuns", "aucunes", "non", "rien", "neant", "ras", "sans", "n/a", "na", "0",
  "aucun traitement", "aucun medicament", "aucune medication", "pas de traitement", "pas de medicament", "pas de medicaments",
]);

export const hasMedication = (value: string | null | undefined): value is string => {
  if (typeof value !== "string") return false;
  const v = normalize(value).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[\s.!,;-]+$/, "").trim();
  return v.length > 0 && !NONE.has(v);
};
