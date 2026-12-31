/**
 * Lot DEP4 (16/12/2026) : « Racontez la journée », juste après la publication
 * d'une annonce (maquettes v10d du canevas, audit
 * claude/lots/audit-depot-annonce-16-decembre-2026.md sections 6 bis à 9).
 *
 * Toutes les réponses vont dans des champs qui existent : animaux (pets),
 * annonce (sits.daily_routine, sits.environments), logement (properties.
 * equipments, car_required) et profil propriétaire (owner_profiles.
 * environments, handover_preference). Une question dont la réponse est déjà
 * connue n'est pas reposée ; ce qui est connu s'affiche coché.
 */
import { ENVIRONMENTS, toEnvKeys, type EnvKey } from "@/lib/environments";
import { formatFirstName } from "@/lib/formatFirstName";

export type Alone = "never" | "2h" | "6h" | "all_day";
export type Walk = "none" | "30min" | "1h" | "2h_plus";
export type Activity = "calm" | "moderate" | "sportive";
export type Care = "aucun" | "traitement" | "regime";

export const ALONE_CHOICES: Array<{ value: Alone; label: string }> = [
  { value: "never", label: "Jamais" },
  { value: "2h", label: "2 h" },
  { value: "6h", label: "6 h" },
  { value: "all_day", label: "La journée" },
];
export const WALK_CHOICES: Array<{ value: Walk; label: string }> = [
  { value: "none", label: "Jardin seulement" },
  { value: "30min", label: "30 min" },
  { value: "1h", label: "1 h" },
  { value: "2h_plus", label: "2 h et plus" },
];
export const ACTIVITY_CHOICES: Array<{ value: Activity; label: string }> = [
  { value: "calm", label: "Calme" },
  { value: "moderate", label: "Modéré" },
  { value: "sportive", label: "Sportif" },
];
export const CARE_CHOICES: Array<{ value: Care; label: string }> = [
  { value: "aucun", label: "Aucun" },
  { value: "traitement", label: "Un traitement" },
  { value: "regime", label: "Un régime" },
];
export const MEAL_CHOICES = ["Le matin", "Matin et soir", "Trois fois", "À volonté"] as const;
export const TASK_CHOICES = ["Arroser les plantes", "Relever le courrier", "Sortir les poubelles", "Ouvrir les volets", "Le potager"] as const;
/** Libellés de equipments déjà utilisés par le profil propriétaire (maPage.ts, « equipements »). */
export const PLACE_EQUIPMENTS = ["Jardin", "Terrasse", "Piscine", "Cheminée", "WiFi", "Parking"] as const;
/** Valeurs de owner_profiles.handover_preference déjà en base (66 profils au 16/12). */
export const HANDOVER_CHOICES = [
  { value: "La veille avec nuit commune", label: "La veille, avec une nuit commune" },
  { value: "Le jour du départ", label: "Le jour du départ" },
  { value: "À distance, clés chez une personne de confiance ou boîte à clé", label: "À distance : personne de confiance ou boîte à clés" },
] as const;
export const CAR_CHOICES = [
  { value: true, label: "Une voiture est indispensable" },
  { value: false, label: "Tout se fait à pied ou en bus" },
] as const;
export { ENVIRONMENTS };

/** Motifs du départ proposés dans l'annonce express (sits.absence_reason). */
export const REASON_CHIPS = [
  { key: "vacances", label: "Vacances", sentence: "Nous partons en vacances." },
  { key: "fetes", label: "Fêtes en famille", sentence: "Nous passons les fêtes en famille." },
  { key: "travail", label: "Travail", sentence: "Nous partons pour le travail." },
  { key: "proche", label: "Un proche à aider", sentence: "Nous partons auprès d'un proche." },
  { key: "autre", label: "Autre", sentence: "" },
] as const;
export type ReasonChipKey = (typeof REASON_CHIPS)[number]["key"];

/** Vrai si la phrase du motif peut être remplacée par un choix (vide ou phrase proposée). */
export function reasonIsReplaceable(current: string, proposed: ReadonlyArray<string>): boolean {
  const t = current.trim();
  if (!t) return true;
  if (proposed.includes(t)) return true;
  return REASON_CHIPS.some((c) => c.sentence && c.sentence === t);
}

export interface StoryPet {
  id: string;
  name: string;
  species: string;
  alone_duration: string | null;
  walk_duration: string | null;
  activity_level: string | null;
  medication: string | null;
  special_needs: string | null;
}

