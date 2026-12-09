/**
 * Lot CLE5b1 (09/12/2026) : balades, base et balade préférée du chien.
 * Maquette CLE4 et CLE5 revue le 09/12 (https://claude.ai/artifact/B5pdvc722AVhJZWzU9j5Wp) :
 * aucun tracé, un point de départ public choisi dans les lieux du guide de la
 * commune (sinon posé sur la carte), des repères à toucher et deux phrases.
 * Migration 0216 (repère cle5b1_balades) : écritures par walk_save_dog,
 * lecture par get_property_walk (un visiteur ne lit ni le départ ni le texte).
 */
import { supabase } from "@/integrations/supabase/client";

export const WALK_DURATIONS = [30, 45, 60, 90, 120] as const;
export type WalkDuration = (typeof WALK_DURATIONS)[number];

export const WALK_DISTANCE_BANDS = ["1_2", "2_4", "4_7", "7_plus"] as const;
export type WalkDistanceBand = (typeof WALK_DISTANCE_BANDS)[number];

export const WALK_SHAPES = ["boucle", "aller_retour"] as const;
export type WalkShape = (typeof WALK_SHAPES)[number];

export const WALK_LEASHES = ["laisse", "liberte", "inconnu"] as const;
export type WalkLeash = (typeof WALK_LEASHES)[number];

export const WALK_BODY_MIN = 20;
export const WALK_BODY_MAX = 600;
/** Départ à moins de 300 m du domicile : refusé par la base (WALK_START_TOO_CLOSE). */
export const WALK_MIN_DISTANCE_FROM_HOME_KM = 0.3;

export function walkDurationLabel(min: number | null | undefined): string | null {
  switch (min) {
    case 30: return "30 min";
    case 45: return "45 min";
    case 60: return "1 h";
    case 90: return "1 h 30";
    case 120: return "2 h et plus";
    default: return null;
  }
}

export const WALK_DISTANCE_LABELS: Record<WalkDistanceBand, string> = {
  "1_2": "1 à 2 km",
  "2_4": "2 à 4 km",
  "4_7": "4 à 7 km",
  "7_plus": "7 km et plus",
};

export const WALK_SHAPE_LABELS: Record<WalkShape, string> = {
  boucle: "Boucle",
  aller_retour: "Aller-retour",
};

export const WALK_LEASH_LABELS: Record<WalkLeash, string> = {
  laisse: "En laisse",
  liberte: "Liberté possible",
  inconnu: "Je ne sais pas",
};

export const WALK_FOREST_LEASH_NOTE =
  "En forêt, du 15 avril au 30 juin, laisse obligatoire hors des allées.";

export const WALK_START_TOO_CLOSE_MESSAGE =
  "Choisissez un point public un peu plus loin : parking, place, entrée du chemin.";

export type WalkViewer = "owner" | "member" | "visitor";

export interface WalkStartPlace {
  id: string;
  name: string;
  category: "walk_trail" | "general_park" | "dog_park" | string;
  latitude: number;
  longitude: number;
  detail: string | null;
}

export const WALK_PLACE_KIND_LABELS: Record<string, string> = {
  walk_trail: "Sentier",
  general_park: "Parc",
  dog_park: "Espace canin",
};

export function walkPlaceSubLabel(place: Pick<WalkStartPlace, "category" | "detail">): string {
  const kind = WALK_PLACE_KIND_LABELS[place.category] ?? "Lieu";
  const detail = place.detail ? place.detail.replace(/\s+de\s+.+$/u, "") : null;
  return detail ? `${kind} · ${detail}` : kind;
}

/** Ce que rend get_property_walk : champs selon le lecteur. */
export interface PropertyWalk {
  viewer: WalkViewer;
  id?: string;
  city: string;
  start_label?: string;
  start_lat?: number;
  start_lng?: number;
  start_place_id?: string | null;
  duration_min: number;
  distance_band: WalkDistanceBand | null;
  shape: WalkShape | null;
  leash?: WalkLeash;
  water: boolean;
  shade: boolean;
  body?: string;
  share_in_guide?: boolean;
  status?: string;
}

export interface DogWalkDraft {
  startPlaceId: string | null;
  startLabel: string;
  startLat: number | null;
  startLng: number | null;
  durationMin: WalkDuration | null;
  distanceBand: WalkDistanceBand | null;
  shape: WalkShape | null;
  leash: WalkLeash;
  water: boolean;
  shade: boolean;
  body: string;
  shareInGuide: boolean;
}

export const EMPTY_DOG_WALK: DogWalkDraft = {
  startPlaceId: null,
  startLabel: "",
  startLat: null,
  startLng: null,
  durationMin: null,
  distanceBand: null,
  shape: null,
  leash: "inconnu",
  water: false,
  shade: false,
  body: "",
  shareInGuide: false,
};

