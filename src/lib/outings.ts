/**
 * Lot SORT1 (12/11/2026) : sorties à places comptées de la rubrique
 * « Entraide & sorties ». Règles pures et textes membres, sans lecture réseau.
 * Les lectures et écritures vivent dans src/lib/outingsData.ts.
 */
import spotJeux from "@/assets/missions/spot-jeux-480.webp";
import spotChien from "@/assets/missions/spot-chien-480.webp";
import spotJardin from "@/assets/missions/spot-jardin-480.webp";
import spotBienetre from "@/assets/missions/spot-bienetre-480.webp";
import spotCourses from "@/assets/missions/spot-courses-480.webp";
import spotTrajet from "@/assets/missions/spot-trajet-480.webp";
import spotBricolage from "@/assets/missions/spot-bricolage-480.webp";
import spotVerger from "@/assets/missions/spot-verger-480.webp";

export { OUTINGS_FLAG } from "@/lib/outingsFlag";

export const OUTING_CAPACITY_MIN = 2;
export const OUTING_CAPACITY_MAX = 20;
export const OUTING_TITLE_MIN = 4;
export const OUTING_TITLE_MAX = 80;
export const OUTING_DESCRIPTION_MAX = 1500;
export const OUTING_FEE_MAX = 200;

export type OutingCategory = "jeux" | "balades" | "chiens" | "velo" | "jardin" | "repas" | "culture" | "ateliers" | "autre";
export type OutingPlaceKind = "home" | "public" | "online";
export type OutingSetting = "indoor" | "outdoor";
export type OutingSource = "site" | "lien" | "alerte" | "garde";

/** Catégories validées par Jérémie le 11/11/2026, dans l'ordre d'affichage. */
export const OUTING_CATEGORIES: ReadonlyArray<{ value: OutingCategory; label: string; art: string; alt: string }> = [
  { value: "jeux", label: "Jeux", art: spotJeux, alt: "Deux personnes jouent aux cartes" },
  { value: "balades", label: "Balades et randonnées", art: spotBienetre, alt: "Deux personnes partagent un moment dehors" },
  { value: "chiens", label: "Avec les chiens", art: spotChien, alt: "Une personne promène un chien" },
  { value: "velo", label: "Sport", art: spotTrajet, alt: "Un trajet sur une petite route" },
  { value: "jardin", label: "Jardin et potager", art: spotJardin, alt: "Une personne jardine" },
  { value: "repas", label: "Repas et cuisine", art: spotCourses, alt: "Un panier de courses" },
  { value: "culture", label: "Culture", art: spotBienetre, alt: "Deux personnes partagent un moment" },
  { value: "ateliers", label: "Ateliers", art: spotBricolage, alt: "Une personne bricole" },
  { value: "autre", label: "Autre", art: spotVerger, alt: "Un verger" },
];

/**
 * Lot CLE5a (09/12/2026) : activité facultative, liste fermée du cadre « Les
 * clés » (section 8). Chaque catégorie propose ses activités ; « autre » se
 * précise en texte libre (40 caractères au plus).
 */
export type OutingActivity =
  | "belote" | "tarot" | "echecs" | "jeux_societe" | "petanque"
  | "randonnee" | "marche" | "course" | "velo" | "football" | "rugby" | "basket" | "tennis" | "badminton" | "tennis_table" | "natation" | "yoga"
  | "balade_chiens" | "jardinage"
  | "repas_partage" | "cuisine" | "bricolage" | "couture"
  | "visite" | "cinema" | "lecture"
  | "autre";

export const OUTING_ACTIVITY_LABELS: Readonly<Record<OutingActivity, string>> = {
  belote: "Belote", tarot: "Tarot", echecs: "Échecs", jeux_societe: "Jeux de société", petanque: "Pétanque",
  randonnee: "Randonnée", marche: "Marche", course: "Course à pied", velo: "Vélo", football: "Football", rugby: "Rugby",
  basket: "Basket", tennis: "Tennis", badminton: "Badminton", tennis_table: "Tennis de table", natation: "Natation", yoga: "Yoga",
  balade_chiens: "Balade avec les chiens", jardinage: "Jardinage",
  repas_partage: "Repas partagé", cuisine: "Cuisine", bricolage: "Bricolage", couture: "Couture",
  visite: "Visite", cinema: "Cinéma", lecture: "Lecture",
  autre: "Autre",
};

