/**
 * Lot PHOTO11 (31/12/2026), demande de Jérémie : une belle couverture, et personne de bloqué.
 * Une photo peut être refusée en couverture. L'annonce, elle, part toujours : avec un dessin en attendant.
 */
import { supabase } from "@/integrations/supabase/client";
import { analyzeHomePhoto } from "@/lib/homePhotos";
import { isHomePhoto, photoName } from "@/lib/homePhotoNames";

/** Adresse complète : la même image sert aux cartes, aux emails et aux partages. */
export const COVER_DRAWING_URL = "https://guardiens.fr/couverture/dessin-maison.webp";
export const isCoverDrawing = (url: string | null | undefined): boolean => !!url && url.includes("/couverture/dessin-");

/** Sur 100, note interne : elle reste hors de l'écran du membre. */
export const COVER_MIN_SCORE = 50;
/** Écart utile pour proposer mieux : la même photo notée deux fois a varié de 12 points au plus (22 photos, 31/12/2026). */
export const COVER_BETTER_BY = 15;

export interface CoverPhoto {
  id: string;
  photo_url: string;
  caption: string | null;
  shows: string | null;
  score: number | null;
  issues: string[];
}
export type CoverProblem = "personne" | "hors_sujet" | "faible";

const OFF_TOPIC = ["autre", "alentours"];

/** null : la photo convient, ou personne ne l'a encore regardée. Le doute profite toujours au membre. */
export function coverProblem(p: Pick<CoverPhoto, "shows" | "score">): CoverProblem | null {
  if (p.shows === "personne") return "personne";
  if (p.shows && OFF_TOPIC.includes(p.shows)) return "hors_sujet";
  return p.score !== null && p.score < COVER_MIN_SCORE ? "faible" : null;
}

export const bestCover = (photos: readonly CoverPhoto[]): CoverPhoto | null =>
  photos.filter((p) => !coverProblem(p)).reduce<CoverPhoto | null>((b, p) => (!b || (p.score ?? 0) > (b.score ?? 0) ? p : b), null);

export type CoverStep = "publier" | "choisir" | "refuser" | "maison";

/**
 * - publier : la couverture convient, rien à demander ;
 * - choisir : plusieurs photos et aucun choix, ou une bien meilleure à côté ;
 * - refuser : aucune photo ne peut servir de couverture ;
 * - maison : la couverture convient (un animal), et aucune photo ne montre la maison.
 */
export function coverStep(photos: readonly CoverPhoto[], current: string | null, chosen: boolean): CoverStep {
  if (isCoverDrawing(current)) return "publier";
  const now = photos.find((p) => p.photo_url === current) ?? null;
  // Une couverture hors de la galerie (photo du logement, photo d'un animal) garde son bénéfice du doute.
  if (current && !now) return "publier";
  if (!now) return "refuser";
  if (coverProblem(now)) return bestCover(photos) ? "choisir" : "refuser";
  if (photos.every((p) => p.shows !== null && !isHomePhoto(p))) return "maison";
  return photos.length > 1 && !chosen ? "choisir" : "publier";
}

/** Une photo nettement mieux notée que la couverture d'une annonce en ligne. */
export function betterCover(photos: readonly CoverPhoto[], current: string | null): CoverPhoto | null {
  const now = photos.find((p) => p.photo_url === current);
  const best = bestCover(photos);
  if (!now || !best || best.photo_url === current || now.score === null || best.score === null) return null;
  return coverProblem(now) || best.score - now.score >= COVER_BETTER_BY ? best : null;
}

const SAYS: Array<[string, string]> = [
  ["flou", "Elle est un peu floue. Reprise bien stable, elle sera parfaite."],
  ["sombre", "Elle est un peu sombre. De jour, rideaux ouverts, elle donnera envie."],
  ["désordre", "La pièce est belle. Quelques objets rangés, et on ne verra qu'elle."],
  ["surexposée", "Il y a beaucoup de lumière en face. Dos à la fenêtre, la pièce se verra mieux."],
  ["cadrage_serré", "Reculez d'un pas : on verra mieux la maison."],
  ["trop_loin", "Rapprochez-vous un peu : la maison se perd dans l'image."],
  ["mauvaise_perspective", "Tenez le téléphone droit, à hauteur des yeux, et reprenez-la."],
  ["basse_résolution", "L'image est petite. Prise avec le téléphone, elle sera plus nette."],
];

