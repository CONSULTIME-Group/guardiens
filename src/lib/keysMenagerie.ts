import { formatFirstName } from "@/lib/formatFirstName";
/**
 * Lot CLE4c (09/12/2026) : la ménagerie de « Les clés ».
 *
 * Textes et calculs d'affichage de keys_my_menagerie() et de la vue
 * member_menagerie_public. Les animaux d'une garde sont ceux relevés au début
 * de la garde (sit_pet_snapshots), pas les animaux actuels du logement.
 */
import { communeLabel } from "@/lib/keysGrades";
import { REGION_NAMES } from "@/lib/regions";

export interface MenagerieRecordLongest { days: number; city: string | null; names: string[] }
export interface MenagerieRecordTribe { count: number; city: string | null; by_species: Record<string, number> | null }
export interface MenagerieRecordFirst {
  date: string | null;
  city: string | null;
  pet: { name: string | null; species: string; breed: string | null } | null;
}

export interface SitterMenagerie {
  animals: number;
  by_species: Record<string, number>;
  breeds: number;
  days: number;
  gardes: number;
  communes: number;
  since: string | null;
  longest: MenagerieRecordLongest | null;
  tribe: MenagerieRecordTribe | null;
  first: MenagerieRecordFirst | null;
  /** Lot CLE11 : records ajoutés par la migration 0225 (absents avant). */
  farthest?: { km: number; city: string | null } | null;
  species_mix?: { count: number; city: string | null; species: string[] } | null;
  loyal?: { count: number; first_name: string | null; city: string | null } | null;
}

export interface OwnerPet { name: string | null; species: string; sitters: number; days: number | null; gardes: number }

export interface MyMenagerie {
  sitter: SitterMenagerie | null;
  owner: { pets: OwnerPet[] } | null;
  show_menagerie: boolean;
}

/**
 * Lot CLE11 : une aquarelle par espèce (style verrouillé du 01/11). Chiens,
 * chats et ferme reprennent l'aquarelle de leur carte ; une espèce inconnue
 * prend celle des NAC.
 */
const SPECIES_IMAGE: Record<string, string> = {
  dog: "/cles/cartes/chien_garde.webp",
  cat: "/cles/cartes/chat_garde.webp",
  farm_animal: "/cles/cartes/poules_gardees.webp",
  horse: "/cles/especes/horse.webp",
  bird: "/cles/especes/bird.webp",
  rodent: "/cles/especes/rodent.webp",
  fish: "/cles/especes/fish.webp",
  reptile: "/cles/especes/reptile.webp",
  nac: "/cles/especes/nac.webp",
};
export function speciesImage(species: string): string {
  return SPECIES_IMAGE[species] ?? SPECIES_IMAGE.nac;
}

/** Espèces au pluriel, pour les pastilles de la ménagerie. */
export const MENAGERIE_SPECIES_PLURAL: Record<string, string> = {
  dog: "Chiens",
  cat: "Chats",
  horse: "Chevaux",
  bird: "Oiseaux",
  rodent: "Rongeurs",
  fish: "Poissons",
  reptile: "Reptiles",
  farm_animal: "Animaux de ferme",
  nac: "NAC",
};

const SPECIES_ONE: Record<string, [string, string]> = {
  // [singulier, pluriel], minuscules, pour les phrases.
  dog: ["chien", "chiens"],
  cat: ["chat", "chats"],
  horse: ["cheval", "chevaux"],
  bird: ["oiseau", "oiseaux"],
  rodent: ["rongeur", "rongeurs"],
  fish: ["poisson", "poissons"],
  reptile: ["reptile", "reptiles"],
  farm_animal: ["animal de ferme", "animaux de ferme"],
  nac: ["NAC", "NAC"],
};

