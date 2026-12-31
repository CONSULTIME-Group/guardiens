/**
 * Lot PRF2 (30/12/2026, maquettes https://claude.ai/artifact/XDqKX7uLMyHktGFoA32UAR, « Ok go » de Jérémie) :
 * le profil est la page du membre, on touche un mot pour le changer. Règles pures, sans lecture réseau.
 *
 * Un mot n'écrit que dans la fiche dont il parle : « je garde » côté gardien, « quand je pars » côté
 * propriétaire. Les réponses d'un double rôle ne sont jamais recopiées d'une fiche à l'autre.
 */
import type { SitterProfileData } from "@/hooks/useSitterProfile";
import type { OwnerProfileData } from "@/hooks/useOwnerProfile";
import { byDistance, zoneInPhrase } from "@/lib/lieuxEnPhrase";
import { ENVIRONMENTS, ENV_PLACE_PHRASES } from "@/lib/environments";
import { LANGUAGE_OPTIONS, resolveAmbianceConflicts } from "@/lib/profileMatchingOptions";
import { tripsAnswerOf, tripsColumns, type TripsAnswer } from "@/lib/trips";
import { declaredMobility, distinctTastes, sentenceList } from "@/lib/fiche/regles";
import { DREAM_PLACES } from "@/lib/welcome";
import { TASTE_FAMILIES, TASTE_OUTINGS, TASTE_PARENT, type TasteFamilyKey } from "@/lib/tastes";

export type WordKey = "dispo" | "animaux" | "lieux" | "duree" | "presence" | "transport" | "attente" | "nouvelles" | "avant" | "reve"
  // Lot PRF4 : les réponses détaillées, dans les mêmes phrases.
  | "frequence" | "preavis" | "environnements" | "type" | "tabac" | "rythme" | "habitudes" | "langues" | "arrivee" | "visite" | "ferme" | "eviter"
  | "ideal" | "ambiance" | "habitue" | "espaces" | "amis" | "dormir" | "fumer"
  // Lot PRF5 : la maison.
  | "logement" | "cadre" | "pieces" | "chambres" | "equipements" | "voiture" | "fauteuil";
export type Side = "sitter" | "owner" | "welcome";
type Answers = { sitter: SitterProfileData; owner: OwnerProfileData; dream: string | null };
export type WordPatch =
  | { side: "sitter"; patch: Partial<SitterProfileData> }
  | { side: "owner"; patch: Partial<OwnerProfileData> }
  | { side: "welcome"; patch: { dream_place: string | null } };

export interface Choice { id: string; label: string }
interface WordRule {
  /** Dit au-dessus des choix. */
  intro: string;
  help?: string;
  multiple?: boolean;
  /** Une réponse que l'on change sans pouvoir la retirer. */
  keep?: boolean;
  /** Un choix qui vaut tous les autres (« Tous », « Sans préférence ») : il se choisit et se lit seul. */
  alone?: string;
  /** Ce que devient une liste quand on touche un choix. */
  toggle?: (current: readonly string[], id: string) => string[];
  /** Beaucoup de choix courts : ils se suivent au lieu de s'empiler. */
  flow?: boolean;
  /** Plusieurs réponses se lisent « un couple ou une famille » plutôt que « et ». */
  either?: boolean;
  choices: readonly Choice[];
  read: (a: Answers) => string[];
  write: (ids: string[]) => WordPatch;
  /** Ce que la phrase dit, quand la réponse ne se résume pas aux choix. */
  text?: (a: Answers) => string;
}

