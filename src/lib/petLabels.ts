/**
 * Module UNIQUE de traduction des enums animaux vers le français.
 *
 * Source de vérité des valeurs : les types Postgres en base, vérifiés le
 * 19/08/2026 via pg_enum :
 *   - activity_level : calm, moderate, sportive
 *   - alone_duration : never, 2h, 6h, all_day
 *   - walk_duration  : none, 30min, 1h, 2h_plus
 *   - pet_species    : dog, cat, horse, bird, rodent, fish, reptile,
 *                      farm_animal, nac
 *
 * Règle d'affichage : une valeur inconnue ne doit JAMAIS être rendue brute
 * à l'écran (un visiteur verrait « moderate » ou « all_day »). Les accesseurs
 * retournent `null` pour toute valeur inconnue : l'appelant masque le bloc
 * ou utilise un terme générique français (« animal »), jamais la valeur DB.
 *
 * Tout composant qui affiche un de ces champs DOIT passer par ce module.
 * Le test src/__tests__/pet-enum-labels.test.ts bloque les rendus directs.
 */

export const PET_ACTIVITY_LABELS: Record<string, string> = {
  calm: "Calme",
  moderate: "Modéré",
  sportive: "Sportif",
};

export const PET_WALK_LABELS: Record<string, string> = {
  none: "Aucune balade",
  "30min": "30 min/jour",
  "1h": "1h/jour",
  "2h_plus": "2h+/jour",
};

export const PET_ALONE_LABELS: Record<string, string> = {
  never: "Jamais seul",
  "2h": "2h max seul",
  "6h": "6h max seul",
  all_day: "Peut rester seul toute la journée",
};

/** Espèces, capitale initiale : chips, cartes, titres. */
export const PET_SPECIES_LABELS: Record<string, string> = {
  dog: "Chien",
  cat: "Chat",
  horse: "Cheval",
  bird: "Oiseau",
  rodent: "Rongeur",
  fish: "Poisson",
  reptile: "Reptile",
  farm_animal: "Animal de ferme",
  nac: "NAC",
};

/** Espèces, minuscules : phrases courantes, meta descriptions, pitches. */
export const PET_SPECIES_LABELS_LOWER: Record<string, string> = {
  dog: "chien",
  cat: "chat",
  horse: "cheval",
  bird: "oiseau",
  rodent: "rongeur",
  fish: "poisson",
  reptile: "reptile",
  farm_animal: "animal de ferme",
  nac: "NAC",
};

const lookup = (map: Record<string, string>, value: string | null | undefined): string | null => {
  if (!value) return null;
  return map[value] ?? null;
};

/** Libellé d'activité, ou null si valeur inconnue (ne rien afficher). */
export const petActivityLabel = (value: string | null | undefined): string | null =>
  lookup(PET_ACTIVITY_LABELS, value);

/** Libellé de balade, ou null si valeur inconnue (ne rien afficher). */
export const petWalkLabel = (value: string | null | undefined): string | null =>
  lookup(PET_WALK_LABELS, value);

/** Libellé de tolérance à la solitude, ou null si inconnue. */
export const petAloneLabel = (value: string | null | undefined): string | null =>
  lookup(PET_ALONE_LABELS, value);

/**
 * Lot ANI1 : âge d'un animal, « 1 an », « 17 ans », null si absent ou nul.
 */
export const petAgeLabel = (age: number | null | undefined): string | null => {
  if (typeof age !== "number" || !Number.isFinite(age) || age <= 0) return null;
  return `${age} an${age > 1 ? "s" : ""}`;
};

/** Espèce avec capitale, ou null si inconnue. */
export const petSpeciesLabel = (value: string | null | undefined): string | null =>
  lookup(PET_SPECIES_LABELS, value);

/** Espèce en minuscules pour les phrases, ou null si inconnue. */
export const petSpeciesLabelLower = (value: string | null | undefined): string | null =>
  lookup(PET_SPECIES_LABELS_LOWER, value);

const PET_SPECIES_PLURAL_LOWER: Record<string, string> = {
  dog: "chiens",
  cat: "chats",
  horse: "chevaux",
  bird: "oiseaux",
  rodent: "rongeurs",
  fish: "poissons",
  reptile: "reptiles",
  farm_animal: "animaux de ferme",
  nac: "NAC",
};

/**
 * Lot RCH4 : « 1 chien », « 2 chats », « 3 chevaux ». Null si l'espèce est
 * inconnue ou le nombre nul (ne rien afficher).
 */
export const petSpeciesCountLabel = (value: string | null | undefined, count: number): string | null => {
  if (!value || !Number.isFinite(count) || count <= 0) return null;
  const word = count > 1 ? PET_SPECIES_PLURAL_LOWER[value] : PET_SPECIES_LABELS_LOWER[value];
  return word ? `${count} ${word}` : null;
};
