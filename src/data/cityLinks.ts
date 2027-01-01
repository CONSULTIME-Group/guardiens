/**
 * Lot MAI1 (23/12/2026) : maillage des pages villes vers les fiches de race
 * et les articles du journal.
 *
 * DEPARTMENT_BREEDS : races des animaux des annonces publiées, par code de
 * département, six au plus, la plus fréquente d'abord. Relevé en base du
 * 23/12/2026 (sits publiées et non masquées, pets.breed), chaque saisie
 * passée par resolveBreedFiche : une saisie sans fiche ne donne aucun lien.
 * Un département sans annonce reste absent, la page n'affiche alors rien :
 * une même liste répétée sur toutes les villes n'apporterait rien au lecteur.
 */
import type { BreedRef } from "@/data/breedLinks";

export const DEPARTMENT_BREEDS: Readonly<Record<string, readonly BreedRef[]>> = {
  "01": [{ species: "cat", breed: "européen" }, { species: "dog", breed: "berger allemand" }, { species: "dog", breed: "american staffordshire terrier" }, { species: "dog", breed: "cane corso" }],
  "06": [{ species: "cat", breed: "européen" }, { species: "dog", breed: "chihuahua" }],
  "07": [{ species: "dog", breed: "shih tzu" }],
  "09": [{ species: "dog", breed: "berger australien" }],
  "12": [{ species: "dog", breed: "teckel" }],
  "13": [{ species: "dog", breed: "shih tzu" }],
  "14": [{ species: "dog", breed: "border collie" }, { species: "dog", breed: "cocker anglais" }, { species: "dog", breed: "golden retriever" }],
  "19": [{ species: "dog", breed: "berger belge malinois" }],
  "24": [{ species: "cat", breed: "abyssin" }, { species: "cat", breed: "européen" }, { species: "cat", breed: "norvégien" }],
  "29": [{ species: "cat", breed: "européen" }, { species: "dog", breed: "spitz japonais" }],
  "30": [{ species: "cat", breed: "sphynx" }, { species: "dog", breed: "berger australien" }],
  "33": [{ species: "dog", breed: "setter anglais" }, { species: "cat", breed: "européen" }, { species: "cat", breed: "siamois" }],
  "35": [{ species: "dog", breed: "teckel" }],
  "40": [{ species: "cat", breed: "européen" }],
  "42": [{ species: "dog", breed: "american staffordshire terrier" }, { species: "dog", breed: "husky sibérien" }, { species: "dog", breed: "yorkshire terrier" }],
  "44": [{ species: "cat", breed: "écaille de tortue" }, { species: "dog", breed: "beauceron" }, { species: "dog", breed: "berger australien" }, { species: "dog", breed: "ratier" }],
  "51": [{ species: "cat", breed: "européen" }],
  "56": [{ species: "cat", breed: "européen" }],
  "58": [{ species: "dog", breed: "boxer" }],
  "59": [{ species: "dog", breed: "épagneul breton" }],
  "64": [{ species: "dog", breed: "border collie" }],
  "66": [{ species: "dog", breed: "berger australien" }, { species: "dog", breed: "border collie" }],
  "67": [{ species: "cat", breed: "européen" }, { species: "bird", breed: "gris du gabon" }, { species: "cat", breed: "bleu de russe" }, { species: "cat", breed: "maine coon" }, { species: "dog", breed: "épagneul breton" }, { species: "dog", breed: "labrador retriever" }],
  "69": [{ species: "cat", breed: "européen" }, { species: "dog", breed: "berger australien" }, { species: "dog", breed: "husky sibérien" }, { species: "cat", breed: "maine coon" }, { species: "dog", breed: "labrador retriever" }],
  "71": [{ species: "dog", breed: "teckel nain" }],
  "73": [{ species: "cat", breed: "persan" }],
  "74": [{ species: "dog", breed: "berger de l'atlas" }],
  "78": [{ species: "cat", breed: "européen" }, { species: "dog", breed: "berger roumain" }],
  "82": [{ species: "dog", breed: "pinscher" }, { species: "dog", breed: "chihuahua" }, { species: "dog", breed: "labrador retriever" }, { species: "dog", breed: "ratier" }],
  "83": [{ species: "cat", breed: "européen" }, { species: "cat", breed: "écaille de tortue" }, { species: "dog", breed: "beauceron" }, { species: "dog", breed: "teckel" }, { species: "dog", breed: "yorkshire terrier" }],
  "84": [{ species: "dog", breed: "berger allemand" }],
  "85": [{ species: "dog", breed: "berger allemand" }],
  "88": [{ species: "cat", breed: "écaille de tortue" }, { species: "dog", breed: "berger créole" }],
  "94": [{ species: "cat", breed: "européen" }, { species: "dog", breed: "cane corso" }],
  "987": [{ species: "dog", breed: "shih tzu" }, { species: "cat", breed: "ragdoll" }],
};

/** Fiches de race à relier depuis une ville, liste vide sans relevé. */
export const breedsForDepartment = (code: string | null | undefined): readonly BreedRef[] =>
  (code && DEPARTMENT_BREEDS[code]) || [];

/** « Européen » ou « Écaille de tortue » seuls ne disent pas l'animal. */
const CAT_PREFIXED = new Set(["européen", "écaille de tortue"]);
export const breedChipLabel = ({ species, breed }: BreedRef): string =>
  species === "cat" && CAT_PREFIXED.has(breed) ? `Chat ${breed}` : breed.charAt(0).toUpperCase() + breed.slice(1);

export interface CityArticle {
  slug: string;
  title: string;
  category?: string | null;
  published_at?: string | null;
}

export const CITY_ARTICLES_MAX = 3;

/** Guide de la ville, puis conseils au propriétaire, puis guides locaux. */
const CATEGORY_RANK: Record<string, number> = { guide_ville: 0, conseil_proprio: 1, guide_local: 2 };
const rank = (a: CityArticle) => CATEGORY_RANK[a.category ?? ""] ?? 3;

/** Trois articles au plus, dans un ordre stable d'un rendu à l'autre. */
export const pickCityArticles = <T extends CityArticle>(rows: readonly T[], max = CITY_ARTICLES_MAX): T[] =>
  [...rows]
    .sort(
      (a, b) =>
        rank(a) - rank(b) ||
        (b.published_at ?? "").localeCompare(a.published_at ?? "") ||
        a.slug.localeCompare(b.slug),
    )
    .slice(0, max);