const flip = (current: readonly string[], id: string) => (current.includes(id) ? current.filter((v) => v !== id) : [...current, id]);
export const MAX_ENVIRONMENTS = 3;
const ENVIRONMENT_WORDS: Record<string, string> = { ville: "la ville", campagne: "la campagne", montagne: "la montagne", lac: "les lacs", mer: "le bord de mer", vignes: "les vignes", foret: "la forêt" };
/** Trois paysages au plus : un quatrième ne remplace rien. */
const upToThree = (current: readonly string[], id: string) => { const next = flip(current, id); return next.length > MAX_ENVIRONMENTS ? [...current] : next; };
/** 0 en base : jamais répondu. 6 : plus de cinq. */
const counts = (one: string, many: string): readonly Choice[] => ["une", "deux", "trois", "quatre", "cinq", "plus de cinq"].map((n, i) => ({ id: String(i + 1), label: `${n} ${i ? many : one}` }));
const countRead = (n: number | null | undefined) => (n && n > 0 ? [String(Math.min(n, 6))] : []);
const yesNo = (v: boolean | null | undefined) => (v === true ? ["oui"] : v === false ? ["non"] : []);
const asBool = (v: string | undefined) => (v ? v === "oui" : null);

const ANIMALS: readonly Choice[] = [
  { id: "Chiens", label: "des chiens" }, { id: "Chats", label: "des chats" }, { id: "Chevaux", label: "des chevaux" },
  { id: "Oiseaux", label: "des oiseaux" }, { id: "Animaux de ferme", label: "des animaux de ferme" },
  { id: "NAC", label: "des lapins, rongeurs et autres petits animaux" }, { id: "Tous", label: "tous les animaux" },
];

/** La rencontre reste facultative : la phrase dit une préférence, jamais une condition (règle permanente). */
const MEETING: readonly Choice[] = [
  { id: "Fortement souhaitée", label: "faire connaissance de vive voix" },
  { id: "Selon disponibilités", label: "se voir si l'occasion se présente" },
  { id: "Non nécessaire", label: "s'écrire ou s'appeler" },
];

/** La réponse tient en un mot quand une seule zone dit tout : « local » s'efface devant plus large. */
const widestZone = (zones: readonly string[] | null | undefined): string | null => {
  const z = zones ?? [];
  if (z.includes("world")) return "world";
  const far = z.filter((v) => v !== "local");
  if (far.length === 0) return z.includes("local") ? "local" : null;
  return far.length === 1 && (far[0] === "country:FR" || far[0] === "continent:EU") ? far[0] : null;
};

/** Partir loin n'élargit pas les alertes (100 km, 200 km dans le récapitulatif) : la page le dit et mène au réglage. */
export const goesFar = (zones: readonly string[] | null | undefined) => (zones ?? []).some((z) => z !== "local");
/** La France entière fait partie de la réponse : l'alerte « partout en France » se propose. */
export const goesAllOverFrance = (zones: readonly string[] | null | undefined) =>
  (zones ?? []).some((z) => z === "country:FR" || z === "continent:EU" || z === "world");