export interface StoryInput {
  pets: StoryPet[];
  dailyRoutine: string | null;
  sitEnvironments: string[] | null;
  ownerEnvironments: string[] | null;
  propertyEnvironment: string | null;
  equipments: string[] | null;
  carAnswered: boolean;
  handover: string | null;
  /** Lot BAL2 : la balade du chien est déjà décrite (ou illisible) ; absent, la question ne se pose pas. */
  dogWalkKnown?: boolean;
}

export interface PetQuestions {
  pet: StoryPet;
  alone: boolean;
  walk: boolean;
  activity: boolean;
  care: boolean;
}

export interface StoryPlan {
  pets: PetQuestions[];
  meals: boolean;
  environments: boolean;
  /** Environnements connus (profil ou logement), proposés cochés. */
  knownEnvironments: EnvKey[];
  equipments: boolean;
  knownEquipments: string[];
  car: boolean;
  tasks: boolean;
  handover: boolean;
  /** Lot BAL2 : « La balade préférée de … », premier écran d'une annonce avec chien. */
  dogWalk: boolean;
  screens: Array<"balade" | "animaux" | "maison" | "garde">;
  count: number;
}

/** Une consigne d'au moins 40 signes compte comme une journée déjà décrite. */
export const ROUTINE_FILLED_MIN = 40;

export function planStory(i: StoryInput): StoryPlan {
  const routineFilled = (i.dailyRoutine ?? "").trim().length >= ROUTINE_FILLED_MIN;
  const pets = i.pets.map((pet) => ({
    pet,
    alone: !i.pets.length ? false : !pet.alone_duration,
    walk: pet.species === "dog" && !pet.walk_duration,
    activity: !pet.activity_level,
    care: !(pet.medication ?? "").trim() && !(pet.special_needs ?? "").trim(),
  }));
  const meals = !routineFilled && i.pets.length > 0;
  const environments = toEnvKeys(i.sitEnvironments).length === 0;
  const knownEnvironments = toEnvKeys(i.ownerEnvironments).length
    ? toEnvKeys(i.ownerEnvironments)
    : toEnvKeys([i.propertyEnvironment]);
  const knownEquipments = (i.equipments ?? []).filter((e) => (PLACE_EQUIPMENTS as readonly string[]).includes(e));
  const equipments = (i.equipments ?? []).length === 0;
  const car = !i.carAnswered;
  const tasks = !routineFilled;
  const handover = !(i.handover ?? "").trim();
  const petCount = pets.reduce((n, p) => n + Number(p.alone) + Number(p.walk) + Number(p.activity) + Number(p.care), 0);
  const animauxCount = petCount + Number(meals);
  const maisonCount = Number(environments) + Number(equipments) + Number(car);
  const gardeCount = Number(tasks) + Number(handover);
  const dogWalk = i.dogWalkKnown === false && i.pets.some((p) => p.species === "dog");
  const screens: StoryPlan["screens"] = [];
  if (dogWalk) screens.push("balade");
  if (animauxCount > 0) screens.push("animaux");
  if (maisonCount > 0) screens.push("maison");
  if (gardeCount > 0) screens.push("garde");
  return {
    pets, meals, environments, knownEnvironments, equipments, knownEquipments, car, tasks, handover, dogWalk,
    screens, count: Number(dogWalk) + animauxCount + maisonCount + gardeCount,
  };
}

export interface PetAnswers { alone?: Alone; walk?: Walk; activity?: Activity; care?: Care; careNote?: string }
export interface StoryAnswers {
  pets: Record<string, PetAnswers>;
  meals?: string;
  environments: EnvKey[];
  equipments: string[];
  car?: boolean;
  tasks: string[];
  handover?: string;
}

export function emptyAnswers(plan: StoryPlan): StoryAnswers {
  return {
    pets: {},
    environments: plan.environments ? [...plan.knownEnvironments] : [],
    equipments: [...plan.knownEquipments],
    tasks: [],
  };
}

/** Nombre de questions répondues (compteur du pied d'écran). */
export function answeredCount(plan: StoryPlan, a: StoryAnswers): number {
  let n = 0;
  for (const q of plan.pets) {
    const p = a.pets[q.pet.id] ?? {};
    if (q.alone && p.alone) n++;
    if (q.walk && p.walk) n++;
    if (q.activity && p.activity) n++;
    if (q.care && p.care) n++;
  }
  if (plan.meals && a.meals) n++;
  // Les environnements repris du profil comptent seulement une fois changés.
  const sameAsKnown = a.environments.length === plan.knownEnvironments.length
    && a.environments.every((k) => plan.knownEnvironments.includes(k));
  if (plan.environments && a.environments.length && !(plan.knownEnvironments.length && sameAsKnown)) n++;
  if (plan.equipments && a.equipments.length) n++;
  if (plan.car && a.car !== undefined) n++;
  if (plan.tasks && a.tasks.length) n++;
  if (plan.handover && a.handover) n++;
  return n;
}

