/**
 * Lot PRF2 (30/12/2026, maquettes https://claude.ai/artifact/XDqKX7uLMyHktGFoA32UAR, « Ok go » de Jérémie) :
 * le profil est la page du membre, on touche un mot pour le changer. Règles pures, sans lecture réseau.
 *
 * Un mot n'écrit que dans la fiche dont il parle : « je garde » côté gardien, « quand je pars » côté
 * propriétaire. Les réponses d'un double rôle ne sont jamais recopiées d'une fiche à l'autre.
 */
import type { SitterProfileData } from "@/hooks/useSitterProfile";
import type { OwnerProfileData } from "@/hooks/useOwnerProfile";
import { travelZoneLabels } from "@/lib/travelZones";
import { tripsAnswerOf, tripsColumns, type TripsAnswer } from "@/lib/trips";
import { declaredMobility, distinctTastes, sentenceList } from "@/lib/fiche/regles";
import { DREAM_PLACES } from "@/lib/welcome";
import { TASTE_FAMILIES, TASTE_OUTINGS, TASTE_PARENT, type TasteFamilyKey } from "@/lib/tastes";

export type WordKey = "dispo" | "animaux" | "lieux" | "duree" | "presence" | "transport" | "attente" | "nouvelles" | "avant" | "reve";
export type Side = "sitter" | "owner" | "welcome";
type Answers = { sitter: SitterProfileData; owner: OwnerProfileData; dream: string | null };
export type WordPatch =
  | { side: "sitter"; patch: Partial<SitterProfileData> }
  | { side: "owner"; patch: Partial<OwnerProfileData> }
  | { side: "welcome"; patch: { dream_place: string | null } };

interface Choice { id: string; label: string }
interface WordRule {
  /** Dit au-dessus des choix. */
  intro: string;
  help?: string;
  multiple?: boolean;
  choices: readonly Choice[];
  read: (a: Answers) => string[];
  write: (ids: string[]) => WordPatch;
  /** Ce que la phrase dit, quand la réponse ne se résume pas aux choix. */
  text?: (a: Answers) => string;
}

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
    intro: "En ce moment, vous êtes",
    choices: [{ id: "oui", label: "Disponible pour garder" }, { id: "non", label: "Pas disponible en ce moment" }],
    read: (a) => [a.sitter.is_available ? "oui" : "non"],
    write: ([v]) => ({ side: "sitter", patch: { is_available: v === "oui" } }),
    // La base écrit « non » à l'inscription (1 527 gardiens sur 1 825 au 30/12/2026) : la page invite, elle n'affirme pas.
    text: (a) => (a.sitter.is_available ? "Disponible pour garder" : "Dire que je suis disponible"),
  },
  animaux: {
    intro: "Vous gardez", multiple: true, choices: ANIMALS,
    read: (a) => a.sitter.animal_types,
    write: (ids) => ({ side: "sitter", patch: { animal_types: ids } }),
  },
  // Jérémie, 30/12/2026 : on part souvent bien plus loin que 50 km pour une garde. La page demande où, jamais combien de kilomètres.
  lieux: {
    intro: "Vous iriez garder", help: "Les propriétaires de ces lieux pourront vous trouver. Les annonces que vous recevez se choisissent à part. Régions et pays précis : « Où et quand je peux garder », en bas de la page.",
    choices: [{ id: "local", label: "près de chez moi" }, { id: "country:FR", label: "partout en France" }, { id: "continent:EU", label: "partout en Europe" }, { id: "world", label: "partout dans le monde" }],
    read: (a) => { const w = widestZone(a.sitter.travel_zones); return w ? [w] : []; },
    write: ([v]) => ({ side: "sitter", patch: { travel_zones: v ? [v] : null } }),
    text: (a) => {
      const zones = a.sitter.travel_zones ?? [];
      const wide = widestZone(zones);
      if (wide) return WORDS.lieux.choices.find((c) => c.id === wide)!.label;
      const far = travelZoneLabels(zones.filter((z) => z !== "local")).map((l) => l.replace(/^Région /, ""));
      if (!far.length) return "";
      const names = far.length > 3 ? `${far.slice(0, 3).join(", ")} et ailleurs` : sentenceList(far);
      return zones.includes("local") ? `près de chez moi et plus loin (${names})` : `là où j'ai envie d'aller (${names})`;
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
};

export const UNSAID = "à vous de dire";

export interface WordView { key: WordKey; text: string; said: boolean; selected: string[]; choices: readonly Choice[]; intro: string; help?: string; multiple: boolean }

export function wordView(key: WordKey, a: Answers): WordView {
  const w = WORDS[key];
  const selected = w.read(a);
  const all = selected.includes("Tous") ? ["tous les animaux"] : w.choices.filter((c) => selected.includes(c.id)).map((c) => c.label);
  const text = w.text ? w.text(a) : sentenceList(all);
  return { key, text: text || UNSAID, said: !!text, selected, choices: w.choices, intro: w.intro, help: w.help, multiple: !!w.multiple };
}

/** « Tous » vaut toutes les espèces : il se choisit seul. */
export function toggleAnimal(current: readonly string[], id: string): string[] {
  if (current.includes(id)) return current.filter((v) => v !== id);
  return id === "Tous" ? ["Tous"] : [...current.filter((v) => v !== "Tous"), id];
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