/** Activités proposées pour chaque catégorie, dans l'ordre d'affichage ; « autre » s'ajoute partout. */
export const OUTING_ACTIVITIES_BY_CATEGORY: Readonly<Record<OutingCategory, ReadonlyArray<OutingActivity>>> = {
  jeux: ["belote", "tarot", "echecs", "jeux_societe", "petanque"],
  balades: ["randonnee", "marche", "balade_chiens"],
  chiens: ["balade_chiens", "randonnee"],
  velo: ["randonnee", "marche", "course", "velo", "football", "rugby", "basket", "tennis", "badminton", "tennis_table", "natation", "yoga"],
  jardin: ["jardinage"],
  repas: ["repas_partage", "cuisine"],
  culture: ["visite", "cinema", "lecture"],
  ateliers: ["bricolage", "couture", "cuisine"],
  autre: [],
};

export const OUTING_ACTIVITY_NOTE_MAX = 40;

export function activitiesForCategory(category: OutingCategory | "" | null | undefined): OutingActivity[] {
  if (!category) return [];
  return [...(OUTING_ACTIVITIES_BY_CATEGORY[category] ?? []), "autre"];
}

/** « Randonnée », ou le texte libre d'« autre » ; null sans activité. */
export function outingActivityLabel(outing: { activity?: string | null; activity_note?: string | null }): string | null {
  const value = outing.activity as OutingActivity | null | undefined;
  if (!value || !(value in OUTING_ACTIVITY_LABELS)) return null;
  if (value === "autre") return outing.activity_note?.trim() || null;
  return OUTING_ACTIVITY_LABELS[value];
}

/** Étiquette d'une sortie : « Sport · Randonnée », ou la catégorie seule. */
export function outingTagLabel(outing: { category: string; activity?: string | null; activity_note?: string | null }): string {
  const category = outingCategory(outing.category).label;
  const activity = outingActivityLabel(outing);
  return activity && activity.toLowerCase() !== category.toLowerCase() ? `${category} · ${activity}` : category;
}

export function outingCategory(value: string | null | undefined) {
  return OUTING_CATEGORIES.find((c) => c.value === value) ?? OUTING_CATEGORIES[OUTING_CATEGORIES.length - 1];
}

export const OUTING_PLACE_KINDS: ReadonlyArray<{ value: OutingPlaceKind; label: string; help: string }> = [
  { value: "public", label: "Lieu public", help: "Un parc, un café, une place : la fiche affiche le lieu." },
  { value: "home", label: "Chez moi", help: "La fiche affiche votre quartier. Vous donnez l'adresse par message aux inscrits." },
  { value: "online", label: "En ligne", help: "Vous envoyez le lien par message aux inscrits." },
];

/** « balade à Cassel » s'affiche « Balade à Cassel ». */
export const outingTitle = (title: unknown): string => {
  const t = String(title ?? "").trim();
  return t ? t[0].toUpperCase() + t.slice(1) : t;
};

/** Ligne de la vue public_outings. */
export interface PublicOuting {
  id: string;
  slug: string;
  organizer_id: string;
  title: string;
  description: string;
  category: OutingCategory;
  starts_at: string;
  place_kind: OutingPlaceKind;
  place_label: string;
  setting: OutingSetting | null;
  city: string;
  postal_code: string;
  capacity: number;
  reserved: number;
  participation_eur: number | null;
  status: "open" | "cancelled";
  cancel_note: string | null;
  cancelled_at: string | null;
  created_at: string;
  taken: number;
  organizer_first_name: string | null;
  organizer_member_since: string | null;
  organizer_identity_verified: boolean;
  activity?: OutingActivity | null;
  activity_note?: string | null;
  /** Lot SORT15 : point choisi (place_exact), ou point arrondi à 1 km environ ; null en ligne ou inconnu. */
  place_lat?: number | null;
  place_lng?: number | null;
  place_exact?: boolean;
}

export type OutingState = "open" | "full" | "cancelled" | "past";

export function placesLeft(outing: Pick<PublicOuting, "capacity" | "taken">): number {
  return Math.max(0, outing.capacity - outing.taken);
}

export function outingState(outing: Pick<PublicOuting, "status" | "starts_at" | "capacity" | "taken">, now: Date = new Date()): OutingState {
  if (outing.status === "cancelled") return "cancelled";
  if (new Date(outing.starts_at).getTime() <= now.getTime()) return "past";
  return placesLeft(outing) === 0 ? "full" : "open";
}

