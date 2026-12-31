/**
 * Lot PHOTO10 (31/12/2026) : le nom de ce que montre une photo du foyer.
 * Écrit par l'analyse (analyze-photo-quality) ou choisi par le membre, dans owner_gallery.shows.
 * seen_at vide : personne n'a encore regardé la photo. Rempli : l'analyse n'y revient plus,
 * le choix du membre l'emporte donc toujours.
 */
export const PHOTO_ROOMS = [
  "salon", "cuisine", "salle_a_manger", "chambre", "salle_de_bain", "bureau", "interieur",
  "facade", "jardin", "terrasse", "piscine", "alentours", "animal", "personne", "autre",
] as const;
export type PhotoRoom = (typeof PHOTO_ROOMS)[number];

export const toPhotoRoom = (v: unknown): PhotoRoom | null =>
  (PHOTO_ROOMS as readonly string[]).includes(String(v)) ? (v as PhotoRoom) : null;

/**
 * Réponse du modèle ramenée à un nom. Un animal au premier plan reste un animal : mesuré le 31/12/2026
 * sur 101 photos, un chat couché sur un lit devenait « chambre » (4 cas sur 4 corrigés par cette règle).
 */
export const roomOf = (r: { room?: unknown; subject?: unknown }): PhotoRoom | null =>
  r.subject === "animal" ? "animal" : toPhotoRoom(r.room);

/** Consigne donnée au modèle, mesurée sur des photos légendées par leurs propriétaires avant d'être posée. */
export const ROOM_PROMPT =
  "Dites enfin le nom le plus juste de ce que montre la photo (room) : salon, cuisine, salle_a_manger, chambre, salle_de_bain (salle d'eau et toilettes comprises), bureau, interieur (autre pièce, ou pièce incertaine), facade (la maison vue du dehors), jardin, terrasse (balcon et cour compris), piscine, alentours (rue, village, paysage, plage, forêt), animal (un animal au premier plan), personne (une personne au premier plan), autre (objet, document, capture d'écran). Si la photo montre deux pièces, nommez celle qui occupe le plus l'image. Dans le doute entre deux pièces, répondez interieur.";