export const WORDS: Readonly<Record<WordKey, WordRule>> = {
  dispo: {
    intro: "En ce moment, vous êtes", keep: true,
    choices: [{ id: "oui", label: "Disponible pour garder" }, { id: "non", label: "Pas disponible en ce moment" }],
    read: (a) => [a.sitter.is_available ? "oui" : "non"],
    write: ([v]) => ({ side: "sitter", patch: { is_available: v === "oui" } }),
    // La base écrit « non » à l'inscription (1 527 gardiens sur 1 825 au 30/12/2026) : la page invite, elle n'affirme pas.
    text: (a) => (a.sitter.is_available ? "Disponible pour garder" : "Dire que je suis disponible"),
  },
  animaux: {
    intro: "Vous gardez", multiple: true, keep: true, alone: "Tous", choices: ANIMALS,
    read: (a) => a.sitter.animal_types,
    write: (ids) => ({ side: "sitter", patch: { animal_types: ids } }),
  },
  // Jérémie, 30/12/2026 : on part souvent bien plus loin que 50 km pour une garde. La page demande où, jamais combien de kilomètres.
  lieux: {
    intro: "Vous iriez garder", help: "Les propriétaires de ces lieux pourront vous trouver. Les annonces que vous recevez se choisissent à part.",
    choices: [{ id: "local", label: "près de chez moi" }, { id: "country:FR", label: "partout en France" }, { id: "continent:EU", label: "partout en Europe" }, { id: "world", label: "partout dans le monde" }],
    // Des régions ou des pays précis se lisent tels quels : ZonesPrecises les montre et les change.
    read: (a) => { const w = widestZone(a.sitter.travel_zones); return w ? [w] : a.sitter.travel_zones ?? []; },
    write: (ids) => ({ side: "sitter", patch: { travel_zones: ids.length ? ids : null } }),
    text: (a) => {
      const zones = a.sitter.travel_zones ?? [];
      const wide = widestZone(zones);
      if (wide) return WORDS.lieux.choices.find((c) => c.id === wide)!.label;
      const near = zones.includes("local") ? ["près de chez moi"] : [];
      const far = zones.filter((z) => z !== "local").sort(byDistance).map(zoneInPhrase);
      return sentenceList([...near, ...(far.length > 3 ? [...far.slice(0, 3), "ailleurs"] : far)]);
    },
  },
  duree: {
    intro: "Vous partez au moins pour",
    choices: [{ id: "1_3_days", label: "quelques jours" }, { id: "1_week", label: "une semaine" }, { id: "2_weeks", label: "deux semaines" }, { id: "1_month", label: "un mois" }],
    // « flexible » est écrit par la base à l'inscription : ce n'est pas une réponse.
    read: (a) => [declaredMobility("min_stay_duration", a.sitter.min_stay_duration)].filter(Boolean),
    write: ([v]) => ({ side: "sitter", patch: { min_stay_duration: v ?? "flexible" } }),
  },
  presence: {
    intro: "Pendant la garde, vous êtes là",
    choices: [
      { id: "on_site", label: "toute la journée" }, { id: "full_remote", label: "toute la journée, en télétravail" },
      { id: "partial_remote", label: "une partie de la journée" }, { id: "out_daytime", label: "le soir et la nuit" }, { id: "flexible", label: "selon vos besoins" },
    ],
    read: (a) => [a.sitter.work_during_sit].filter(Boolean),
    write: ([v]) => ({ side: "sitter", patch: { work_during_sit: v ?? "" } }),
  },
  transport: {
    intro: "Vous venez",
    choices: [{ id: "own_vehicle", label: "en voiture" }, { id: "license_only", label: "sans voiture, mais avec le permis" }, { id: "other_means", label: "en train, à vélo ou à pied" }],
    read: (a) => [tripsAnswerOf(a.sitter)].filter((v): v is TripsAnswer => !!v),
    write: ([v]) => ({ side: "sitter", patch: tripsColumns((v as TripsAnswer) ?? null) }),
  },
  attente: {
    intro: "Une présence",
    choices: [{ id: "100% sur place", label: "toute la journée" }, { id: "Télétravail OK", label: "à la maison, en télétravail" }, { id: "Absences courtes OK", label: "souple, avec quelques heures dehors" }],
    read: (a) => [a.owner.presence_expected].filter(Boolean),
    write: ([v]) => ({ side: "owner", patch: { presence_expected: v ?? "" } }),
  },
  nouvelles: {
    intro: "Des nouvelles",
    choices: [
      { id: "Chaque jour", label: "chaque jour" }, { id: "Tous les 2-3 jours", label: "tous les deux ou trois jours" },
      { id: "En cas d'imprévu uniquement", label: "en cas d'imprévu" }, { id: "Je fais confiance, pas de contrainte", label: "quand vous voulez, je fais confiance" },
    ],
    read: (a) => [a.owner.news_frequency].filter(Boolean),
    write: ([v]) => ({ side: "owner", patch: { news_frequency: v ?? "" } }),
  },
  avant: {
    intro: "Avant la garde, vous préférez", help: "Se rencontrer reste toujours facultatif.", choices: MEETING,
    // L'ancien « Obligatoire pour moi » se lit comme une forte préférence.
    read: (a) => [...new Set(a.owner.meeting_preference.map((v) => (v === "Obligatoire pour moi" ? "Fortement souhaitée" : v)))].filter((v) => MEETING.some((m) => m.id === v)).slice(0, 1),
    write: (ids) => ({ side: "owner", patch: { meeting_preference: ids } }),
  },
  reve: {
    intro: "Vous aimeriez aller", help: "Un souhait, sans effet sur les gardes proposées.",
    choices: DREAM_PLACES.map((d) => ({ id: d.value, label: d.label })),
    read: (a) => (a.dream ? [a.dream] : []),
    write: ([v]) => ({ side: "welcome", patch: { dream_place: v ?? null } }),
  },
  frequence: {
    intro: "Vous gardez", choices: [{ id: "occasional", label: "de temps en temps" }, { id: "regular", label: "régulièrement" }],
    read: (a) => [declaredMobility("preferred_frequency", a.sitter.preferred_frequency)].filter(Boolean),
    write: ([v]) => ({ side: "sitter", patch: { preferred_frequency: v ?? "flexible" } }),
  },
  preavis: {
    intro: "Vous aimez être prévenu", choices: [{ id: "1_week", label: "une semaine" }, { id: "2_weeks", label: "deux semaines" }, { id: "1_month", label: "un mois" }],
    // « asap » est écrit par la base à l'inscription : ce n'est pas une réponse.
    read: (a) => [declaredMobility("min_notice", a.sitter.min_notice)].filter(Boolean),
    write: ([v]) => ({ side: "sitter", patch: { min_notice: v ?? "asap" } }),
  },
  environnements: {
    intro: "Vous aimez surtout", help: "Trois au plus. Une préférence, pour aider les propriétaires à vous choisir.", multiple: true,
    choices: ENVIRONMENTS.map((e) => ({ id: e.label, label: ENVIRONMENT_WORDS[e.key] })),
    toggle: upToThree,
    read: (a) => a.sitter.preferred_environments, write: (ids) => ({ side: "sitter", patch: { preferred_environments: ids } }),
  },
  type: {
    intro: "Vous venez", choices: [{ id: "Solo", label: "en solo" }, { id: "Couple", label: "en couple" }, { id: "Famille", label: "en famille" }, { id: "Retraité", label: "avec tout le temps de la retraite" }],
    read: (a) => [a.sitter.sitter_type].filter(Boolean), write: ([v]) => ({ side: "sitter", patch: { sitter_type: v ?? "" } }),
  },
  tabac: {
    intro: "Côté tabac", choices: [{ id: "non", label: "je ne fume pas" }, { id: "oui", label: "je fume" }],
    read: (a) => yesNo(a.sitter.smoker), write: ([v]) => ({ side: "sitter", patch: { smoker: asBool(v) } }),
  },
  rythme: {
    intro: "Votre quotidien est", choices: [{ id: "calme", label: "calme" }, { id: "equilibre", label: "équilibré" }, { id: "actif", label: "bien rempli, souvent dehors" }],
    read: (a) => [a.sitter.life_pace].filter(Boolean), write: ([v]) => ({ side: "sitter", patch: { life_pace: v ?? "" } }),
  },
  habitudes: {
    intro: "Vous aimez", multiple: true,
    choices: [
      { id: "Sportif / grandes balades", label: "les grandes balades" }, { id: "Joueur", label: "jouer" }, { id: "Tranquille / casanier", label: "les soirées tranquilles" },
      { id: "Lève-tôt", label: "me lever tôt" }, { id: "Couche-tard", label: "me coucher tard" },
    ],
    read: (a) => a.sitter.lifestyle, write: (ids) => ({ side: "sitter", patch: { lifestyle: ids } }),
  },
  langues: {
    intro: "Vous parlez", multiple: true, choices: LANGUAGE_OPTIONS.map((l) => ({ id: l, label: l.toLowerCase() })),
    read: (a) => a.sitter.languages, write: (ids) => ({ side: "sitter", patch: { languages: ids } }),
  },
  arrivee: {
    intro: "Avant la garde, vous préférez", help: "Se rencontrer reste toujours facultatif.", multiple: true, either: true,
    choices: [
      { id: "Dîner/apéro avant", label: "partager un repas ou un verre" }, { id: "Visite la veille", label: "venir la veille" }, { id: "Passage le jour même", label: "passer le jour même" },
      { id: "Visio avant", label: "faire un appel vidéo" }, { id: "Échange messagerie suffit", label: "échanger par messages" }, { id: "S'adapte au propriétaire", label: "m'adapter à vous" },
    ],
    read: (a) => a.sitter.meeting_preference, write: (ids) => ({ side: "sitter", patch: { meeting_preference: ids } }),
  },
  visite: {
    intro: "Recevoir une visite pendant la garde", choices: [{ id: "oui", label: "ça compte pour moi" }, { id: "non", label: "je peux m'en passer" }],
    read: (a) => yesNo(a.sitter.prefer_visitors), write: ([v]) => ({ side: "sitter", patch: { prefer_visitors: asBool(v) } }),
  },
  ferme: {
    intro: "Beaucoup d'animaux, ou des animaux de ferme", choices: [{ id: "oui", label: "avec plaisir" }, { id: "non", label: "plutôt pas pour moi" }],
    read: (a) => yesNo(a.sitter.farm_animals_ok), write: ([v]) => ({ side: "sitter", patch: { farm_animals_ok: asBool(v) } }),
  },
  eviter: {
    intro: "Vous préférez éviter", help: "Ces annonces restent visibles, plus bas dans vos suggestions.", multiple: true,
    choices: [
      { id: "Allergie aux chats", label: "les chats, par allergie" }, { id: "Allergie aux chiens", label: "les chiens, par allergie" }, { id: "Pas de reptiles", label: "les reptiles" },
      { id: "Pas de NAC", label: "les rongeurs et autres petits animaux" }, { id: "Pas de chevaux ou animaux de ferme", label: "les chevaux et les animaux de ferme" },
      { id: "Pas plus de 2 animaux", label: "plus de deux animaux" }, { id: "Pas de très grands chiens", label: "les très grands chiens" },
      { id: "Pas de chiens catégorisés", label: "les chiens catégorisés" }, { id: "Pas de garde sans jardin", label: "une maison sans jardin" },
    ],
    read: (a) => a.sitter.sensitivities, write: (ids) => ({ side: "sitter", patch: { sensitivities: ids } }),
  },
  ideal: {
    intro: "Vous confieriez plutôt votre maison à", multiple: true, either: true, alone: "Sans préférence",
    choices: [
      { id: "Sans préférence", label: "toute personne de confiance" }, { id: "Couple", label: "un couple" }, { id: "Famille", label: "une famille" }, { id: "Retraité·e", label: "une personne à la retraite" },
      { id: "Actif·ve solo", label: "quelqu'un qui vient en solo" }, { id: "Télétravailleur·euse", label: "quelqu'un en télétravail" }, { id: "Gardien·ne expérimenté·e", label: "quelqu'un qui a déjà beaucoup gardé" },
      { id: "Débutant·e motivé·e", label: "quelqu'un qui débute avec envie" }, { id: "Étudiant·e", label: "quelqu'un qui étudie" }, { id: "Indépendant·e", label: "quelqu'un à son compte" },
    ],
    read: (a) => a.owner.preferred_sitter_types, write: (ids) => ({ side: "owner", patch: { preferred_sitter_types: ids } }),
  },
  ambiance: {
    intro: "Chez vous, c'est", help: "« Sportif » ne va pas avec « calme » ni avec « un cocon » : le dernier choisi reste.", multiple: true,
    choices: [
      { id: "Calme et posé", label: "calme" }, { id: "Cocon casanier", label: "un cocon" }, { id: "Sportif outdoor", label: "sportif" }, { id: "Famille animée", label: "une famille animée" },
      { id: "Invités fréquents", label: "souvent du monde" }, { id: "Campagne", label: "la campagne" }, { id: "Urbain", label: "la ville" }, { id: "Montagne", label: "la montagne" },
      { id: "Bord de mer", label: "le bord de mer" }, { id: "Maison de vacances", label: "une maison de vacances" },
    ],
    toggle: (current, id) => resolveAmbianceConflicts(flip(current, id)).value,
    read: (a) => a.owner.home_ambiance, write: (ids) => ({ side: "owner", patch: { home_ambiance: ids } }),
  },
  habitue: {
    intro: "Avoir déjà gardé ce type d'animal", keep: true, choices: [{ id: "non", label: "un plus" }, { id: "oui", label: "nécessaire" }],
    read: (a) => [a.owner.experience_required ? "oui" : "non"], write: ([v]) => ({ side: "owner", patch: { experience_required: v === "oui" } }),
  },
  espaces: {
    intro: "Votre gardien peut profiter", multiple: true,
    choices: [{ id: "Jardin", label: "du jardin" }, { id: "Cuisine complète", label: "de toute la cuisine" }, { id: "Piscine", label: "de la piscine" }, { id: "BBQ", label: "du barbecue" }, { id: "Buanderie", label: "de la buanderie" }],
    read: (a) => a.owner.space_usage, write: (ids) => ({ side: "owner", patch: { space_usage: ids } }),
  },
  amis: {
    intro: "Recevoir des amis", choices: [{ id: "Oui librement", label: "oui, librement" }, { id: "Oui ponctuellement", label: "oui, de temps en temps" }, { id: "Non", label: "plutôt non" }],
    read: (a) => [a.owner.visits_allowed].filter(Boolean), write: ([v]) => ({ side: "owner", patch: { visits_allowed: v ?? "" } }),
  },
  dormir: {
    intro: "Les laisser dormir", choices: [{ id: "Oui conjoint/ami", label: "oui, un proche" }, { id: "À discuter", label: "à voir ensemble" }, { id: "Non", label: "plutôt non" }],
    read: (a) => [a.owner.overnight_guest].filter(Boolean), write: ([v]) => ({ side: "owner", patch: { overnight_guest: v ?? "" } }),
  },
  fumer: {
    intro: "Fumer", choices: [{ id: "Oui dehors uniquement", label: "dehors" }, { id: "Non", label: "non" }],
    read: (a) => [a.owner.smoker_accepted].filter(Boolean), write: ([v]) => ({ side: "owner", patch: { smoker_accepted: v ?? "" } }),
  },
  logement: {
    intro: "Chez vous, c'est", keep: true,
    choices: [{ id: "house", label: "une maison" }, { id: "apartment", label: "un appartement" }, { id: "farm", label: "une ferme" }, { id: "chalet", label: "un chalet" }, { id: "other", label: "un lieu pas comme les autres" }],
    read: (a) => [a.owner.property_type].filter(Boolean), write: ([v]) => ({ side: "owner", patch: { property_type: v } }),
  },
  // L'ancien champ unique du logement (« countryside », écrit par la base) n'est ni lu, ni recopié, ni effacé ici.
  cadre: {
    intro: "Votre logement est", help: "Trois au plus.", multiple: true, toggle: upToThree,
    choices: ENVIRONMENTS.map((e) => ({ id: e.key, label: ENV_PLACE_PHRASES[e.key] })),
    read: (a) => a.owner.environments, write: (ids) => ({ side: "owner", patch: { environments: ids } }),
  },
  pieces: { intro: "Il y a", choices: counts("pièce", "pièces"), read: (a) => countRead(a.owner.rooms_count), write: ([v]) => ({ side: "owner", patch: { rooms_count: Number(v ?? 0) } }) },
  chambres: { intro: "Il y a", choices: counts("chambre", "chambres"), read: (a) => countRead(a.owner.bedrooms_count), write: ([v]) => ({ side: "owner", patch: { bedrooms_count: Number(v ?? 0) } }) },
  equipements: {
    intro: "Chez vous, il y a", help: "Tout ce qui s'applique.", multiple: true, flow: true,
    choices: [
      { id: "Jardin", label: "un jardin" }, { id: "Terrasse", label: "une terrasse" }, { id: "Piscine", label: "une piscine" }, { id: "BBQ", label: "un barbecue" },
      { id: "Cheminée", label: "une cheminée" }, { id: "WiFi", label: "le wifi" }, { id: "TV", label: "une télévision" }, { id: "Lave-vaisselle", label: "un lave-vaisselle" },
      { id: "Congélateur", label: "un congélateur" }, { id: "Buanderie", label: "une buanderie" }, { id: "Parking", label: "une place de parking" }, { id: "Équipement sport", label: "de quoi faire du sport" },
    ],
    read: (a) => a.owner.equipments, write: (ids) => ({ side: "owner", patch: { equipments: ids } }),
  },
  // Lot SC4 : un « non » n'est une réponse que s'il est daté.
  voiture: {
    intro: "Pour la garde, une voiture est", choices: [{ id: "oui", label: "nécessaire" }, { id: "non", label: "facultative, tout se fait à pied, à vélo ou en transports" }],
    read: (a) => (a.owner.car_required ? ["oui"] : a.owner.car_required_answered_at ? ["non"] : []),
    write: ([v]) => ({ side: "owner", patch: { car_required: v === "oui", car_required_answered_at: v ? new Date().toISOString() : null } }),
  },
  // La base ne connaît que « oui » : sans réponse, la page n'affirme jamais que c'est impossible.
  fauteuil: {
    intro: "En fauteuil roulant, on y circule", help: "Si ce n'est pas le cas, laissez sans réponse.", choices: [{ id: "oui", label: "facilement" }],
    read: (a) => (a.owner.accessible ? ["oui"] : []), write: ([v]) => ({ side: "owner", patch: { accessible: v === "oui" } }),
  },
};

