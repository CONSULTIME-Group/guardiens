/**
 * Photos du logement : conseils, compte et chemin. La question posée avant de publier est l'écran de
 * couverture (lot PHOTO11, src/components/sits/cover/useCoverGate.tsx).
 */

export const PUBLISH_PHOTO_PROMPT_TIPS =
  "Trois photos suffisent : la maison vue de l'extérieur, la pièce de vie, la chambre du gardien. Prises en journée, nettes, pièces rangées.";

export const PUBLISH_PHOTO_PROMPT_ADD_LABEL = "Ajouter des photos";

/** Chemin de l'étape photos du logement. */
export const PUBLISH_PHOTO_PROMPT_HREF = "/owner-profile?section=housing";

/** Adresses des photos du logement (properties.photos), chaînes non vides. */
export function propertyPhotoUrls(photos: unknown): string[] {
  if (!Array.isArray(photos)) return [];
  return photos.filter((p): p is string => typeof p === "string" && p.trim() !== "");
}

export function countPropertyPhotos(photos: unknown): number {
  return propertyPhotoUrls(photos).length;
}

/**
 * Photos du logement après un ajout depuis le formulaire : l'adresse rejoint
 * la fin de la liste, une seule fois (lot PUB2).
 */
export function withUploadedPhoto(photos: unknown, url: string): string[] {
  const list = Array.isArray(photos) ? photos.filter((p): p is string => typeof p === "string" && p.trim() !== "") : [];
  return [...list.filter((p) => p !== url), url];
}