/** Ce qu'Alma dit d'une photo : une phrase tirée de l'analyse, ou rien. */
export function almaSays(p: CoverPhoto): string | null {
  const problem = coverProblem(p);
  if (problem === "personne") return "Elle vous montre bien. Le gardien veut aussi voir où il va vivre.";
  if (problem === "hors_sujet") return "Montrez plutôt la maison : c'est là que le gardien va vivre.";
  const said = SAYS.find(([k]) => p.issues.includes(k))?.[1];
  if (problem) return said ?? "De jour et bien cadrée, elle donnera plus envie.";
  if (p.score === null) return null;
  if (p.shows === "animal") return "On a tout de suite envie de le rencontrer.";
  if (p.score >= 75) return "Très belle photo : on s'y voit déjà.";
  return said ?? "On voit bien où l'on va vivre.";
}

export const coverName = (p: CoverPhoto): string => photoName(p) || "Votre photo";

/** Les photos du membre, avec ce que l'analyse en dit. null : lecture impossible, on ne retient personne. */
export async function loadCoverPhotos(userId: string): Promise<CoverPhoto[] | null> {
  const [gallery, insights] = await Promise.all([
    supabase.from("owner_gallery").select("id, photo_url, caption, shows, position").eq("user_id", userId).order("position", { ascending: true }).limit(40),
    supabase.from("owner_gallery_insights" as never).select("photo_url, score, issues").eq("user_id", userId).limit(200),
  ]);
  if (gallery.error) return null;
  // Notes illisibles : les photos restent sans note, donc acceptées.
  if (insights.error) console.warn("[couverture] notes non lues", insights.error);
  const by = new Map(((insights.data ?? []) as unknown as Array<{ photo_url: string; score: number | null; issues: string[] | null }>).map((i) => [i.photo_url, i]));
  return ((gallery.data ?? []) as unknown as Array<Omit<CoverPhoto, "score" | "issues">>).map((g) => ({
    id: g.id, photo_url: g.photo_url, caption: g.caption, shows: g.shows ?? null,
    score: by.get(g.photo_url)?.score ?? null, issues: by.get(g.photo_url)?.issues ?? [],
  }));
}

/** Regarde une photo et rend la fiche à jour. Deux notes : la meilleure compte. */
export async function lookAgain(userId: string, p: CoverPhoto, timeoutMs = 9_000): Promise<CoverPhoto> {
  const r = await analyzeHomePhoto(userId, p.photo_url, timeoutMs);
  if (!r) return p;
  const better = p.score !== null && (r.insight.score ?? 0) < p.score;
  return { ...p, shows: p.shows ?? r.room, score: better ? p.score : r.insight.score, issues: better ? p.issues : r.insight.issues };
}

/** Portraits, tickets et hors sujet restent hors de la galerie d'une annonce ; sa couverture y reste toujours. */
export const inListing = (p: { photo_url?: string | null; shows?: string | null }, cover?: string | null): boolean =>
  p.photo_url === cover || (p.shows !== "personne" && p.shows !== "autre");

/**
 * Lot PHOTO13 : les photos de la page d'une annonce. Le dessin choisi en couverture s'y montre en premier.
 * Les photos du logement ne servent qu'à défaut de galerie, et jamais pour ramener une photo écartée.
 */
export function listingPhotos(
  gallery: ReadonlyArray<{ photo_url?: string | null; shows?: string | null }>,
  propertyPhotos: readonly string[] | null | undefined,
  cover?: string | null,
  isOwner = false,
): string[] {
  const shown = gallery.filter((g) => isOwner || inListing(g, cover)).map((g) => g.photo_url).filter((u): u is string => !!u);
  const known = new Set(gallery.map((g) => g.photo_url));
  const photos = shown.length > 0 ? shown : (propertyPhotos ?? []).filter((u) => !known.has(u));
  return cover && isCoverDrawing(cover) ? [cover, ...photos] : photos;
}