export const UNSAID = "à vous de dire";

export interface WordView { text: string; said: boolean; selected: string[]; choices: readonly Choice[]; intro: string; help?: string; multiple: boolean; keep: boolean; flow?: boolean; toggle: (current: readonly string[], id: string) => string[] }

export function wordView(key: WordKey, a: Answers): WordView {
  const w = WORDS[key];
  const selected = w.read(a);
  const all = w.choices.filter((c) => (w.alone && selected.includes(w.alone) ? c.id === w.alone : selected.includes(c.id))).map((c) => c.label);
  const text = w.text ? w.text(a) : w.either && all.length > 1 ? `${all.slice(0, -1).join(", ")} ou ${all[all.length - 1]}` : sentenceList(all);
  const toggle = w.toggle ?? ((current: readonly string[], id: string) => (w.alone && !current.includes(id) ? (id === w.alone ? [id] : flip(current.filter((v) => v !== w.alone), id)) : flip(current, id)));
  return { text: text || UNSAID, said: !!text, selected, choices: w.choices, intro: w.intro, help: w.help, multiple: !!w.multiple, keep: !!w.keep, flow: w.flow, toggle };
}

/** Les valeurs d'avant, champ par champ, pour « Annuler ». */
export function previousOf(p: WordPatch, a: Answers): WordPatch {
  if (p.side === "welcome") return { side: "welcome", patch: { dream_place: a.dream } };
  const from = a[p.side] as unknown as Record<string, unknown>;
  const patch = Object.fromEntries(Object.keys(p.patch).map((k) => [k, from[k]]));
  return { side: p.side, patch } as WordPatch;
}

