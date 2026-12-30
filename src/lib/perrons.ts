/**
 * Lot PER2 (30/12/2026, maquettes https://claude.ai/artifact/RTWq8PfcRAumzvxupD4jHp, pages 13 et 14) :
 * règles et textes de la rubrique Sorties quand le perron est ouvert. Sans lecture réseau
 * (voir src/lib/perronsData.ts).
 */
import type { OutingActivity, OutingCategory } from "@/lib/outings";
import { OUTING_ACTIVITY_LABELS } from "@/lib/outings";
import { ofCity } from "@/lib/cityWords";

export const PERRONS_FLAG = "perrons";

export type NamedActivity = Exclude<OutingActivity, "autre">;

/** Ce que l'on fait, à l'infinitif : « Partir en randonnée près de Lyon ». */
const VERBS: Readonly<Record<NamedActivity, string>> = {
  belote: "Jouer à la belote", tarot: "Jouer au tarot", echecs: "Jouer aux échecs", jeux_societe: "Jouer à des jeux de société", petanque: "Jouer à la pétanque",
  randonnee: "Partir en randonnée", marche: "Marcher à plusieurs", course: "Courir à plusieurs", velo: "Rouler à vélo", football: "Jouer au football", rugby: "Jouer au rugby",
  basket: "Jouer au basket", tennis: "Jouer au tennis", badminton: "Jouer au badminton", tennis_table: "Jouer au tennis de table", natation: "Nager à plusieurs", yoga: "Faire du yoga",
  balade_chiens: "Promener les chiens ensemble", jardinage: "Jardiner à plusieurs", repas_partage: "Partager un repas", cuisine: "Cuisiner à plusieurs",
  bricolage: "Bricoler à plusieurs", couture: "Coudre à plusieurs", visite: "Visiter à plusieurs", cinema: "Aller au cinéma à plusieurs", lecture: "Parler de ses lectures",
};

export const activityVerb = (a: NamedActivity): string => VERBS[a];
export const isNamedActivity = (v: unknown): v is NamedActivity => typeof v === "string" && Object.prototype.hasOwnProperty.call(VERBS, v);

/** Adresse d'une activité : « jeux-societe ». */
export const activitySlug = (a: NamedActivity): string => a.replace(/_/g, "-");
export const activityFromSlug = (slug: string | undefined): NamedActivity | null => {
  const v = (slug ?? "").replace(/-/g, "_");
  return isNamedActivity(v) && activitySlug(v) === slug ? v : null;
};
export const townPath = (town: string, activity?: NamedActivity | null): string => `/sorties/${town}${activity ? `/${activitySlug(activity)}` : ""}`;

/** Une fiche de sortie finit par huit caractères tirés de son identifiant ; tout le reste est une ville. */
export const isOutingSlug = (slug: string): boolean => /-[0-9a-f]{8}$/.test(slug);

/** « près de Lyon », « près d'Annecy », « près du Mans » : même règle que perron_place en base. */
export const nearTown = (city: string): string => `près ${ofCity(city)}`;

export type FamilyKey = "marcher" | "glisser" | "cuisiner" | "jouer" | "jardiner" | "fabriquer" | "lire" | "souffler" | "autre";
export interface PerronFamily { key: FamilyKey; label: string; category: OutingCategory; activities: readonly NamedActivity[] }

export const PERRON_FAMILIES: readonly PerronFamily[] = [
  { key: "marcher", label: "Marcher", category: "balades", activities: ["randonnee", "marche", "balade_chiens"] },
  { key: "glisser", label: "Bouger", category: "velo", activities: ["velo", "course", "natation", "badminton", "tennis", "tennis_table", "football", "basket", "rugby"] },
  { key: "cuisiner", label: "Cuisiner", category: "repas", activities: ["repas_partage", "cuisine"] },
  { key: "jouer", label: "Jouer", category: "jeux", activities: ["belote", "tarot", "jeux_societe", "echecs", "petanque"] },
  { key: "jardiner", label: "Jardiner", category: "jardin", activities: ["jardinage"] },
  { key: "fabriquer", label: "Fabriquer", category: "ateliers", activities: ["bricolage", "couture"] },
  { key: "lire", label: "Lire, voir", category: "culture", activities: ["lecture", "cinema", "visite"] },
  { key: "souffler", label: "Souffler", category: "velo", activities: ["yoga"] },
  { key: "autre", label: "Autre chose", category: "autre", activities: [] },
];
export const familyOf = (activity: string | null | undefined): PerronFamily =>
  PERRON_FAMILIES.find((f) => (f.activities as readonly string[]).includes(activity ?? "")) ?? PERRON_FAMILIES[PERRON_FAMILIES.length - 1];