/** « 1 place sur 4 », « 3 places sur 8 », « Complet, 4 sur 4 ». */
export function placesLine(outing: Pick<PublicOuting, "capacity" | "taken">): string {
  const left = placesLeft(outing);
  if (left === 0) return `Complet, ${outing.capacity} sur ${outing.capacity}`;
  return `${left} ${left > 1 ? "places" : "place"} sur ${outing.capacity}`;
}

/** « 3 personnes déjà là ». */
export function takenLine(taken: number): string {
  return `${taken} ${taken > 1 ? "personnes" : "personne"} déjà là`;
}

/** « Gratuit » ou « Participation : 3 € » (« 3,50 € » avec des centimes). */
export function feeLabel(participationEur: number | null | undefined): string {
  if (participationEur === null || participationEur === undefined || !(participationEur > 0)) return "Gratuit";
  const euros = Number.isInteger(participationEur)
    ? String(participationEur)
    : participationEur.toFixed(2).replace(".", ",");
  return `Participation : ${euros} €`;
}

const DAY_FORMAT = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Paris" });
const HOUR_FORMAT = new Intl.DateTimeFormat("fr-FR", { hour: "numeric", minute: "2-digit", hour12: false, timeZone: "Europe/Paris" });

/** « Samedi 12 décembre, 18 h » ou « Samedi 12 décembre, 18 h 30 », à l'heure de Paris. */
export function outingDateLabel(startsAt: string): string {
  const date = new Date(startsAt);
  if (Number.isNaN(date.getTime())) return "";
  const day = DAY_FORMAT.format(date);
  const parts = HOUR_FORMAT.formatToParts(date);
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? "0");
  const minute = parts.find((p) => p.type === "minute")?.value ?? "00";
  const time = minute === "00" ? `${hour} h` : `${hour} h ${minute}`;
  return `${day.charAt(0).toUpperCase()}${day.slice(1)}, ${time}`;
}

/** Lieu affiché sur la fiche : jamais une adresse de domicile. */
export function outingPlaceLine(outing: Pick<PublicOuting, "place_kind" | "place_label" | "city" | "organizer_first_name">): string {
  const label = outing.place_label.trim();
  if (outing.place_kind === "online") return "En ligne";
  if (outing.place_kind === "home") {
    const where = label || outing.city;
    return outing.organizer_first_name ? `${where}, chez ${outing.organizer_first_name}` : where;
  }
  return label && outing.city && !label.toLowerCase().includes(outing.city.toLowerCase()) ? `${label}, ${outing.city}` : label || outing.city;
}

export function settingLabel(setting: OutingSetting | null): string | null {
  if (setting === "indoor") return "En intérieur";
  if (setting === "outdoor") return "En extérieur";
  return null;
}

export interface OutingDraft {
  title: string;
  description: string;
  category: OutingCategory | "";
  activity: OutingActivity | "";
  activityNote: string;
  date: string;
  time: string;
  placeKind: OutingPlaceKind | "";
  placeLabel: string;
  city: string;
  postalCode: string;
  /** Lot SORT15 : point choisi pour un lieu public, et repère ajouté au nom du lieu. */
  placeLat: number | null;
  placeLng: number | null;
  placeNote: string;
  setting: OutingSetting | "";
  capacity: number;
  reserved: number;
  free: boolean;
  fee: string;
  agendaConsent: boolean;
}

export const EMPTY_OUTING_DRAFT: OutingDraft = {
  title: "",
  description: "",
  category: "",
  activity: "",
  activityNote: "",
  date: "",
  time: "",
  placeKind: "",
  placeLabel: "",
  city: "",
  postalCode: "",
  placeLat: null,
  placeLng: null,
  placeNote: "",
  setting: "",
  capacity: 4,
  reserved: 1,
  free: true,
  fee: "",
  agendaConsent: false,
};

export type OutingDraftField = "title" | "category" | "activity" | "date" | "time" | "placeKind" | "placeLabel" | "city" | "capacity" | "fee" | "description";

/** Montant saisi (« 3 », « 3,50 ») lu en euros, ou null. */
export function parseFee(input: string): number | null {
  const value = Number(input.trim().replace(",", "."));
  if (!Number.isFinite(value) || value <= 0) return null;
  return Math.round(value * 100) / 100;
}

/** Jour et heure saisis, lus à l'heure de l'appareil. */
export function draftStartsAt(draft: Pick<OutingDraft, "date" | "time">): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(draft.date) || !/^\d{2}:\d{2}$/.test(draft.time)) return null;
  const [y, m, d] = draft.date.split("-").map(Number);
  const [hh, mm] = draft.time.split(":").map(Number);
  const date = new Date(y, m - 1, d, hh, mm, 0, 0);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Ce qui manque avant de publier, un message affirmatif par champ. */
