/**
 * Lot PUBL4 (31/12/2026) : la garde, « le mot que vous laissez sur la table ».
 * Logique pure : l'ordre des questions, les textes composés, le portrait des animaux.
 * Aucun genre deviné, aucun détail inventé : rien n'est écrit que le membre n'ait déclaré ou touché.
 */
import { atCity } from "../../supabase/functions/_shared/bro1-copy.ts";
import { formatCityLabel } from "@/lib/cityLabel";
import { missesDates, missesPhoto } from "@/lib/almaPublish";
import type { MissionSitMode } from "@/lib/missionSitMode";
import { capitalizePetName } from "@/lib/ownerDeparture";
import { joinFr, type ExpressTexts } from "@/lib/sitExpress";
import { MAX_TITLE_LENGTH, type PublishBlocker } from "@/lib/sitPublishRules";

export const GARDE_FLAG = "garde_mot";

export interface GardePet { id?: string; name: string; species: string; character?: string | null; medication?: string | null }
export type GardeStep = "facon" | "dates" | "foyer" | "portrait" | "photo" | "relire" | "plus_tard" | "solution";
export const GARDE_LABEL: Readonly<Record<Exclude<GardeStep, "plus_tard" | "solution">, string>> = {
  facon: "la façon", dates: "les dates", foyer: "qui reste", portrait: "le portrait", photo: "la photo", relire: "la relecture",
};

/**
 * Les questions de cette visite. Ce que le profil sait déjà ne se redemande pas :
 * un membre au profil rempli garde les deux ou trois questions de l'annonce préparée.
 */
export function gardePlan(o: { resumed: boolean; blocking: Pick<PublishBlocker, "id">[]; homeKnown: boolean; pets: GardePet[] }): GardeStep[] {
  const plan: GardeStep[] = o.resumed ? [] : ["facon"];
  if (missesDates(o.blocking)) plan.push("dates");
  if (!o.homeKnown || (!o.resumed && o.pets.length === 0)) plan.push("foyer");
  if (!o.resumed && (o.pets.length === 0 || o.pets.some((p) => !(p.character ?? "").trim()))) plan.push("portrait");
  if (missesPhoto(o.blocking)) plan.push("photo");
  return [...plan, "relire"];
}

/* ------------------------------- Les animaux ------------------------------- */

export const PET_TILES = [
  { species: "cat", label: "Chat", art: "chat_garde", ask: "Le chat s'appelle" },
  { species: "dog", label: "Chien", art: "chien_garde", ask: "Le chien s'appelle" },
  { species: "farm_animal", label: "Poules, ferme", art: "poules_gardees", ask: "On les appelle" },
  { species: "nac", label: "Autre animal", art: "gamelle_a_son_nom", ask: "Votre animal s'appelle" },
] as const;
export const OTHER_SPECIES = [
  { value: "rodent", label: "Lapin, rongeur" }, { value: "bird", label: "Oiseau" }, { value: "horse", label: "Cheval" },
  { value: "fish", label: "Poissons" }, { value: "reptile", label: "Reptile" }, { value: "nac", label: "Autre" },
] as const;

const lower = (n: string) => n.replace(/^(Les|Nos|Mes) /, (m) => m.toLowerCase());
/** « Moka », « Moka et les poules ». Au milieu d'une phrase, « Les poules » perd sa majuscule. */
export function petsPhrase(pets: Pick<GardePet, "name">[], start = false): string {
  const names = pets.map((p) => capitalizePetName(p.name)).filter(Boolean);
  return joinFr(names.map((n, i) => (start && i === 0 ? n : lower(n))));
}
export const petsPlural = (pets: Pick<GardePet, "name">[]) => pets.length > 1 || /^(les|nos|mes) /i.test(pets[0]?.name.trim() ?? "");

const KIND: Record<string, [string, string]> = {
  cat: ["un chat", "chats"], dog: ["un chien", "chiens"], horse: ["un cheval", "chevaux"], bird: ["un oiseau", "oiseaux"],
};
/** « d'un chat », « de deux chats et d'un chien », ou « d'animaux » quand le détail serait trop long. */
export function kindsPhrase(pets: Pick<GardePet, "species" | "name">[]): string {
  const hens = pets.filter((p) => p.species === "farm_animal" && /^(les |nos |mes )?poules$/i.test(p.name.trim()));
  if (hens.length === 1 && pets.length <= 3) {
    const rest = pets.filter((p) => p !== hens[0]);
    if (rest.length === 0) return "de poules";
    const others = kindsPhrase(rest);
    if (!/animal|animaux/.test(others) && !others.includes(" et ")) return `${others} et de poules`;
  }
  const counts = new Map<string, number>();
  for (const p of pets) counts.set(p.species, (counts.get(p.species) ?? 0) + 1);
  const words = ["", "", "deux", "trois", "quatre", "cinq", "six"];
  if ([...counts].some(([k, n]) => !KIND[k] || n >= words.length) || counts.size > 2) return petsPlural(pets) ? "d'animaux" : "d'un animal";
  return joinFr([...counts].map(([k, n]) => (n === 1 ? `d'${KIND[k][0]}` : `de ${words[n]} ${KIND[k][1]}`)));
}