export const activityLabel = (a: NamedActivity): string => OUTING_ACTIVITY_LABELS[a];

const OUTDOOR: readonly NamedActivity[] = ["randonnee", "marche", "balade_chiens", "course", "velo"];
export const isOutdoor = (a: NamedActivity | null): boolean => a === null || OUTDOOR.includes(a);

const MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
/** « février 2027 », depuis « 2027-02-01 ». */
export const monthLabel = (month: string): string => `${MONTHS[Number(month.slice(5, 7)) - 1] ?? ""} ${month.slice(0, 4)}`;
export const monthName = (month: string): string => MONTHS[Number(month.slice(5, 7)) - 1] ?? "";
export const capital = (s: string): string => (s ? s[0].toUpperCase() + s.slice(1) : s);

/** Mois proposés : le premier garde sept jours devant lui (même règle que perron_say_yes). `today` vient de la base. */
export function monthsAhead(today: string, count = 4): string[] {
  const [y, m, d] = today.split("-").map(Number);
  const lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const start = lastDay - d >= 7 ? 0 : 1;
  return Array.from({ length: count }, (_, i) => new Date(Date.UTC(y, m - 1 + start + i, 1)).toISOString().slice(0, 10));
}

const NUMBERS = ["Aucune", "Une", "Deux", "Trois", "Quatre", "Cinq", "Six", "Sept", "Huit", "Neuf", "Dix"];
export const count = (n: number, one: string, many: string): string => `${NUMBERS[n] ?? n} ${n > 1 ? many : one}`;

export interface Perron {
  id: string; slug: string; title: string; category: OutingCategory; activity: OutingActivity; activity_note: string | null; month: string;
  scope: "near" | "destination"; place_label: string; town_slug: string | null; status: "waiting" | "open" | "dated"; people: number; places_left: number;
  starts_at: string | null; outing_slug: string | null; meeting: string | null; mine: boolean; asked: boolean;
}
export interface PerronOuting { id: string; slug: string; title: string; category: OutingCategory; activity: OutingActivity | null; starts_at: string; city: string; places_left: number }
export interface PastPerron { activity: OutingActivity; activity_note: string | null; starts_at: string; people: number }
export interface PerronsPage {
  ok: true; today: string;
  town: { slug: string; city: string; department: string | null } | null;
  me: { city: string | null; near: boolean } | null;
  lived: boolean;
  perrons: Perron[]; outings: PerronOuting[]; past: PastPerron[];
  towns: Array<{ slug: string; city: string }>; activities: OutingActivity[];
  guide: { slug: string; places: string[] } | null;
}
export type PageRefusal = "off" | "town" | "activity" | "error";

/** Une envie choisie sans compte voyage dans l'adresse de retour : « randonnee.2027-03 ». Rien ne part sans un second geste. */
export const WISH_PARAM = "envie";
export const wishParam = (activity: NamedActivity, month: string): string => `${activitySlug(activity)}.${month.slice(0, 7)}`;
export function readWish(value: string | null | undefined): { activity: NamedActivity; month: string } | null {
  const [a, m] = (value ?? "").split(".");
  const activity = activityFromSlug(a);
  return activity && /^\d{4}-(0[1-9]|1[0-2])$/.test(m ?? "") ? { activity, month: `${m}-01` } : null;
}
export const signupFor = (path: string): string => `/inscription?redirect=${encodeURIComponent(path)}`;

export type PerronResult = { ok: boolean; reason?: string; state?: "waiting" | "opened" | "joined" | "already" | "dated"; perron?: string; slug?: string; already?: boolean;
  /** « dated » : la sortie déjà définie, proposée à la place d'une envie de plus. */
  outing?: string; outing_slug?: string; starts_at?: string; meeting?: string; left?: number };

const REFUSALS: Readonly<Record<string, string>> = {
  no_place: "Indiquez votre commune dans votre profil, et nous cherchons autour de vous.",
  too_many: "Vous avez déjà beaucoup d'envies en cours. Terminez-en une, puis revenez.",
  month: "Choisissez un autre mois, celui-ci touche à sa fin.",
  activity: "Dites en quelques mots ce qui vous ferait plaisir.",
  place: "Indiquez un lieu de 2 à 80 caractères.",
  child_care: "La garde d'enfants reste hors de Guardiens.",
  full: "Toutes les places sont prises. Choisissez un autre mois, ou une autre idée.",
  dated: "Le jour vient d'être fixé. Rechargez la page pour prendre votre place.",
  not_found: "Ce groupe a changé. Rechargez la page pour voir ceux qui sont ouverts.",
};
export const refusalText = (reason: string | undefined): string => REFUSALS[reason ?? ""] ?? "L'envoi n'a pas abouti. Réessayez dans un instant.";