/* ── Les goûts ────────────────────────────────────────────────────── */

/**
 * Les goûts lus sont ceux des deux fiches réunies, comme sur la page publique. À l'enregistrement, chaque fiche
 * ne reçoit que ce que la personne vient de cocher ou de retirer : ce qui différait avant n'est pas écrasé.
 */
export function tasteWrites(o: { sitter: string[]; owner: string[]; shown: string[]; next: string[]; guards: boolean; hosts: boolean }): { sitter: string[] | null; owner: string[] | null } {
  const added = o.next.filter((t) => !o.shown.includes(t));
  const removed = o.shown.filter((t) => !o.next.includes(t));
  // « Voyage » et « Voyages » se lisent comme un seul goût : ils partent ensemble.
  const gone = (t: string) => removed.some((r) => distinctTastes([r, t]).length === 1);
  const side = (current: string[], role: boolean): string[] | null => {
    const next = [...current.filter((t) => !gone(t)), ...(role ? added : [])];
    return next.length === current.length && next.every((t) => current.includes(t)) ? null : next;
  };
  return { sitter: side(o.sitter, o.guards), owner: side(o.owner, o.hosts) };
}

const FAMILY_OF = new Map<string, TasteFamilyKey>(TASTE_FAMILIES.flatMap((f) => f.groups.flatMap((g) => g.tastes.map((t) => [t, f.key] as const))));
export const familyOfTaste = (taste: string): TasteFamilyKey | null => FAMILY_OF.get(taste) ?? null;