const NUMBERS = ["zéro", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix", "onze", "douze"];

/** Nombre écrit en lettres jusqu'à douze, en chiffres au-delà. */
export function spelled(n: number): string {
  if (!Number.isInteger(n) || n < 0) return String(n);
  return n <= 12 ? NUMBERS[n] : String(n);
}

const cap = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

export function speciesCount(species: string, n: number): string {
  const [one, many] = SPECIES_ONE[species] ?? ["animal", "animaux"];
  return `${spelled(n)} ${n > 1 ? many : one}`;
}

/**
 * « 14 animaux gardés · 5 races », ligne du profil public. Lot CLE13 : quand
 * la première garde précède l'inscription (fondateurs), « 238 animaux gardés
 * depuis 2019 · 36 races », pour que l'ancienneté sur le site et le nombre de
 * gardes se lisent sans contradiction.
 */
export function menagerieProfileLine(animals: number, breeds: number, since?: string | null, memberSince?: string | null): string | null {
  if (!animals || animals < 1) return null;
  const sinceYear = since ? Number(String(since).slice(0, 4)) : NaN;
  const memberYear = memberSince ? new Date(memberSince).getFullYear() : NaN;
  const before = Number.isFinite(sinceYear) && Number.isFinite(memberYear) && sinceYear < memberYear;
  const a = `${animals} ${animals > 1 ? "animaux gardés" : "animal gardé"}${before ? ` depuis ${sinceYear}` : ""}`;
  if (!breeds || breeds < 1) return a;
  return `${a} · ${breeds} ${breeds > 1 ? "races" : "race"}`;
}

/** Pastilles par espèce, triées par nombre. */
export function speciesChips(by: Record<string, number> | null | undefined): Array<{ species: string; label: string; count: number }> {
  return Object.entries(by ?? {})
    .filter(([, n]) => typeof n === "number" && n > 0)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    // Lot CLE16 : « 1 chat », et non plus « 1 chats ».
    .map(([species, count]) => ({ species, label: count === 1 && SPECIES_ONE[species] ? cap(SPECIES_ONE[species][0]) : MENAGERIE_SPECIES_PLURAL[species] ?? "Autres", count }));
}

/**
 * La phrase pour sourire : « Huit chiens pour quatre chats : vous êtes plutôt
 * team chiens. » Seulement quand chiens et chats sont là tous les deux.
 */
export function teamLine(by: Record<string, number> | null | undefined): string | null {
  const dogs = by?.dog ?? 0;
  const cats = by?.cat ?? 0;
  if (dogs < 1 || cats < 1) return null;
  const head = `${cap(speciesCount("dog", dogs))} pour ${speciesCount("cat", cats)}`;
  if (dogs > cats) return `${head} : vous êtes plutôt team chiens.`;
  if (cats > dogs) return `${head} : vous êtes plutôt team chats.`;
  return `${head} : un cœur partagé, à égalité parfaite.`;
}

const MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

/** « depuis mars », ou « depuis mars 2025 » pour une autre année. */
export function sinceLabel(iso: string | null | undefined, today: Date = new Date()): string | null {
  if (!iso || !/^\d{4}-\d{2}-\d{2}/.test(iso)) return null;
  const y = Number(iso.slice(0, 4));
  const m = Number(iso.slice(5, 7));
  if (!(m >= 1 && m <= 12)) return null;
  return y === today.getFullYear() ? `depuis ${MONTHS[m - 1]}` : `depuis ${MONTHS[m - 1]} ${y}`;
}

function monthLabel(iso: string | null | undefined, today: Date): string | null {
  const s = sinceLabel(iso, today);
  return s ? s.replace(/^depuis /, "en ") : null;
}

function joinNames(names: string[]): string {
  const n = names.filter(Boolean);
  if (n.length <= 1) return n[0] ?? "";
  return `${n.slice(0, -1).join(", ")} et ${n[n.length - 1]}`;
}

export function recordLines(m: SitterMenagerie, today: Date = new Date()): Array<{ key: string; label: string; text: string }> {
  const out: Array<{ key: string; label: string; text: string }> = [];
  const place = (c: string | null) => communeLabel(c) ?? c ?? "";
  // Lot CLE11 : la plus loin de chez vous, en km arrondis.
  if (m.farthest && m.farthest.km >= 1 && m.gardes > 1) {
    const where = m.farthest.city ? `, à ${place(m.farthest.city)}` : "";
    out.push({ key: "farthest", label: "La plus loin de chez vous", text: `${fmtKm(m.farthest.km)} km${where}.` });
  }
  if (m.longest && m.longest.days > 0 && m.gardes > 1) {
    const where = m.longest.city ? ` à ${place(m.longest.city)}` : "";
    const who = m.longest.names?.length ? `, avec ${joinNames(m.longest.names)}` : "";
    out.push({ key: "longest", label: "La plus longue", text: `${m.longest.days} ${m.longest.days > 1 ? "jours" : "jour"}${where}${who}.` });
  }
  if (m.tribe && m.tribe.count >= 2) {
    const where = m.tribe.city ? ` à ${place(m.tribe.city)}` : "";
    const parts = speciesChips(m.tribe.by_species).map((c) => speciesCount(c.species, c.count));
    const detail = parts.length > 1 ? `, ${joinNames(parts)}` : "";
    out.push({ key: "tribe", label: "La plus grande tribu", text: `${m.tribe.count} animaux d'un coup${where}${detail}.` });
  }
  if (m.species_mix && m.species_mix.count >= 2 && m.species_mix.species?.length) {
    const where = m.species_mix.city ? `, à ${place(m.species_mix.city)}` : "";
    const names = m.species_mix.species.map((sp) => (SPECIES_ONE[sp] ?? SPECIES_ONE.nac)[0]);
    out.push({ key: "species_mix", label: "Le plus d'espèces", text: `${cap(joinNames(names))} dans la même garde${where}.` });
  }
  if (m.loyal && m.loyal.count >= 2) {
    const who = m.loyal.first_name ? formatFirstName(m.loyal.first_name) : null;
    const where = m.loyal.city ? `, à ${place(m.loyal.city)}` : "";
    out.push({ key: "loyal", label: "La famille fidèle", text: who ? `${m.loyal.count} gardes chez ${who}${where}.` : `${m.loyal.count} gardes dans la même famille${where}.` });
  }
  if (m.first?.pet?.name) {
    const breed = m.first.pet.breed ? ` (${m.first.pet.breed.toLowerCase()})` : "";
    const when = monthLabel(m.first.date, today);
    out.push({ key: "first", label: "La première", text: `${m.first.pet.name}${breed}${when ? `, ${when}` : ""}.` });
  }
  return out;
}

function fmtKm(n: number): string {
  return new Intl.NumberFormat("fr-FR").format(Math.round(n));
}

/** Pendentif côté propriétaire : « Rio a eu 3 gardiens et 47 jours de garde. » */
export function ownerPendantLine(p: OwnerPet): string | null {
  const name = p.name?.trim();
  if (!name || !p.sitters || p.sitters < 1) return null;
  const sitters = `${p.sitters} ${p.sitters > 1 ? "gardiens" : "gardien"}`;
  const days = p.days && p.days > 0 ? ` et ${p.days} ${p.days > 1 ? "jours" : "jour"} de garde` : "";
  return `${name} a eu ${sitters}${days}.`;
}

/** Lot CLE4b : régions des timbres (valeurs de keys_region), libellés repris de src/lib/regions.ts. */
const STAMP_REGION_CODES: Record<string, string> = {
  auvergne_rhone_alpes: "ARA",
  bourgogne_franche_comte: "BFC",
  bretagne: "BRE",
  centre_val_de_loire: "CVL",
  corse: "COR",
  grand_est: "GES",
  hauts_de_france: "HDF",
  ile_de_france: "IDF",
  normandie: "NOR",
  nouvelle_aquitaine: "NAQ",
  occitanie: "OCC",
  pays_de_la_loire: "PDL",
  provence_alpes_cote_d_azur: "PAC",
  outre_mer: "DOM",
};

export const STAMP_REGION_LABELS: Record<string, string> = Object.fromEntries(
  Object.entries(STAMP_REGION_CODES).map(([k, code]) => [k, REGION_NAMES[code]]),
);

export function stampRegionLabel(region: string | null | undefined): string {
  return (region && STAMP_REGION_LABELS[region]) || "Autres lieux";
}

export function stampImage(region: string | null | undefined): string | null {
  return region && STAMP_REGION_LABELS[region] ? `/cles/timbres/${region}.webp` : null;
}

export function cardImage(code: string): string {
  return `/cles/cartes/${code}.webp`;
}

/** Timbres groupés par région, région la plus fournie d'abord (page Récompenses, profil public). */
export function groupStamps<T extends { commune: string; region: string | null }>(stamps: T[]): Array<{ region: string; label: string; communes: string[] }> {
  const map = new Map<string, string[]>();
  for (const s of stamps) {
    const r = s.region || "inconnue";
    map.set(r, [...(map.get(r) ?? []), s.commune]);
  }
  return [...map.entries()]
    .map(([region, communes]) => ({ region, label: stampRegionLabel(region), communes }))
    .sort((a, b) => b.communes.length - a.communes.length || a.label.localeCompare(b.label, "fr"));
}