// Formulations neutres (le sexe de l'animal n'est pas connu) et affirmatives.
const ALONE_TEXT: Record<Alone, string> = {
  never: "a toujours besoin de compagnie",
  "2h": "supporte la solitude deux heures au plus",
  "6h": "supporte la solitude jusqu'à six heures",
  all_day: "supporte la solitude toute la journée",
};
const WALK_TEXT: Record<Walk, string> = {
  none: "profite du jardin",
  "30min": "sort une demi-heure par jour",
  "1h": "sort une heure par jour",
  "2h_plus": "sort deux heures et plus par jour",
};
const ACTIVITY_TEXT: Record<Activity, string> = { calm: "tempérament calme", moderate: "tempérament modéré", sportive: "tempérament sportif" };
const MEAL_TEXT: Record<string, string> = {
  "Le matin": "Repas le matin.",
  "Matin et soir": "Repas matin et soir.",
  "Trois fois": "Trois repas par jour.",
  "À volonté": "Croquettes à volonté.",
};

const lowerFirst = (s: string) => (s ? s.charAt(0).toLowerCase() + s.slice(1) : s);
const joinFr = (items: string[]) =>
  items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} et ${items[items.length - 1]}`;

/**
 * Phrase de sits.daily_routine (« Ce que les gardiens liront ») : seuls les
 * faits choisis, au présent, sans formule de remplissage.
 */
export function composeRoutine(plan: StoryPlan, a: StoryAnswers): string {
  const parts: string[] = [];
  for (const q of plan.pets) {
    const p = a.pets[q.pet.id] ?? {};
    const name = formatFirstName(q.pet.name) || "L'animal";
    const bits: string[] = [];
    if (p.alone) bits.push(ALONE_TEXT[p.alone]);
    if (p.walk) bits.push(WALK_TEXT[p.walk]);
    let sentence = bits.length ? `${name} ${joinFr(bits)}` : "";
    if (p.activity) sentence = sentence ? `${sentence}, ${ACTIVITY_TEXT[p.activity]}` : `${name}, ${ACTIVITY_TEXT[p.activity]}`;
    if (p.care === "traitement" || p.care === "regime") {
      const note = (p.careNote ?? "").trim().replace(/[.!]+$/, "");
      const care = note ? lowerFirst(note) : p.care === "traitement" ? "un traitement à donner" : "un régime à suivre";
      sentence = sentence ? `${sentence} ; ${care}` : `${name} : ${care}`;
    }
    if (sentence) parts.push(`${sentence}.`);
  }
  if (a.meals && MEAL_TEXT[a.meals]) parts.push(MEAL_TEXT[a.meals]);
  if (a.tasks.length) parts.push(`Pendant la garde : ${joinFr(a.tasks.map(lowerFirst))}.`);
  if (a.handover) {
    const h = HANDOVER_CHOICES.find((c) => c.value === a.handover);
    if (h) parts.push(`Remise des clés : ${lowerFirst(h.label)}.`);
  }
  return parts.join(" ");
}

/** Phrase de la maison pour l'aperçu (sans écriture : la fiche lit les champs). */
export function composeHouseLine(a: StoryAnswers): string {
  const envs = a.environments.map((k) => ENVIRONMENTS.find((e) => e.key === k)?.label ?? k);
  const bits: string[] = [];
  if (envs.length) bits.push(joinFr(envs.map(lowerFirst)));
  if (a.equipments.length) bits.push(`avec ${joinFr(a.equipments.map((e) => (e === "WiFi" ? "WiFi" : lowerFirst(e))))}`);
  let line = bits.join(", ");
  if (a.car === true) line = line ? `${line}. Une voiture est indispensable` : "Une voiture est indispensable";
  if (a.car === false) line = line ? `${line}. Tout se fait à pied ou en bus` : "Tout se fait à pied ou en bus";
  return line ? `La maison : ${line}.` : "";
}

/** Ligne du compteur : « 1 réponse ajoutée », « 3 réponses ajoutées ». */
export function answeredLine(n: number): string {
  return n > 1 ? `${n} réponses ajoutées` : `${n} réponse ajoutée`;
}
