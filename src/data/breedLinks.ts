/**
 * Maillage des fiches de race (lot RACE6, 29/11/2026, audit
 * claude/audit-page-races-29-novembre-2026.md).
 *
 * Liens écrits dans le code, donc présents dans la copie servie aux robots
 * sans lecture en base supplémentaire :
 * - une fiche et l'article du journal sur la même race, dans les deux sens ;
 * - un article qui cite des races et les fiches de ces races ;
 * - une fiche et les articles du journal sur son espèce.
 *
 * Noms de race : nom officiel de breed_profiles (le href passe par
 * buildBreedEditorialHref, même règle que BreedPage). Fiche « malinois »
 * fusionnée : la cible est « berger belge malinois ».
 * Slugs relus en base le 29/11/2026 (articles publiés, indexables).
 */
import { buildBreedEditorialHref } from "../../supabase/functions/_shared/breeds/breedEditorialHref";

export interface BreedRef {
  species: string;
  breed: string;
}

export interface ArticleRef {
  slug: string;
  title: string;
}

export interface BreedArticlePair extends BreedRef {
  article: ArticleRef;
}

/** Une fiche, un article du journal sur la même race. */
export const BREED_ARTICLE_PAIRS: readonly BreedArticlePair[] = [
  { species: "dog", breed: "berger allemand", article: { slug: "berger-allemand-guide-race", title: "Faire garder un Berger allemand : habitudes, sorties et passation" } },
  { species: "dog", breed: "berger australien", article: { slug: "berger-australien-guide-race", title: "Faire garder un Berger australien : activité, repos et consignes de santé" } },
  { species: "dog", breed: "border collie", article: { slug: "border-collie-guide-race-complet", title: "Faire garder un Border collie : routine, sorties et réactions au mouvement" } },
  { species: "dog", breed: "bouledogue français", article: { slug: "bouledogue-francais-guide-race-complet", title: "Bouledogue français et chaleur : le faire garder en sécurité" } },
  { species: "dog", breed: "cavalier king charles", article: { slug: "cavalier-king-charles-guide-race", title: "Faire garder un Cavalier King Charles : présence, traitements et passation" } },
  { species: "dog", breed: "golden retriever", article: { slug: "golden-retriever-guide-race-complet", title: "Faire garder un Golden retriever : sorties, repas et accès à l'eau" } },
  { species: "dog", breed: "labrador retriever", article: { slug: "labrador-retriever-guide-race", title: "Faire garder son Labrador : repas, sorties et précautions à transmettre" } },
  { species: "dog", breed: "berger belge malinois", article: { slug: "malinois-guide-race-complet", title: "Faire garder son Malinois : activité, repos et conditions à préparer" } },
  { species: "cat", breed: "bengal", article: { slug: "bengal-guide-race", title: "Faire garder un Bengal : jeux, habitudes et préparation du séjour" } },
  { species: "cat", breed: "maine coon", article: { slug: "maine-coon-guide-race", title: "Faire garder son Maine Coon : pelage, habitudes et suivi à préparer" } },
  { species: "cat", breed: "persan", article: { slug: "persan-guide-race", title: "Faire garder son Persan : pelage, yeux et consignes à transmettre" } },
  { species: "cat", breed: "siamois", article: { slug: "siamois-guide-race", title: "Faire garder son Siamois : présence, miaulements et repères" } },
];

/** Articles qui citent d'autres races que la leur (relevé en base du 29/11/2026). */
const EXTRA_ARTICLE_FICHES: Record<string, readonly BreedRef[]> = {
  "bouledogue-francais-guide-race-complet": [
    { species: "dog", breed: "bouledogue anglais" },
    { species: "dog", breed: "boxer" },
  ],
  "garde-chien-faire-garder-son-chien": [
    { species: "dog", breed: "labrador retriever" },
    { species: "dog", breed: "golden retriever" },
    { species: "dog", breed: "berger allemand" },
    { species: "dog", breed: "berger australien" },
    { species: "dog", breed: "border collie" },
    { species: "dog", breed: "bouledogue français" },
    { species: "dog", breed: "cavalier king charles" },
    { species: "dog", breed: "berger belge malinois" },
  ],
  "garde-chat-domicile-house-sitting": [
    { species: "cat", breed: "maine coon" },
    { species: "cat", breed: "bengal" },
    { species: "cat", breed: "persan" },
    { species: "cat", breed: "siamois" },
  ],
  // Lot MAI1 (23/12/2026) : relecture des 101 articles indexables. L'article
  // de la Croix-Rousse parle du jardin des Chartreux, pas du chat : retiré.
  "garde-animaux-domicile-chien-chat": [
    { species: "nac", breed: "lapin" },
    { species: "farm_animal", breed: "poule pondeuse" },
  ],
  "garde-ferme-animaux-monts-du-lyonnais": [{ species: "farm_animal", breed: "poule pondeuse" }],
  "idees-coups-de-main-entraide-pres-de-chez-soi": [
    { species: "nac", breed: "lapin" },
    { species: "farm_animal", breed: "poule pondeuse" },
  ],
  "veterinaire-urgence-grenoble-isere": [{ species: "nac", breed: "lapin" }],
};