export function outingDraftErrors(draft: OutingDraft, now: Date = new Date()): Partial<Record<OutingDraftField, string>> {
  const errors: Partial<Record<OutingDraftField, string>> = {};
  const title = draft.title.trim();
  if (title.length < OUTING_TITLE_MIN) errors.title = "Donnez un titre à votre sortie.";
  else if (title.length > OUTING_TITLE_MAX) errors.title = `Gardez un titre de ${OUTING_TITLE_MAX} caractères au plus.`;
  if (draft.description.length > OUTING_DESCRIPTION_MAX) errors.description = `Gardez un texte de ${OUTING_DESCRIPTION_MAX} caractères au plus.`;
  if (!draft.category) errors.category = "Choisissez une activité.";
  if (draft.activity === "autre") {
    const note = draft.activityNote.trim();
    if (note.length < 2) errors.activity = "Précisez l'activité en quelques mots.";
    else if (note.length > OUTING_ACTIVITY_NOTE_MAX) errors.activity = `Gardez ${OUTING_ACTIVITY_NOTE_MAX} caractères au plus.`;
  }
  if (!draft.date) errors.date = "Choisissez un jour.";
  if (!draft.time) errors.time = "Choisissez une heure.";
  const startsAt = draftStartsAt(draft);
  if (draft.date && draft.time && (!startsAt || startsAt.getTime() <= now.getTime())) errors.date = "Choisissez un jour à venir.";
  if (!draft.placeKind) errors.placeKind = "Choisissez un lieu.";
  if (draft.placeKind === "public" && draft.placeLabel.trim().length < 2) errors.placeLabel = "Indiquez le lieu du rendez-vous.";
  if (draft.placeKind && draft.placeKind !== "online" && draft.city.trim().length < 2) errors.city = "Indiquez la commune.";
  if (!Number.isInteger(draft.capacity) || draft.capacity < OUTING_CAPACITY_MIN || draft.capacity > OUTING_CAPACITY_MAX) {
    errors.capacity = `Choisissez entre ${OUTING_CAPACITY_MIN} et ${OUTING_CAPACITY_MAX} places.`;
  } else if (!Number.isInteger(draft.reserved) || draft.reserved < 1 || draft.reserved >= draft.capacity) {
    errors.capacity = "Gardez au moins une place à prendre.";
  }
  if (!draft.free) {
    const fee = parseFee(draft.fee);
    if (fee === null) errors.fee = "Indiquez le montant par personne.";
    else if (fee > OUTING_FEE_MAX) errors.fee = `Gardez une participation de ${OUTING_FEE_MAX} € au plus.`;
  }
  return errors;
}

export const OUTING_PLACE_LABEL_MAX = 120;

/** « Grand Place, devant la mairie » : le repère suit le nom du lieu public. */
export function placeLabelWithNote(draft: Pick<OutingDraft, "placeKind" | "placeLabel" | "placeNote">): string {
  const label = draft.placeLabel.trim();
  const note = draft.placeKind === "public" ? draft.placeNote.trim() : "";
  return (note ? `${label}, ${note}` : label).slice(0, OUTING_PLACE_LABEL_MAX);
}

/** Ligne à insérer dans public.outings. */
export function outingInsertFromDraft(draft: OutingDraft, organizerId: string) {
  const startsAt = draftStartsAt(draft);
  if (!startsAt || !draft.category || !draft.placeKind) throw new Error("outing_draft_incomplete");
  const pointed = draft.placeKind === "public" && draft.placeLat !== null && draft.placeLng !== null;
  return {
    organizer_id: organizerId,
    title: draft.title.trim().replace(/\s+/g, " "),
    description: draft.description.trim(),
    category: draft.category,
    activity: draft.activity && activitiesForCategory(draft.category).includes(draft.activity) ? draft.activity : null,
    activity_note: draft.activity === "autre" ? draft.activityNote.trim().replace(/\s+/g, " ") : null,
    starts_at: startsAt.toISOString(),
    place_kind: draft.placeKind,
    place_label: draft.placeKind === "online" ? "" : placeLabelWithNote(draft),
    city: draft.placeKind === "online" ? "" : draft.city.trim(),
    postal_code: draft.placeKind === "online" ? "" : draft.postalCode.trim(),
    latitude: pointed ? draft.placeLat : null,
    longitude: pointed ? draft.placeLng : null,
    place_exact: pointed,
    setting: draft.placeKind === "online" ? null : draft.setting || null,
    capacity: draft.capacity,
    reserved: draft.reserved,
    participation_eur: draft.free ? null : parseFee(draft.fee),
    agenda_consent: draft.agendaConsent,
  };
}

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Lot SORT2 : brouillon repris d'une sortie existante. « Modifier » garde le
 * jour et l'heure, « Reproposer » les laisse à choisir.
 */
