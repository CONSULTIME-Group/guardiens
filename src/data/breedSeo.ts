/**
 * Lot RACE2 (29/11/2026) : fiches pilotes réécrites sur les requêtes Google.
 *
 * Search Console (relevé du 24/11/2026, 29 jours) : les gens tapent le nom de
 * la race, « caractère », « espérance de vie », « agressif ». Le title
 * générique « Garde de {race} à domicile » ne répondait pas à cette question.
 * Liste fermée : une fiche entre ici quand son texte en base est réécrit
 * (réponse en tête, tableau en bref, FAQ, sources). Mesure à J+28.
 */
export interface BreedSeoOverride {
  /** Title sans le suffixe « | Guardiens », 48 signes au plus. */
  title: string;
  h1: string;
  /** 155 signes au plus. */
  description: string;
}

export const BREED_SEO_OVERRIDES: Record<string, BreedSeoOverride> = {
  "dog|berger créole": {
    title: "Berger créole : caractère et espérance de vie",
    h1: "Berger créole : caractère, espérance de vie et garde",
    description:
      "Le berger créole, chien des Antilles hors LOF : caractère réservé et protecteur, santé, espérance de vie et conseils pour le faire garder chez vous.",
  },
  "dog|whippet": {
    title: "Whippet : caractère, espérance de vie et garde",
    h1: "Whippet : caractère, espérance de vie et garde",
    description:
      "Whippet : lévrier anglais doux et calme à la maison, très rapide dehors. Taille, espérance de vie, sorties et conseils pour le faire garder chez vous.",
  },
  "rodent|rat": {
    title: "Rat domestique : caractère, soins et garde",
    h1: "Rat domestique : caractère, soins et garde",
    description:
      "Rat domestique : animal sociable qui vit en groupe, environ 2 à 3 ans. Caractère, soins quotidiens et conseils pour le faire garder pendant vos absences.",
  },
  "dog|bouvier bernois": {
    title: "Bouvier bernois : caractère, santé et garde",
    h1: "Bouvier bernois : caractère, santé et garde",
    description:
      "Bouvier bernois : chien suisse calme et affectueux, sensible à la chaleur. Caractère, santé, espérance de vie et conseils de garde à domicile.",
  },
  // Lot RACE5 (29/11/2026) : fiches créées pour des animaux déclarés par
  // des membres sans fiche (lapin : 3 en nac et 1 en rongeur ; spitz
  // japonais : 3), écrites directement au gabarit RACE2.
  "nac|lapin": {
    title: "Lapin de compagnie : caractère, soins et garde",
    h1: "Lapin de compagnie : caractère, soins et garde",
    description:
      "Lapin de compagnie : herbivore sociable qui vit au moins à deux, de 5 à 12 ans. Caractère, alimentation, soins et conseils pour le faire garder.",
  },
  "dog|spitz japonais": {
    title: "Spitz japonais : caractère, taille et garde",
    h1: "Spitz japonais : caractère, taille et garde",
    description:
      "Spitz japonais : petit chien blanc du Japon, 30 à 38 cm, intelligent et joyeux. Caractère, entretien, espérance de vie et conseils de garde.",
  },
  "dog|chihuahua": {
    title: "Chihuahua : caractère, santé et garde",
    h1: "Chihuahua : caractère, santé et garde",
    description:
      "Chihuahua : le plus petit chien du standard FCI, de 1 à 3 kg. Caractère vif, santé, espérance de vie et conseils pour le faire garder chez vous.",
  },
};

export const breedSeoOverride = (species: string, breed: string): BreedSeoOverride | null =>
  BREED_SEO_OVERRIDES[`${species}|${breed.trim().toLowerCase()}`] ?? null;