/** Articles du journal par espèce, pour le bas d'une fiche. */
export const SPECIES_ARTICLES: Record<string, readonly ArticleRef[]> = {
  dog: [
    { slug: "garde-chien-faire-garder-son-chien", title: "Faire garder son chien : 6 solutions, prix et comment choisir" },
    { slug: "pension-chien-alternatives-guide", title: "Alternative à la pension pour chien : 5 solutions et comment choisir" },
    { slug: "chien-reactif-agressif-garde-solutions", title: "Faire garder un chien réactif ou agressif : préparer une solution adaptée" },
  ],
  cat: [
    { slug: "garde-chat-domicile-house-sitting", title: "Garde de chat à domicile : visites ou gardien sur place ?" },
    { slug: "gerer-animaux-difficiles-garde", title: "Animal anxieux, chat caché ou chien réactif : que faire pendant une garde ?" },
    { slug: "vacances-longues-garde-animal-2-semaines", title: "Faire garder ses animaux pendant les vacances : deux semaines ou plus" },
  ],
  horse: [
    { slug: "s-absenter-avec-animal-guide-solutions-2026", title: "S'absenter quand on a un animal : 8 situations et leurs solutions" },
    { slug: "checklist-partir-vacances-animaux", title: "Checklist avant les vacances : vos animaux sont gardés à domicile" },
  ],
  farm_animal: [
    { slug: "s-absenter-avec-animal-guide-solutions-2026", title: "S'absenter quand on a un animal : 8 situations et leurs solutions" },
    { slug: "checklist-partir-vacances-animaux", title: "Checklist avant les vacances : vos animaux sont gardés à domicile" },
  ],
};

const DEFAULT_SPECIES_ARTICLES: readonly ArticleRef[] = [
  { slug: "bien-etre-animal-pendant-absence", title: "Bien-être animal pendant une absence : préparer une garde adaptée" },
  { slug: "checklist-partir-vacances-animaux", title: "Checklist avant les vacances : vos animaux sont gardés à domicile" },
];

const key = (species: string, breed: string) => `${species}|${breed.trim().toLowerCase()}`;

export const breedFicheHref = (ref: BreedRef): string =>
  buildBreedEditorialHref(ref.species, ref.breed);

/**
 * Lot RACE3 : articles fusionnés dans leur fiche (301 en base, table redirects,
 * cible /races/...). La fiche ne renvoie plus vers eux : le lien ferait une
 * boucle vers elle-même. La paire reste listée pour l'historique.
 */
export const RACE3_MERGED_ARTICLES: ReadonlySet<string> = new Set([
  "berger-allemand-guide-race",
  "berger-australien-guide-race",
  "persan-guide-race",
  // Phase B : fiche réécrite avec le meilleur de l'article, puis 301.
  "bengal-guide-race",
  "golden-retriever-guide-race-complet",
  "cavalier-king-charles-guide-race",
  "maine-coon-guide-race",
  "border-collie-guide-race-complet",
  "malinois-guide-race-complet",
  "labrador-retriever-guide-race",
  "siamois-guide-race",
]);

/** Article du journal sur la même race qu'une fiche, ou null. */
export const articleForBreed = (species: string, breed: string): ArticleRef | null => {
  const article = BREED_ARTICLE_PAIRS.find((p) => key(p.species, p.breed) === key(species, breed))?.article;
  return article && !RACE3_MERGED_ARTICLES.has(article.slug) ? article : null;
};

/** Fiches de race liées à un article du journal, sans doublon, dans l'ordre. */
export const fichesForArticle = (slug: string): BreedRef[] => {
  const out: BreedRef[] = [];
  const seen = new Set<string>();
  const push = (r: BreedRef) => {
    const k = key(r.species, r.breed);
    if (!seen.has(k)) {
      seen.add(k);
      out.push({ species: r.species, breed: r.breed });
    }
  };
  for (const p of BREED_ARTICLE_PAIRS) if (p.article.slug === slug) push(p);
  for (const r of EXTRA_ARTICLE_FICHES[slug] ?? []) push(r);
  return out;
};

/** Articles du journal sur l'espèce d'une fiche, hors article de la race. */
export const speciesArticlesFor = (species: string, excludeSlug?: string | null): ArticleRef[] =>
  (SPECIES_ARTICLES[species] ?? DEFAULT_SPECIES_ARTICLES).filter((a) => a.slug !== excludeSlug);

/**
 * Autres fiches de la même espèce pour le bas d'une fiche : les voisines
 * dans l'ordre alphabétique français, la fiche courante exclue, `max` au plus.
 */
export const siblingBreeds = <T extends { breed: string }>(all: T[], current: string, max = 6): T[] => {
  const sorted = [...all].sort((a, b) => a.breed.localeCompare(b.breed, "fr"));
  const i = sorted.findIndex((b) => b.breed === current);
  const others = sorted.filter((b) => b.breed !== current);
  if (i < 0 || others.length <= max) return others.slice(0, max);
  const start = Math.max(0, Math.min(i - Math.floor(max / 2), others.length - max));
  return others.slice(start, start + max);
};
