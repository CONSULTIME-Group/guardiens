/**
 * Lot PHOTO10 (31/12/2026) : le nom d'une photo du foyer, à l'écran du membre et sur sa fiche publique.
 * Les mots du membre d'abord, puis ce que l'analyse a reconnu. Rien d'autre ne s'invente.
 */
import type { PhotoRoom } from "../../supabase/functions/_shared/home-photo-rooms.ts";

export type { PhotoRoom };
export type NamedPhoto = { caption: string | null; shows?: string | null };
export type PhotoChoice = { label: string; caption: string; shows: PhotoRoom };

const LABELS: Partial<Record<PhotoRoom, string>> = {
  salon: "Salon", cuisine: "Cuisine", salle_a_manger: "Salle à manger", chambre: "Chambre", salle_de_bain: "Salle de bain",
  bureau: "Bureau", interieur: "Une pièce", facade: "La façade", jardin: "Jardin", terrasse: "Terrasse", piscine: "Piscine", alentours: "Les alentours",
};
const HOME: readonly string[] = ["salon", "cuisine", "salle_a_manger", "chambre", "salle_de_bain", "bureau", "interieur", "facade", "jardin", "terrasse", "piscine"];

/** Vide : la photo attend son nom. */
export const photoName = (p: NamedPhoto): string => (p.caption ?? "").trim() || (LABELS[p.shows as PhotoRoom] ?? "");

/** La maison est à l'image. Une photo jamais regardée compte pour la maison si le membre l'a légendée. */
export const isHomePhoto = (p: NamedPhoto): boolean => (p.shows ? HOME.includes(p.shows) : !!(p.caption ?? "").trim());

export const showsBedroom = (p: NamedPhoto): boolean => p.shows === "chambre" || /chambre/i.test(p.caption ?? "");

const pick = (shows: PhotoRoom, label = LABELS[shows] ?? ""): PhotoChoice => ({ label, caption: label, shows });

export const GUEST_ROOM = pick("chambre", "Chambre du gardien");

/** Les choix de la fenêtre « Que montre cette photo ? » : un geste, un nom. */
export const photoChoices = (petNames: string[]): Array<{ title: string; choices: PhotoChoice[] }> => [
  { title: "Dedans", choices: [pick("salon"), pick("cuisine"), pick("salle_a_manger"), pick("chambre"), GUEST_ROOM, pick("salle_de_bain"), pick("bureau")] },
  { title: "Dehors", choices: [pick("facade"), pick("jardin"), pick("terrasse"), pick("piscine"), pick("alentours")] },
  { title: "Qui vit ici", choices: [...[...new Set(petNames.map((n) => n.trim()).filter(Boolean))].slice(0, 12).map((n) => pick("animal", n)), pick("personne", "Moi")] },
];

/** Les premières photos à prendre, quand il n'y en a aucune. */
export const FIRST_PHOTOS: PhotoChoice[] = [pick("salon"), GUEST_ROOM, pick("jardin")];
