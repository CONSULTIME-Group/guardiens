//#region node_modules/.nitro/vite/services/ssr/assets/petLabels-DCdS3d38.js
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
var PET_ACTIVITY_LABELS = {
	calm: "Calme",
	moderate: "Modéré",
	sportive: "Sportif"
};
var PET_WALK_LABELS = {
	none: "Aucune balade",
	"30min": "30 min/jour",
	"1h": "1h/jour",
	"2h_plus": "2h+/jour"
};
var PET_ALONE_LABELS = {
	never: "Jamais seul",
	"2h": "2h max seul",
	"6h": "6h max seul",
	all_day: "Peut rester seul toute la journée"
};
/** Espèces, capitale initiale : chips, cartes, titres. */
var PET_SPECIES_LABELS = {
	dog: "Chien",
	cat: "Chat",
	horse: "Cheval",
	bird: "Oiseau",
	rodent: "Rongeur",
	fish: "Poisson",
	reptile: "Reptile",
	farm_animal: "Animal de ferme",
	nac: "NAC"
};
/** Espèces, minuscules : phrases courantes, meta descriptions, pitches. */
var PET_SPECIES_LABELS_LOWER = {
	dog: "chien",
	cat: "chat",
	horse: "cheval",
	bird: "oiseau",
	rodent: "rongeur",
	fish: "poisson",
	reptile: "reptile",
	farm_animal: "animal de ferme",
	nac: "NAC"
};
var lookup = (map, value) => {
	if (!value) return null;
	return map[value] ?? null;
};
/** Libellé d'activité, ou null si valeur inconnue (ne rien afficher). */
var petActivityLabel = (value) => lookup(PET_ACTIVITY_LABELS, value);
/** Libellé de balade, ou null si valeur inconnue (ne rien afficher). */
var petWalkLabel = (value) => lookup(PET_WALK_LABELS, value);
/** Libellé de tolérance à la solitude, ou null si inconnue. */
var petAloneLabel = (value) => lookup(PET_ALONE_LABELS, value);
/**
* Lot ANI1 : âge d'un animal, « 1 an », « 17 ans », null si absent ou nul.
*/
var petAgeLabel = (age) => {
	if (typeof age !== "number" || !Number.isFinite(age) || age <= 0) return null;
	return `${age} an${age > 1 ? "s" : ""}`;
};
/** Espèce avec capitale, ou null si inconnue. */
var petSpeciesLabel = (value) => lookup(PET_SPECIES_LABELS, value);
/** Espèce en minuscules pour les phrases, ou null si inconnue. */
var petSpeciesLabelLower = (value) => lookup(PET_SPECIES_LABELS_LOWER, value);
var PET_SPECIES_PLURAL_LOWER = {
	dog: "chiens",
	cat: "chats",
	horse: "chevaux",
	bird: "oiseaux",
	rodent: "rongeurs",
	fish: "poissons",
	reptile: "reptiles",
	farm_animal: "animaux de ferme",
	nac: "NAC"
};
/**
* Lot RCH4 : « 1 chien », « 2 chats », « 3 chevaux ». Null si l'espèce est
* inconnue ou le nombre nul (ne rien afficher).
*/
var petSpeciesCountLabel = (value, count) => {
	if (!value || !Number.isFinite(count) || count <= 0) return null;
	const word = count > 1 ? PET_SPECIES_PLURAL_LOWER[value] : PET_SPECIES_LABELS_LOWER[value];
	return word ? `${count} ${word}` : null;
};
//#endregion
export { petSpeciesCountLabel as a, petWalkLabel as c, petAloneLabel as i, petActivityLabel as n, petSpeciesLabel as o, petAgeLabel as r, petSpeciesLabelLower as s, PET_SPECIES_LABELS as t };