export function draftFromOuting(outing: PublicOuting, opts: { keepDate: boolean }): OutingDraft {
  const start = new Date(outing.starts_at);
  const validDate = opts.keepDate && !Number.isNaN(start.getTime());
  return {
    title: outing.title,
    description: outing.description,
    category: outing.category,
    activity: outing.activity ?? "",
    activityNote: outing.activity_note ?? "",
    date: validDate ? `${start.getFullYear()}-${pad(start.getMonth() + 1)}-${pad(start.getDate())}` : "",
    time: validDate ? `${pad(start.getHours())}:${pad(start.getMinutes())}` : "",
    placeKind: outing.place_kind,
    placeLabel: outing.place_label,
    city: outing.city,
    postalCode: outing.postal_code,
    placeLat: outing.place_exact ? outing.place_lat ?? null : null,
    placeLng: outing.place_exact ? outing.place_lng ?? null : null,
    placeNote: "",
    setting: outing.setting ?? "",
    capacity: outing.capacity,
    reserved: outing.reserved,
    free: outing.participation_eur === null,
    fee: outing.participation_eur === null ? "" : String(outing.participation_eur).replace(".", ","),
    agendaConsent: false,
  };
}

/** Champs qu'un organisateur modifie sur une sortie publiée (l'accord d'agenda reste celui de la publication). */
export function outingUpdateFromDraft(draft: OutingDraft) {
  const { organizer_id: _organizer, agenda_consent: _agenda, ...row } = outingInsertFromDraft(draft, "");
  return row;
}

/** Places déjà prises par des inscrits : le total ne descend jamais dessous. */
export function minCapacityForEdit(outing: Pick<PublicOuting, "taken" | "reserved">, reserved: number): number {
  const attendees = Math.max(0, outing.taken - outing.reserved);
  return Math.max(OUTING_CAPACITY_MIN, reserved + Math.max(attendees, 1));
}

/** Adresse de partage, avec la marque de provenance « lien d'un proche ». */
export const SHARE_SOURCE_PARAM = "via";
export const SHARE_SOURCE_VALUE = "proche";

export function outingPath(slug: string): string {
  return `/sorties/${slug}`;
}

export function outingShareUrl(slug: string, origin: string): string {
  return `${origin.replace(/\/$/, "")}${outingPath(slug)}?${SHARE_SOURCE_PARAM}=${SHARE_SOURCE_VALUE}`;
}

export function joinSourceFromSearch(search: string): OutingSource {
  const via = new URLSearchParams(search).get(SHARE_SOURCE_PARAM);
  if (via === SHARE_SOURCE_VALUE) return "lien";
  if (via === "alerte") return "alerte";
  if (via === "garde") return "garde";
  return "site";
}

/** Texte prêt à envoyer à ses proches. */
export function outingShareText(outing: Pick<PublicOuting, "title" | "starts_at" | "capacity" | "taken">): string {
  const left = placesLeft(outing);
  const places = left > 1 ? `il reste ${left} places` : "il reste une place";
  return `${outing.title}, ${outingDateLabel(outing.starts_at).toLowerCase()} : ${places}. Vous venez ?`;
}

/** Réponses de outing_join traduites pour le membre. */
export const JOIN_REFUSAL: Record<string, string> = {
  full: "Cette sortie vient de se remplir. D'autres sorties vous attendent près de chez vous.",
  cancelled: "Cette sortie est annulée.",
  past: "Cette sortie a déjà eu lieu.",
  removed: "Votre place a été libérée par l'organisateur.",
  organizer: "Vous organisez cette sortie, votre place est déjà comptée.",
  not_found: "Cette sortie est indisponible pour le moment.",
  auth: "Connectez-vous pour prendre une place.",
  blocked_there: "Une personne que vous avez bloquée participe à cette sortie.",
};

/** Lot SORT4 : distances de l'alerte « nouvelle sortie » (décision du 11/11/2026). */
export const OUTING_ALERT_RADII: ReadonlyArray<{ value: "quartier" | "5" | "15"; label: string }> = [
  { value: "quartier", label: "Mon quartier" },
  { value: "5", label: "5 km" },
  { value: "15", label: "15 km" },
];

