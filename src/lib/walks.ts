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
  review_note?: string | null;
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
  if (msg.includes("WALK_NAME_REQUIRED")) return "Donnez un nom à la balade, 6 caractères au moins.";
  if (msg.includes("WALK_DETAILS_REQUIRED")) return "Indiquez la distance et le parcours de la balade.";
  if (msg.includes("WALK_MEMBER_BODY_SHORT")) return "Décrivez la balade en deux phrases au moins : 150 caractères et 25 mots.";
  if (msg.includes("WALK_TOO_MANY_PENDING")) return "Trois de vos balades attendent déjà leur relecture. La suivante pourra partir dès qu'une sera publiée.";
  if (msg.includes("WALK_SIT_NOT_YOURS")) return "Cette garde est rattachée à un autre compte.";
  if (msg.includes("WALK_NO_GUIDE")) return "Les balades rejoignent un guide de ville à 25 km au plus du départ. Choisissez un départ plus proche d'une ville du guide.";
  if (msg.includes("WALK_CITY_REQUIRED")) return "Indiquez la commune de la balade.";
  if (msg.includes("WALK_NOTE_REQUIRED")) return "Écrivez un mot à l'auteur.";
  if (msg.includes("WALK_OWN_WALK")) return "C'est votre balade.";
  if (msg.includes("WALK_NOT_ACTIVE")) return "Le merci s'ouvre aux membres venus ces 90 derniers jours.";
  if (msg.includes("WALK_THANKS_LIMIT")) return "Dix mercis aujourd'hui : la suite demain.";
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

/* ---- Lot CLE5b2a (09/12/2026) : balades des membres ---------------------------- */

/**
 * Règles d'une balade de membre (lot CLE5b2c, 09/12/2026, migration 0220,
 * déclencheur walks_member_rules, appliqué à l'envoi et à la publication) :
 * nom de 6 signes, texte de 150 signes et 25 mots, distance et parcours.
 */
export const MEMBER_WALK_NAME_MIN = 6;
export const MEMBER_WALK_BODY_MIN = 150;
export const MEMBER_WALK_WORDS_MIN = 25;

/** Mots d'au moins deux lettres, comme la base (regexp [[:alpha:]]{2,}). */
export function walkWordCount(text: string): number {
  return (text.match(/\p{L}{2,}/gu) ?? []).length;
}
/** Fiche indexable au-delà de ce seuil, avec une photo (get_public_walk). */
export const WALK_INDEXABLE_BODY_MIN = 300;
export const MEMBER_WALK_PHOTOS_MAX = 3;

export interface MemberWalkDraft extends DogWalkDraft {
  name: string;
  photos: string[];
}

export function emptyMemberWalk(): MemberWalkDraft {
  return { ...EMPTY_DOG_WALK, name: "", photos: [], shareInGuide: true };
}

export type MemberWalkError = DogWalkError | "name" | "distance" | "shape";

export function memberWalkErrors(d: MemberWalkDraft): MemberWalkError[] {
  const errors: MemberWalkError[] = dogWalkErrors(d).filter((e) => e !== "body");
  if (d.name.trim().length < MEMBER_WALK_NAME_MIN) errors.push("name");
  if (!d.distanceBand) errors.push("distance");
  if (!d.shape) errors.push("shape");
  const len = d.body.trim().length;
  if (len < MEMBER_WALK_BODY_MIN || len > WALK_BODY_MAX || walkWordCount(d.body) < MEMBER_WALK_WORDS_MIN) errors.push("body");
  return errors;
}

export function memberWalkPayload(d: MemberWalkDraft, city: string, guideSlug?: string | null) {
  return {
    ...dogWalkPayload(d, city),
    name: d.name.trim(),
    guide_slug: guideSlug ?? null,
    photos: d.photos.slice(0, MEMBER_WALK_PHOTOS_MAX),
  };
}