/* ------------------------------- Les textes ------------------------------- */

const HOME: Record<string, string> = { house: "maison", apartment: "appartement", farm: "ferme", chalet: "chalet" };
export interface GardeFacts { housing: string | null; city: string | null; pets: GardePet[] }

/** Mêmes faits, même texte : c'est ce qui permet de reconnaître un texte que le membre n'a pas touché. */
export function gardeTexts({ housing, city, pets }: GardeFacts): ExpressTexts {
  const home = HOME[housing ?? ""] ?? "logement";
  const place = formatCityLabel(city ?? "").trim();
  const where = place ? ` ${atCity(place)}` : "";
  const many = petsPlural(pets);
  const of = /^[aeiouy]/.test(home) ? "d'" : "de ";
  // Logement pas encore choisi : le titre ne l'invente pas.
  const start = housing ? `Garde ${of}${home}` : pets.length ? "Garde de la maison" : "Garde";
  const full = `${start}${pets.length ? ` et ${kindsPhrase(pets)}` : ""}${where}`;
  const title = (full.length <= MAX_TITLE_LENGTH ? full : `${start}${where}`).slice(0, MAX_TITLE_LENGTH);
  if (pets.length === 0) return {
    title,
    absenceReason: "Nous nous absentons, et la maison reste. Elle aime qu'on ouvre ses volets.",
    sitterExpectations: "Nous cherchons une personne attentive, pour vivre chez nous pendant notre absence. Faites comme chez vous.",
  };
  const who = petsPhrase(pets, true) || (many ? "Nos animaux" : "Notre animal");
  const kinds = new Set(pets.map((p) => p.species));
  const ease = kinds.size === 1 && KIND[pets[0].species] ? `les ${KIND[pets[0].species][1]}` : "les animaux";
  return {
    title,
    absenceReason: `Nous nous absentons. ${who} ${many ? "restent" : "reste"} à la maison, et un peu de compagnie ${many ? "leur" : "lui"} ferait plaisir.`,
    sitterExpectations: `Nous cherchons une personne à l'aise avec ${ease}, pour vivre chez nous pendant notre absence. Faites comme chez vous.`,
  };
}

/** Un texte vide ou encore identique à la proposition précédente suit les nouveaux faits ; un mot du membre ne bouge plus. */
export function followFacts(current: ExpressTexts, before: ExpressTexts, now: ExpressTexts): ExpressTexts {
  const pick = (k: keyof ExpressTexts) => (!current[k].trim() || current[k] === before[k] ? now[k] : current[k]);
  return { title: pick("title"), absenceReason: pick("absenceReason"), sitterExpectations: pick("sitterExpectations") };
}

/* ------------------------------- Le portrait ------------------------------- */

const TRAITS: Record<string, readonly string[]> = {
  cat: ["Dort sur le lit, autant le dire", "Se cache deux jours, puis ne vous quitte plus", "Vient sur les genoux, jamais dans les bras", "Réclame à six heures du matin", "Vit sa vie et rentre pour dîner"],
  dog: ["Vous suit partout, même à la salle de bain", "Fait la fête à tout le monde", "Tire un peu en laisse, au début", "A peur de l'orage", "Ronfle, mais avec talent"],
  farm_animal: ["Demande peu, mais tous les jours", "Rentre tout seul à la nuit tombée", "Accourt pour les épluchures"],
};
const OTHER_TRAITS = ["Aime ses habitudes", "Demande peu, mais tous les jours", "Adore qu'on lui parle"] as const;
const FLOCK = ["Demandent peu, mais tous les jours", "Rentrent au nid à la nuit tombée", "Accourent pour les épluchures"] as const;
export const traitsFor = (pet: Pick<GardePet, "species" | "name">): readonly string[] =>
  pet.species === "farm_animal" && petsPlural([pet]) ? FLOCK : TRAITS[pet.species] ?? OTHER_TRAITS;