/** Trois goûts en images, de familles différentes quand c'est possible. */
export function tastesInPictures(tastes: readonly string[]): string[] {
  const seen = new Set<string>();
  const first = tastes.filter((t) => { const f = familyOfTaste(t); if (!f || seen.has(f)) return false; seen.add(f); return true; });
  return [...first, ...tastes.filter((t) => familyOfTaste(t) && !first.includes(t))].slice(0, 3);
}

export const outingOf = (taste: string) => TASTE_OUTINGS[taste] ?? TASTE_OUTINGS[TASTE_PARENT[taste] ?? ""] ?? null;

/* ── Le premier jour ──────────────────────────────────────────────── */

export const STARTERS = {
  aime: ["les maisons calmes", "les longues balades", "les jardins", "cuisiner pour les autres", "la compagnie des animaux"],
  suis: ["facile à vivre", "à l'écoute", "de bonne humeur", "quelqu'un de confiance"],
} as const;
export type Starter = keyof typeof STARTERS;
/** Un compte sur cinq n'a pas encore dit son prénom : la phrase commence alors par ce qu'il aime. */
export const starterOpening = (firstName: string) => (firstName.trim() ? `Je m'appelle ${firstName.trim()}, et j'aime ` : "J'aime ");
export const starterBio = (firstName: string, s: Partial<Record<Starter, string>>): string =>
  s.aime && s.suis ? `${starterOpening(firstName)}${s.aime}. On me dit souvent que je suis ${s.suis}.` : "";