export function draftFromWalk(walk: PropertyWalk | null): DogWalkDraft {
  if (!walk || walk.viewer !== "owner") return { ...EMPTY_DOG_WALK };
  return {
    startPlaceId: walk.start_place_id ?? null,
    startLabel: walk.start_label ?? "",
    startLat: walk.start_lat ?? null,
    startLng: walk.start_lng ?? null,
    durationMin: (WALK_DURATIONS as readonly number[]).includes(walk.duration_min) ? (walk.duration_min as WalkDuration) : null,
    distanceBand: walk.distance_band,
    shape: walk.shape,
    leash: walk.leash ?? "inconnu",
    water: !!walk.water,
    shade: !!walk.shade,
    body: walk.body ?? "",
    shareInGuide: !!walk.share_in_guide,
  };
}

export type DogWalkError = "start" | "duration" | "body";

/** Contrôles du formulaire, mêmes bornes que la base. */
export function dogWalkErrors(d: DogWalkDraft): DogWalkError[] {
  const errors: DogWalkError[] = [];
  if (d.startLat == null || d.startLng == null || d.startLabel.trim().length < 2) errors.push("start");
  if (d.durationMin == null) errors.push("duration");
  const len = d.body.trim().length;
  if (len < WALK_BODY_MIN || len > WALK_BODY_MAX) errors.push("body");
  return errors;
}

export function dogWalkPayload(d: DogWalkDraft, city: string, departementCode?: string | null) {
  return {
    city: city.trim(),
    departement_code: departementCode ?? null,
    start_place_id: d.startPlaceId,
    start_label: d.startLabel.trim(),
    start_lat: d.startLat,
    start_lng: d.startLng,
    duration_min: d.durationMin,
    distance_band: d.distanceBand,
    shape: d.shape,
    leash: d.leash,
    water: d.water,
    shade: d.shade,
    body: d.body.trim(),
    share_in_guide: d.shareInGuide,
  };
}

/** Phrase lue par un visiteur, sans départ ni texte. */
export function visitorWalkSentence(walk: Pick<PropertyWalk, "city" | "duration_min" | "shape" | "water" | "distance_band">): string {
  const spoken: Record<number, string> = {
    30: "Une demi-heure", 45: "Trois quarts d'heure", 60: "Une heure", 90: "Une heure et demie", 120: "Deux heures ou plus",
  };
  const duration = spoken[walk.duration_min];
  const parts: string[] = [];
  parts.push(duration ? `${duration} de balade` : "Une balade");
  parts[0] += walk.city ? ` à ${walk.city}` : "";
  if (walk.shape === "boucle") parts.push("en boucle");
  if (walk.shape === "aller_retour") parts.push("en aller-retour");
  if (walk.distance_band) parts.push(`sur ${WALK_DISTANCE_LABELS[walk.distance_band]}`);
  let sentence = parts.join(", ");
  if (walk.water) sentence += ", avec un point d'eau sur le chemin";
  return `${sentence}.`;
}

export function walkErrorMessage(error: unknown): string {
  const msg = String((error as { message?: string } | null)?.message ?? error ?? "");
  if (msg.includes("WALK_START_TOO_CLOSE")) return WALK_START_TOO_CLOSE_MESSAGE;
  if (msg.includes("WALK_START_REQUIRED")) return "Choisissez le point de départ de la balade.";
  if (msg.includes("WALK_BODY_TOO_SHORT")) return "Ajoutez une ou deux phrases sur la balade.";
  if (msg.includes("WALK_NOT_OWNER")) return "Cette balade est rattachée à un autre logement.";
  return "L'enregistrement n'a pas abouti. Réessayez dans un instant.";
}

export async function fetchStartPlaces(city: string): Promise<WalkStartPlace[]> {
  if (!city || city.trim().length < 2) return [];
  const { data, error } = await supabase.rpc("walk_start_places" as never, { p_city: city } as never);
  if (error || !Array.isArray(data)) return [];
  return data as unknown as WalkStartPlace[];
}

export async function fetchPropertyWalk(propertyId: string): Promise<PropertyWalk | null> {
  const { data, error } = await supabase.rpc("get_property_walk" as never, { p_property: propertyId } as never);
  if (error || !data) return null;
  return data as unknown as PropertyWalk;
}

export async function saveDogWalk(propertyId: string, payload: ReturnType<typeof dogWalkPayload>): Promise<PropertyWalk> {
  const { data, error } = await supabase.rpc("walk_save_dog" as never, { p_property: propertyId, p_walk: payload } as never);
  if (error) throw error;
  return { ...(data as unknown as PropertyWalk), viewer: "owner" };
}