export interface MemberWalkRow {
  id: string;
  status: "en_relecture" | "a_corriger" | "publiee" | "refusee" | "retiree" | "prive";
  name: string | null;
  city: string;
  guide_slug: string | null;
  slug: string | null;
  start_place_id: string | null;
  start_label: string;
  start_lat: number;
  start_lng: number;
  duration_min: number;
  distance_band: WalkDistanceBand | null;
  shape: WalkShape | null;
  leash: WalkLeash;
  water: boolean;
  shade: boolean;
  body: string;
  photos: string[];
  source_sit_id: string | null;
  review_note: string | null;
}

export function draftFromMemberWalk(w: MemberWalkRow): MemberWalkDraft {
  return {
    ...emptyMemberWalk(),
    startPlaceId: w.start_place_id,
    startLabel: w.start_label,
    startLat: w.start_lat,
    startLng: w.start_lng,
    durationMin: (WALK_DURATIONS as readonly number[]).includes(w.duration_min) ? (w.duration_min as WalkDuration) : null,
    distanceBand: w.distance_band,
    shape: w.shape,
    leash: w.leash,
    water: w.water,
    shade: w.shade,
    body: w.body,
    name: w.name ?? "",
    photos: w.photos ?? [],
  };
}

export interface CityWalkCard {
  slug: string;
  guide_slug: string;
  name: string;
  city: string;
  start_label: string;
  start_lat: number;
  start_lng: number;
  duration_min: number;
  distance_band: WalkDistanceBand | null;
  shape: WalkShape | null;
  leash: WalkLeash;
  water: boolean;
  shade: boolean;
  from_sit: boolean;
  photo: string | null;
  thanks: number;
}

export interface PublicWalk extends Omit<CityWalkCard, "photo"> {
  id: string;
  kind: "chien" | "membre";
  guide_city: string | null;
  body: string;
  photos: string[];
  published_at: string | null;
  reviewed_at: string | null;
  author_first_name: string | null;
  author_id: string | null;
  thanked: boolean;
  own: boolean;
  indexable: boolean;
}

export function walkPath(guideSlug: string, slug: string): string {
  return `/guides/${guideSlug}/balades/${slug}`;
}

export function shareWalkPath(opts: { guide?: string | null; sit?: string | null; edit?: string | null }): string {
  const q = new URLSearchParams();
  if (opts.guide) q.set("ville", opts.guide);
  if (opts.sit) q.set("garde", opts.sit);
  if (opts.edit) q.set("modifier", opts.edit);
  const s = q.toString();
  return `/balades/partager${s ? `?${s}` : ""}`;
}

/** Repères courts d'une balade : « 45 min · 2 à 4 km · Boucle · En laisse ». */
export function walkTags(w: Pick<CityWalkCard, "duration_min" | "distance_band" | "shape" | "leash" | "water"> & { shade?: boolean }): string[] {
  const tags: string[] = [];
  const d = walkDurationLabel(w.duration_min);
  if (d) tags.push(d);
  if (w.distance_band) tags.push(WALK_DISTANCE_LABELS[w.distance_band]);
  if (w.shape) tags.push(WALK_SHAPE_LABELS[w.shape]);
  if (w.leash && w.leash !== "inconnu") tags.push(WALK_LEASH_LABELS[w.leash]);
  if (w.water) tags.push("Point d'eau");
  if (w.shade) tags.push("Ombre");
  return tags;
}

const MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