/** Le coup de main, écrit librement, se pose au milieu d'une phrase : ni majuscule ni ponctuation en trop. */
export const helpsInPhrase = (text: string) => text.trim().replace(/[\s.,;:!…]+$/u, "").replace(/^\p{Lu}(?!\p{Lu})/u, (c) => c.toLowerCase());

/* ── Le bloc « Maintenant » ───────────────────────────────────────── */

/** Le texte compté par le barème de complétion (50 caractères). */
export const BIO_MIN = 50;
export type NowKind = "photo" | "bio" | "gouts" | "animal" | "garder" | "maison" | "identite" | "sortie";

/** Ce qui compte le plus en premier ; « Plus tard » passe à la suivante. */
export function nowSteps(o: {
  photo: boolean; bio: string; tastes: number; guards: boolean; hosts: boolean;
  animalsSaid: boolean; quietPet: boolean; housePhotos: number; verified: boolean; outing: boolean;
}): NowKind[] {
  const list: Array<NowKind | false> = [
    !o.photo && "photo",
    o.bio.trim().length < BIO_MIN && "bio",
    o.tastes === 0 && "gouts",
    o.guards && !o.animalsSaid && "garder",
    o.hosts && o.quietPet && "animal",
    o.hosts && o.housePhotos === 0 && "maison",
    !o.verified && "identite",
    o.outing && "sortie",
  ];
  return list.filter((v): v is NowKind => !!v);
}
