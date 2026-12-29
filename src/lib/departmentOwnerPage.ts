/**
 * Lot DEP1 (29/12/2026) : textes de la page département, tournée vers le
 * propriétaire. Les textes en base des 101 départements suivent deux modèles
 * identiques à l'article près ; ils sont remplacés au rendu. Une page au texte
 * propre (Polynésie française, Nouvelle-Calédonie) garde le sien.
 */
import { asciiSlug } from "@/lib/asciiSlug";
import { cityAt } from "@/lib/cityGrammar";
import { publicFirstName } from "@/lib/displayName";
import { homeCityDisplay } from "@/lib/homeListingPlace";
import type { OtherWayKey } from "@/lib/cityAnswer";

const TEMPLATE_TITLE = /^(Garde d'animaux et house sitting|Garde chien et chat) /;

export const isTemplateDepartmentTitle = (title: string | null | undefined): boolean => TEMPLATE_TITLE.test(title ?? "");

/** Outre-mer : codes à trois chiffres, 971 à 988. */
export const isOverseasCode = (code: string | null | undefined): boolean => /^9[78]\d$/.test(code ?? "");

/** Ville principale citée par le texte modèle : « couvre Périgueux et… », « dont Privas et Aubenas… ». */
export function templateMainCity(intro: string | null | undefined): string | null {
  const text = intro ?? "";
  const m = /dont ([^,.]+?) et /.exec(text) ?? /couvre ([^,.]+?) et plusieurs villes/.exec(text);
  return m && !/^plusieurs/.test(m[1]) ? m[1] : null;
}

/**
 * Lot DEP3 : une introduction propre au territoire est longue. Ses deux
 * premières phrases restent en haut, au-dessus du bouton, la suite descend.
 */
export function splitTerritoryIntro(intro: string | null | undefined): { lead: string; rest: string } {
  // Sans assertion arrière : les anciens iPhone ne la lisent pas (REC1).
  const sentences = (intro ?? "").trim().replace(/([.!?])\s+(?=[A-ZÀ-ÖØ-Þ])/g, "$1\n").split("\n");
  return { lead: sentences.slice(0, 2).join(" "), rest: sentences.slice(2).join(" ") };
}

export function departmentOwnerIntro(mainCity: string | null, department: string): string {
  const where = mainCity && mainCity !== department ? `, ${cityAt(mainCity)} comme dans les autres communes du département` : "";
  return `Un gardien s'installe chez vous pendant votre absence${where}. Vos animaux gardent leurs habitudes et votre maison reste habitée. On parle aussi de house sitting ou de home sitting.`;
}

/** « 7 gardiens inscrits en Dordogne, 66 dans les départements voisins ». Null sans gardien. */
export function departmentSittersLine(deptIn: string, own: number, neighbors: number | null): string | null {
  const near = neighbors ?? 0;
  if (own <= 0) return near > 0 ? `${near} ${near > 1 ? "gardiens inscrits" : "gardien inscrit"} dans les départements voisins` : null;
  return `${own} ${own > 1 ? "gardiens inscrits" : "gardien inscrit"} ${deptIn}${near > 0 ? `, ${near} dans les départements voisins` : ""}`;
}

/** En dessous de trois, un nombre dessert la page : la phrase reste sans chiffre. */
const MIN_COUNT = 3;

export function departmentWayTexts(deptIn: string, hasNeighbors: boolean, openSits: number, helpers: number | null): Record<OtherWayKey, string> {
  const area = hasNeighbors ? `${deptIn} et dans les départements voisins` : deptIn;
  return {
    garder: openSits >= MIN_COUNT ? `${openSits} maisons cherchent un gardien ${area}.` : "Voir les annonces ouvertes, en France et ailleurs.",
    aide: (helpers ?? 0) >= MIN_COUNT ? `${helpers} personnes en proposent ${area}.` : "Arroser les plantes, faire des courses, réparer.",
    sortie: "Une randonnée, un marché, un repas : dites ce qui vous plaît.",
  };
}

export interface SitterLinkRow { id: string; first_name: string | null; city: string | null }
export interface CommuneGroup<T extends SitterLinkRow> { commune: string | null; sitters: T[] }

/** Gardiens rangés par commune, dans l'ordre alphabétique ; sans commune en dernier. */
export function sittersByCommune<T extends SitterLinkRow>(rows: T[]): CommuneGroup<T>[] {
  const groups = new Map<string, CommuneGroup<T>>();
  for (const row of rows) {
    const commune = homeCityDisplay(row.city) || null;
    const key = asciiSlug(commune ?? "");
    const group = groups.get(key) ?? { commune, sitters: [] };
    // « Caluire Et Cuire » et « Caluire-et-Cuire » : une seule commune, l'écriture à traits d'union l'emporte.
    if (commune?.includes("-")) group.commune = commune;
    group.sitters.push(row);
    groups.set(key, group);
  }
  return [...groups.values()].sort((a, b) =>
    Number(a.commune === null) - Number(b.commune === null) || (a.commune ?? "").localeCompare(b.commune ?? "", "fr"));
}

/** Prénom public avec une majuscule, repli neutre, jamais d'identifiant. */
export function sitterName(firstName: string | null | undefined): string {
  const name = publicFirstName(firstName);
  return name ? name.charAt(0).toLocaleUpperCase("fr") + name.slice(1) : "Gardien inscrit";
}