export const CHARACTER_MAX = 300;

export interface Portrait { picked: string[]; own: string }
const dot = (s: string) => (/[.!?…]$/.test(s) ? s : `${s}.`);
/** Le caractère de la fiche animal : les traits touchés, puis les mots du membre. */
export function composeCharacter({ picked, own }: Portrait): string {
  return [...picked, own.trim()].filter(Boolean).map(dot).join(" ").slice(0, CHARACTER_MAX);
}
export function readCharacter(text: string | null | undefined, pet: Pick<GardePet, "species" | "name">): Portrait {
  let own = (text ?? "").trim();
  const picked: string[] = [];
  for (const t of traitsFor(pet)) {
    if (!own.includes(dot(t))) continue;
    picked.push(t);
    own = own.replace(dot(t), "").replace(/\s+/g, " ").trim();
  }
  return { picked, own };
}
export const CARE_CHOICES = ["Aucun", "Un comprimé chaque jour", "Des soins à expliquer"] as const;

/* --------------------------------- Le lieu --------------------------------- */

/** Des débuts de phrase à prendre d'un geste. Rien ne s'écrit d'office : le lieu est à lui. */
export const PLACE_LINES = [
  { label: "Le jardin", line: "Le matin, le café se prend au jardin." },
  { label: "Le salon", line: "Le salon est l'endroit où l'on finit toujours la soirée." },
  { label: "La chambre", line: "La chambre est au calme, on y dort bien." },
  { label: "Le fauteuil", line: "Le meilleur fauteuil est déjà pris, vous verrez." },
] as const;
export const PLACE_MAX = 800;

/* ------------------------------- Les réactions ------------------------------- */

/** En dessous, les gardiens se déplacent moins volontiers : un passage chaque jour est proposé. */
export const SHORT_STAY_NIGHTS = 4;
export function nightsRemark(n: number): string {
  if (n < SHORT_STAY_NIGHTS) return "";
  return `${n} nuits. ${n <= 9 ? "Assez pour se faire adopter." : n <= 16 ? "Assez pour que la boulangère demande des nouvelles." : "À ce stade, on fait partie de la famille."}`;
}
export const FACON_REMARK = {
  garde: "La solution la plus douce : tout change, sauf la gamelle.",
  visites: "Très bien pour quelques jours, surtout près de chez vous.",
  accueil: "Pensez au plaid préféré. Il voyage toujours avec.",
} as const;
export type GardeFacon = keyof typeof FACON_REMARK;

/* ------------------------ Passage vers le coup de main ------------------------ */

/** Les réponses déjà données suivent. Hors de l'adresse : le nom d'un animal n'a rien à y faire. */
const HANDOFF_KEY = "guardiens:absence";
export interface AbsenceHandoff { mode: MissionSitMode; animal: boolean; title: string; words: string; start: string; end: string }
export function absenceNeed(facon: Exclude<GardeFacon, "garde">, pets: GardePet[], start: string, end: string): AbsenceHandoff {
  const who = petsPhrase(pets);
  const many = petsPlural(pets);
  const visits = facon === "visites";
  return {
    mode: visits ? "visits" : "at_helper",
    animal: !visits || pets.length > 0,
    title: visits ? (who ? `Passer voir ${who} pendant notre absence` : "Passer à la maison pendant notre absence") : `Accueillir ${who || "notre animal"} pendant notre absence`,
    words: visits
      ? `Nous nous absentons. Il nous faudrait quelqu'un qui passe chaque jour ${who ? `voir ${who}` : "ouvrir les volets et arroser les plantes"}.`
      : `Nous nous absentons. ${petsPhrase(pets, true) || "Notre animal"} ${many ? "cherchent" : "cherche"} une maison où poser ${many ? "leurs" : "ses"} affaires.`,
    start, end,
  };
}
export function leaveHandoff(h: AbsenceHandoff): void {
  try { sessionStorage.setItem(HANDOFF_KEY, JSON.stringify(h)); } catch { /* sans stockage, le formulaire s'ouvre vide */ }
}
export function readHandoff(params: URLSearchParams): AbsenceHandoff | null {
  if (params.get("depuis") !== "absence") return null;
  try { return JSON.parse(sessionStorage.getItem(HANDOFF_KEY) ?? "null") as AbsenceHandoff | null; } catch { return null; }
}
export const HANDOFF_PATH = "/petites-missions/creer?depuis=absence";