export const OUTING_ALERT_COPY = {
  title: "Sorties",
  subtitle: "Belote, balade, vélo, atelier",
  switchLabel: "Alertes sorties",
  distance: "Distance",
  quartierHelp: (postalCode: string | null) => (postalCode ? `Mon quartier : les sorties qui portent votre code postal (${postalCode}).` : "Mon quartier : les sorties qui portent votre code postal."),
  rhythm: "Un email à la publication d'une sortie, un par semaine au plus.",
  saved: "Réglage enregistré",
  failed: "L'enregistrement a échoué. Réessayez dans un instant.",
  askTitle: "Arrêter les alertes sorties ?",
  askButton: "Arrêter les alertes sorties",
  stopTitle: "C'est fait",
  stopBody: "Les alertes sorties sont arrêtées.",
  stopKept: "Vos autres emails restent tels que vous les avez réglés : alertes de gardes, coups de main, messages.",
  resume: "Réactiver les alertes sorties",
  resumedTitle: "Alertes sorties réactivées",
  resumedBody: "Vous recevez de nouveau les sorties publiées près de chez vous.",
  settingsLink: "Régler toutes mes alertes",
  invalid: "Ce lien a expiré. Réglez vos alertes depuis votre compte.",
} as const;

export const OUTING_COPY = {
  tabs: { entraide: "Entraide", sorties: "Sorties", projets: "Chantiers", questions: "Questions" },
  hubTitle: "Entraide & sorties",
  sortiesTitle: "Sorties près de chez vous",
  /** Lot ENT-MOB1 : phrase de l'onglet sous 768 px. */
  sortiesIntroShort: "Une belote, une balade : proposez un moment, les membres proches s'inscrivent.",
  sortiesIntro: "Proposez un moment à partager : une belote, une balade, une randonnée. Vous fixez le jour, le lieu et le nombre de places, les membres proches s'inscrivent.",
  propose: "Proposer une sortie",
  join: "Je viens",
  leave: "Libérer ma place",
  write: "Écrire",
  going: "Votre place est réservée",
  how: (name: string) => `Vous dites « Je viens », votre place est réservée et ${name} reçoit un email. Un empêchement ? « Libérer ma place » la rend aux gens du coin, et ${name} l'apprend tout de suite.`,
  mapHome: (name: string) => `La carte montre le quartier. ${name} donne l'adresse par message aux personnes inscrites.`,
  mapArea: "La carte montre le secteur, à 1 km près.",
  emptyTitle: (city: string | null) => (city ? `La première sortie à ${city}, c'est la vôtre` : "La première sortie près de chez vous, c'est la vôtre"),
  emptyBody: "Une balade, une belote, un café au marché : vous fixez le jour et le nombre de places. Vous recevez un lien à envoyer à vos proches.",
  placeHome: "La fiche affiche votre quartier, et vous donnez l'adresse par message aux inscrits.",
  feeHelp: "Gratuit, ou un montant par personne pour partager les frais (location, boissons, essence). Chacun règle sur place.",
  rules: "Une sortie réunit des gens du coin autour d'un moment partagé. Un enfant est bienvenu avec un parent, qui reste et veille sur lui. Les ventes, les prestations payées et la garde d'enfants ont leur place ailleurs.",
  childCare: "La garde d'enfants a sa place ailleurs que sur Guardiens. Un enfant est bienvenu avec un parent, qui reste avec lui.",
  agenda: "J'accepte que Guardiens relaie cette sortie sur des agendas locaux gratuits.",
  published: "Votre sortie est en ligne.",
  updated: "Votre sortie est à jour.",
  edit: "Modifier",
  editTitle: "Modifier ma sortie",
  editIntro: "Un changement de jour, d'heure ou de lieu est signalé aux inscrits dans leur cloche.",
  repropose: "Reproposer cette sortie",
  reproposeIntro: "Tout est repris de votre sortie précédente : choisissez le nouveau jour.",
  capacityFloor: "Des inscrits comptent sur leur place : gardez un total au moins égal aux places prises.",
  shareTitle: "Le lien à envoyer à vos proches",
  shareBody: "Vos proches voient la fiche sans compte. Un compte gratuit suffit pour prendre une place.",
  guest: "Un compte gratuit suffit pour prendre une place : prénom, email, code postal.",
} as const;
