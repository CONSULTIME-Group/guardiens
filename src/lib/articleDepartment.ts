/**
 * Lot FIN1 (29/12/2026) : bloc « Les gardiens de votre département » en fin
 * d'article propriétaire. Un article local montre son département, un article
 * national laisse choisir. Les noms sont ceux de `seo_department_pages`.
 */
import { departmentIn } from "@/lib/departmentGrammar";

export interface ArticleDepartment {
  slug: string;
  name: string;
}

const RHONE: ArticleDepartment = { slug: "rhone", name: "Rhône" };
const SAVOIE: ArticleDepartment = { slug: "savoie", name: "Savoie" };
const HAUTE_SAVOIE: ArticleDepartment = { slug: "haute-savoie", name: "Haute-Savoie" };

export const LOCAL_ARTICLE_DEPARTMENTS: Record<string, ArticleDepartment> = {
  "garde-animaux-croix-rousse-lyon": RHONE,
  "garde-chat-domicile-lyon": RHONE,
  "garde-chat-presquile-lyon": RHONE,
  "garde-ferme-animaux-monts-du-lyonnais": RHONE,
  "meilleures-villes-vivre-chien-autour-lyon": RHONE,
  "ou-faire-garder-chien-lyon-vacances": RHONE,
  "parcs-chiens-lyon-guide-complet": RHONE,
  "pet-sitting-villeurbanne": RHONE,
  "garde-animaux-savoie-guide": SAVOIE,
  "house-sitting-aix-les-bains": SAVOIE,
  "house-sitting-hiver-montagne-savoie": SAVOIE,
  "faire-garder-residence-secondaire-montagne": SAVOIE,
  "garde-animaux-haute-savoie-guide": HAUTE_SAVOIE,
  "house-sitting-haute-savoie-annecy-megeve": HAUTE_SAVOIE,
  "parcs-balades-chiens-annecy-guide": HAUTE_SAVOIE,
  "parcs-balades-chiens-grenoble-guide": { slug: "isere", name: "Isère" },
  "garde-kaz-house-sitting-la-reunion": { slug: "la-reunion", name: "La Réunion" },
  "garde-maison-animaux-nouvelle-caledonie": { slug: "nouvelle-caledonie", name: "Nouvelle-Calédonie" },
  "garde-maison-animaux-tahiti": { slug: "polynesie-francaise", name: "Polynésie française" },
};

/** La maison à garder est hors de France : un département n'y répond pas. */
export const ABROAD_ARTICLES: ReadonlySet<string> = new Set([
  "expat-proprietaire-faire-garder-maison-etranger",
  "echange-reciproque-garde-maison-expatries",
]);

/** Articles propriétaires dont l'appel final est encore l'appel par défaut. */
export const EXTRA_OWNER_ARTICLES: ReadonlySet<string> = new Set([
  "prix-garde-animaux-maison",
  "garde-animaux-vacances-hiver",
]);

export type ArticleDepartmentMode = { kind: "local"; department: ArticleDepartment } | { kind: "choice" } | null;

export function articleDepartmentMode(slug: string, isOwnerArticle: boolean): ArticleDepartmentMode {
  if (ABROAD_ARTICLES.has(slug)) return null;
  if (!isOwnerArticle && !EXTRA_OWNER_ARTICLES.has(slug)) return null;
  const department = LOCAL_ARTICLE_DEPARTMENTS[slug];
  return department ? { kind: "local", department } : { kind: "choice" };
}

export interface DepartmentCounts {
  own: number;
  /** Null si la lecture des départements limitrophes échoue. */
  near: number | null;
}

/** « 20 gardiens inscrits en Savoie » et « , et 80 à proximité… ». Null sans gardien autour. */
export function departmentCountLine(name: string, counts: DepartmentCounts): { strong: string; rest: string } | null {
  const near = counts.near ?? 0;
  const label = (n: number) => `${n} ${n > 1 ? "gardiens inscrits" : "gardien inscrit"}`;
  if (counts.own > 0) {
    return {
      strong: `${label(counts.own)} ${departmentIn(name)}`,
      rest: near > 0 ? `, et ${near} à proximité, dans les départements d'à côté.` : ".",
    };
  }
  return near > 0 ? { strong: `${label(near)} à proximité`, rest: ", dans les départements d'à côté." } : null;
}