/** Phrase de la fiche, faits écrits en texte pour les lecteurs et les moteurs. */
export function walkSummarySentence(w: Pick<PublicWalk, "shape" | "distance_band" | "start_label" | "city" | "duration_min" | "shade" | "leash" | "water" | "reviewed_at">): string {
  const shape = w.shape === "boucle" ? "Boucle" : w.shape === "aller_retour" ? "Aller-retour" : "Balade";
  const dist = w.distance_band ? ` de ${WALK_DISTANCE_LABELS[w.distance_band]}` : "";
  const spoken: Record<number, string> = { 30: "30 minutes", 45: "45 minutes", 60: "une heure", 90: "une heure et demie", 120: "deux heures ou plus" };
  const parts = [`${shape}${dist} au départ de ${w.start_label}, à ${w.city}.`];
  if (spoken[w.duration_min]) parts.push(`Comptez ${spoken[w.duration_min]} de marche${w.shade ? ", en grande partie à l'ombre" : ""}.`);
  if (w.leash === "laisse") parts.push("Chien en laisse sur le parcours.");
  if (w.leash === "liberte") parts.push("Liberté possible par endroits, selon les règles affichées sur place.");
  if (w.water) parts.push("Point d'eau sur le chemin.");
  if (w.reviewed_at && /^\d{4}-\d{2}/.test(w.reviewed_at)) {
    parts.push(`Balade relue par l'équipe Guardiens en ${MONTHS[Number(w.reviewed_at.slice(5, 7)) - 1]} ${w.reviewed_at.slice(0, 4)}.`);
  }
  return parts.join(" ");
}

export async function saveMemberWalk(payload: ReturnType<typeof memberWalkPayload>, sitId: string | null, walkId: string | null): Promise<MemberWalkRow> {
  const { data, error } = await supabase.rpc("walk_save_member" as never, { p_walk: payload, p_sit: sitId, p_walk_id: walkId } as never);
  if (error) throw error;
  return data as unknown as MemberWalkRow;
}

export async function fetchMyMemberWalks(): Promise<MemberWalkRow[]> {
  const { data, error } = await supabase.rpc("walk_my_member_walks" as never);
  if (error || !Array.isArray(data)) return [];
  return data as unknown as MemberWalkRow[];
}

export async function fetchCityWalks(guideSlug: string, limit = 6): Promise<{ total: number; walks: CityWalkCard[] }> {
  const { data, error } = await supabase.rpc("get_city_walks" as never, { p_guide_slug: guideSlug, p_limit: limit } as never);
  const d = data as unknown as { total?: number; walks?: CityWalkCard[] } | null;
  if (error || !d || !Array.isArray(d.walks)) return { total: 0, walks: [] };
  return { total: d.total ?? d.walks.length, walks: d.walks };
}

export async function fetchPublicWalk(guideSlug: string, slug: string): Promise<PublicWalk | null> {
  const { data, error } = await supabase.rpc("get_public_walk" as never, { p_guide_slug: guideSlug, p_slug: slug } as never);
  if (error || !data) return null;
  return data as unknown as PublicWalk;
}

export async function thankWalk(walkId: string): Promise<number> {
  const { data, error } = await supabase.rpc("walk_thank" as never, { p_walk: walkId } as never);
  if (error) throw error;
  return Number(data) || 0;
}

export interface AdminWalkRow extends MemberWalkRow {
  kind: "chien" | "membre";
  start_from_guide: boolean;
  auto_flags: string[];
  created_at: string;
  updated_at: string;
  from_sit: boolean;
  author_id: string;
  author_first_name: string | null;
  home_km: number | null;
}

export async function fetchAdminWalkQueue(): Promise<AdminWalkRow[]> {
  const { data, error } = await supabase.rpc("walk_admin_queue" as never);
  if (error) throw error;
  return Array.isArray(data) ? (data as unknown as AdminWalkRow[]) : [];
}

export type WalkDecision = "publiee" | "a_corriger" | "refusee" | "retiree";

export async function reviewWalk(walkId: string, decision: WalkDecision, note: string | null): Promise<{ slug: string | null; guide_slug: string | null }> {
  const { data, error } = await supabase.rpc("walk_review" as never, { p_walk: walkId, p_decision: decision, p_note: note } as never);
  if (error) throw error;
  return data as unknown as { slug: string | null; guide_slug: string | null };
}
