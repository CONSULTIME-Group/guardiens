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
      "Rat domestique : animal sociable qui vit en groupe, deux ans et demi en moyenne. Caractère, soins quotidiens et conseils pour le faire garder.",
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
      "Lapin de compagnie : herbivore sociable qui vit au moins à deux, 8 à 12 ans en moyenne. Caractère, alimentation, soins et conseils pour le faire garder.",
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
  // Lot RACE3 phase B (29/11/2026) : fiches réécrites, article du journal fusionné en 301.
  "dog|golden retriever": {
    title: "Golden retriever : caractère et espérance de vie",
    h1: "Golden retriever : caractère, espérance de vie et garde",
    description:
      "Golden retriever : chien doux et sociable qui vit 13,2 ans en médiane. Taille, caractère, santé, eau et chaleur, conseils pour le faire garder chez vous.",
  },
  "dog|labrador retriever": {
    title: "Labrador : caractère, espérance de vie et garde",
    h1: "Labrador : caractère, espérance de vie et garde",
    description:
      "Labrador retriever : bon caractère, très gourmand, 13,1 ans de vie en médiane. Taille, santé, ration et conseils pour le faire garder chez vous.",
  },
  "dog|cavalier king charles": {
    title: "Cavalier king charles : caractère et santé",
    h1: "Cavalier king charles : caractère, santé et garde",
    description:
      "Cavalier king charles : petit épagneul affectueux, 11,8 ans de vie en médiane. Poids, cœur, syringomyélie et conseils pour le faire garder chez vous.",
  },
  "dog|border collie": {
    title: "Border collie : caractère, taille et garde",
    h1: "Border collie : caractère, espérance de vie et garde",
    description:
      "Border collie : chien de berger vif et attentif, 13,1 ans de vie en médiane. Taille, activité, poursuite et conseils pour le faire garder chez vous.",
  },
  "dog|berger belge malinois": {
    title: "Malinois : caractère, taille et garde",
    h1: "Berger belge malinois : caractère, taille et garde",
    description:
      "Malinois, berger belge à poil court : chien de travail vif, 62 cm pour un mâle, 12 ans de vie en médiane. Caractère et conseils pour le faire garder.",
  },
  "cat|bengal": {
    title: "Chat bengal : caractère, santé et garde",
    h1: "Bengal : caractère, espérance de vie et garde",
    description:
      "Chat bengal : actif, curieux et joueur. Origine, caractère, espérance de vie, jeux et conseils pour le faire garder chez vous pendant vos absences.",
  },
  "cat|maine coon": {
    title: "Maine coon : caractère, santé et garde",
    h1: "Maine coon : caractère, santé et garde",
    description:
      "Maine coon : grand chat calme et sociable à poil mi-long. Caractère, pelage, cœur, espérance de vie et conseils pour le faire garder chez vous.",
  },
  "cat|siamois": {
    title: "Siamois : caractère, miaulements et garde",
    h1: "Siamois : caractère, miaulements et garde",
    description:
      "Chat siamois : bavard, sociable, 11,7 ans d'espérance de vie à la naissance. Caractère, miaulements et conseils pour le faire garder chez vous.",
  },
  // Lot RACE9 (30/11/2026) : lot A, dix chiens, chiffres FCI et Dogs Trust 2024.
  "dog|berger allemand": {
    title: "Berger allemand : caractère et espérance de vie",
    h1: "Berger allemand : caractère, espérance de vie et garde",
    description:
      "Berger allemand : 11,3 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous.",
  },
  "dog|berger australien": {
    title: "Berger australien : caractère et garde",
    h1: "Berger australien : caractère, espérance de vie et garde",
    description:
      "Berger australien : 13,7 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous.",
  },
  "dog|beagle": {
    title: "Beagle : caractère, espérance de vie et garde",
    h1: "Beagle : caractère, espérance de vie et garde",
    description:
      "Beagle : 12,5 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous.",
  },
  "dog|bouledogue français": {
    title: "Bouledogue français : caractère et garde",
    h1: "Bouledogue français : caractère, espérance de vie et garde",
    description:
      "Bouledogue français : 9,8 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous.",
  },
  "dog|bouledogue anglais": {
    title: "Bouledogue anglais : caractère et garde",
    h1: "Bouledogue anglais : caractère, espérance de vie et garde",
    description:
      "Bouledogue anglais : 9,8 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous.",
  },
  "dog|boxer": {
    title: "Boxer : caractère, espérance de vie et garde",
    h1: "Boxer : caractère, espérance de vie et garde",
    description:
      "Boxer : 11,3 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous.",
  },
  "dog|caniche": {
    title: "Caniche : caractère, espérance de vie et garde",
    h1: "Caniche : caractère, espérance de vie et garde",
    description:
      "Caniche : 14,0 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous.",
  },
  "dog|carlin": {
    title: "Carlin : caractère, espérance de vie et garde",
    h1: "Carlin : caractère, espérance de vie et garde",
    description:
      "Carlin : 11,6 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous.",
  },
  "dog|husky sibérien": {
    title: "Husky sibérien : caractère et espérance de vie",
    h1: "Husky sibérien : caractère, espérance de vie et garde",
    description:
      "Husky sibérien : 11,9 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous.",
  },
  "dog|rottweiler": {
    title: "Rottweiler : caractère et espérance de vie",
    h1: "Rottweiler : caractère, espérance de vie et garde",
    description:
      "Rottweiler : 10,6 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous.",
  },
  // Lot RACE9 (30/11/2026) : lot B, dix chiens, chiffres FCI et Dogs Trust 2024.
  "dog|akita inu": {
    title: "Akita inu : caractère, espérance de vie et garde",
    h1: "Akita inu : caractère, espérance de vie et garde",
    description:
      "Akita inu : 11,4 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous.",
  },
  "dog|american staffordshire terrier": {
    title: "American Staffordshire terrier : caractère",
    h1: "American Staffordshire terrier : caractère, espérance de vie et garde",
    description:
      "American Staffordshire terrier : 12,5 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous.",
  },
  "dog|basset hound": {
    title: "Basset hound : caractère et espérance de vie",
    h1: "Basset hound : caractère, espérance de vie et garde",
    description:
      "Basset hound : 12,5 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous.",
  },
  "dog|beauceron": {
    title: "Beauceron : caractère, espérance de vie et garde",
    h1: "Beauceron : caractère, espérance de vie et garde",
    description:
      "Beauceron : caractère, taille selon le standard FCI, santé et conseils pour le faire garder chez vous.",
  },
  "dog|berger belge tervueren": {
    title: "Berger belge tervueren : caractère et garde",
    h1: "Berger belge tervueren : caractère, espérance de vie et garde",
    description:
      "Berger belge tervueren : 13,8 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous.",
  },
  "dog|berger de l'atlas": {
    title: "Berger de l'Atlas (aïdi) : caractère et garde",
    h1: "Berger de l'Atlas (aïdi) : caractère, espérance de vie et garde",
    description:
      "Berger de l'Atlas (aïdi) : caractère, taille selon le standard FCI, santé et conseils pour le faire garder chez vous.",
  },
  "dog|berger hollandais": {
    title: "Berger hollandais : caractère et garde",
    h1: "Berger hollandais : caractère, espérance de vie et garde",
    description:
      "Berger hollandais : caractère, taille selon le standard FCI, santé et conseils pour le faire garder chez vous.",
  },
  "dog|berger roumain": {
    title: "Berger roumain : caractère et espérance de vie",
    h1: "Berger roumain : caractère, espérance de vie et garde",
    description:
      "Berger roumain : caractère, taille selon le standard FCI, santé et conseils pour le faire garder chez vous.",
  },
  "dog|bichon frisé": {
    title: "Bichon frisé : caractère et espérance de vie",
    h1: "Bichon frisé : caractère, espérance de vie et garde",
    description:
      "Bichon frisé : 12,5 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous.",
  },
  // Lot RACE9 (30/11/2026) : lot C, dix chiens, chiffres FCI et Dogs Trust 2024.
  "dog|bichon maltais": {
    title: "Bichon maltais : caractère et espérance de vie",
    h1: "Bichon maltais : caractère, espérance de vie et garde",
    description:
      "Bichon maltais : 13,1 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous.",
  },
  "dog|cane corso": {
    title: "Cane corso : caractère et espérance de vie",
    h1: "Cane corso : caractère, espérance de vie et garde",
    description:
      "Cane corso : 8,1 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous.",
  },
  "dog|cocker américain": {
    title: "Cocker américain : caractère et espérance de vie",
    h1: "Cocker américain : caractère, espérance de vie et garde",
    description:
      "Cocker américain : 13,3 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous.",
  },
  "dog|cocker anglais": {
    title: "Cocker anglais : caractère et espérance de vie",
    h1: "Cocker anglais : caractère, espérance de vie et garde",
    description:
      "Cocker anglais : 13,3 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous.",
  },
  "dog|dalmatien": {
    title: "Dalmatien : caractère, espérance de vie et garde",
    h1: "Dalmatien : caractère, espérance de vie et garde",
    description:
      "Dalmatien : 13,2 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous.",
  },
  "dog|dogue allemand": {
    title: "Dogue allemand : caractère et espérance de vie",
    h1: "Dogue allemand : caractère, espérance de vie et garde",
    description:
      "Dogue allemand : 10,6 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous.",
  },
  "dog|épagneul breton": {
    title: "Épagneul breton : caractère et espérance de vie",
    h1: "Épagneul breton : caractère, espérance de vie et garde",
    description:
      "Épagneul breton : 11,1 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous.",
  },
  "dog|jack russell": {
    title: "Jack Russell terrier : caractère et garde",
    h1: "Jack Russell terrier : caractère, espérance de vie et garde",
    description:
      "Jack Russell terrier : 13,3 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous.",
  },
  "dog|malamute d'alaska": {
    title: "Malamute d'Alaska : caractère et garde",
    h1: "Malamute d'Alaska : caractère, espérance de vie et garde",
    description:
      "Malamute d'Alaska : 11,3 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous.",
  },
  "dog|saint-bernard": {
    title: "Saint-bernard : caractère et espérance de vie",
    h1: "Saint-bernard : caractère, espérance de vie et garde",
    description:
      "Saint-bernard : 9,3 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous.",
  },
  // Lot RACE9 (30/11/2026) : lot D, dix chiens, chiffres FCI et Dogs Trust 2024.
  "dog|setter anglais": {
    title: "Setter anglais : caractère et espérance de vie",
    h1: "Setter anglais : caractère, espérance de vie et garde",
    description:
      "Setter anglais : 13,1 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous.",
  },
  "dog|setter irlandais": {
    title: "Setter irlandais : caractère et espérance de vie",
    h1: "Setter irlandais : caractère, espérance de vie et garde",
    description:
      "Setter irlandais : 12,9 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous.",
  },
  "dog|shiba inu": {
    title: "Shiba inu : caractère, espérance de vie et garde",
    h1: "Shiba inu : caractère, espérance de vie et garde",
    description:
      "Shiba inu : 14,6 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous.",
  },
  "dog|shih tzu": {
    title: "Shih tzu : caractère, espérance de vie et garde",
    h1: "Shih tzu : caractère, espérance de vie et garde",
    description:
      "Shih tzu : 12,8 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous.",
  },
  "dog|springer anglais": {
    title: "Springer anglais : caractère et espérance de vie",
    h1: "Springer anglais : caractère, espérance de vie et garde",
    description:
      "Springer anglais : 13,5 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous.",
  },
  "dog|staffordshire bull terrier": {
    title: "Staffordshire bull terrier : caractère et garde",
    h1: "Staffordshire bull terrier : caractère, espérance de vie et garde",
    description:
      "Staffordshire bull terrier : 12,0 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous.",
  },
  "dog|teckel": {
    title: "Teckel : caractère, espérance de vie et garde",
    h1: "Teckel : caractère, espérance de vie et garde",
    description:
      "Teckel : 13,2 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous.",
  },
  "dog|teckel nain": {
    title: "Teckel nain : caractère et espérance de vie",
    h1: "Teckel nain : caractère, espérance de vie et garde",
    description:
      "Teckel nain : 14,0 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous.",
  },
  "dog|terre-neuve": {
    title: "Terre-neuve : caractère et espérance de vie",
    h1: "Terre-neuve : caractère, espérance de vie et garde",
    description:
      "Terre-neuve : 11,0 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous.",
  },
  "dog|yorkshire terrier": {
    title: "Yorkshire terrier : caractère et garde",
    h1: "Yorkshire terrier : caractère, espérance de vie et garde",
    description:
      "Yorkshire terrier : 13,3 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous.",
  },
  // Lot RACE9 (30/11/2026) : lot E, dix chats, standards LOOF et longévité VetCompass.
  "cat|abyssin": {
    title: "Abyssin : caractère, espérance de vie et garde",
    h1: "Abyssin : caractère, espérance de vie et garde",
    description:
      "Abyssin : gabarit et pelage selon le standard LOOF, caractère, santé et conseils pour le faire garder chez vous. Guardiens est gratuit.",
  },
  "cat|bleu de russe": {
    title: "Bleu russe : caractère et espérance de vie",
    h1: "Bleu russe : caractère, espérance de vie et garde",
    description:
      "Bleu russe : gabarit et pelage selon le standard LOOF, caractère, santé et conseils pour le faire garder chez vous. Guardiens est gratuit.",
  },
  "cat|bombay": {
    title: "Bombay : caractère, espérance de vie et garde",
    h1: "Bombay : caractère, espérance de vie et garde",
    description:
      "Bombay : gabarit et pelage selon le standard LOOF, caractère, santé et conseils pour le faire garder chez vous. Guardiens est gratuit.",
  },
  "cat|british shorthair": {
    title: "British shorthair : caractère et garde",
    h1: "British shorthair : caractère, espérance de vie et garde",
    description:
      "British shorthair : gabarit et pelage selon le standard LOOF, caractère, santé et conseils pour le faire garder chez vous. Guardiens est gratuit.",
  },
  "cat|burmese": {
    title: "Burmese : caractère, espérance de vie et garde",
    h1: "Burmese : caractère, espérance de vie et garde",
    description:
      "Burmese : gabarit et pelage selon le standard LOOF, caractère, santé et conseils pour le faire garder chez vous. Guardiens est gratuit.",
  },
  "cat|chartreux": {
    title: "Chartreux : caractère, espérance de vie et garde",
    h1: "Chartreux : caractère, espérance de vie et garde",
    description:
      "Chartreux : gabarit et pelage selon le standard LOOF, caractère, santé et conseils pour le faire garder chez vous. Guardiens est gratuit.",
  },
  "cat|chat des forêts norvégiennes": {
    title: "Chat des forêts norvégiennes : fiche et garde",
    h1: "Chat des forêts norvégiennes : caractère, espérance de vie et garde",
    description:
      "Chat des forêts norvégiennes : gabarit et pelage selon le standard LOOF, caractère, santé et conseils pour le faire garder chez vous.",
  },
  "cat|cornish rex": {
    title: "Cornish rex : caractère et espérance de vie",
    h1: "Cornish rex : caractère, espérance de vie et garde",
    description:
      "Cornish rex : gabarit et pelage selon le standard LOOF, caractère, santé et conseils pour le faire garder chez vous. Guardiens est gratuit.",
  },
  "cat|devon rex": {
    title: "Devon rex : caractère, espérance de vie et garde",
    h1: "Devon rex : caractère, espérance de vie et garde",
    description:
      "Devon rex : gabarit et pelage selon le standard LOOF, caractère, santé et conseils pour le faire garder chez vous. Guardiens est gratuit.",
  },
  "cat|écaille de tortue": {
    title: "Chat écaille de tortue : caractère et garde",
    h1: "Chat écaille de tortue : caractère, espérance de vie et garde",
    description:
      "Chat écaille de tortue : gabarit et pelage selon le standard LOOF, caractère, santé et conseils pour le faire garder chez vous. Guardiens est gratuit.",
  },
  // Lot RACE9 (30/11/2026) : lot F, neuf chats, standards LOOF et longévité VetCompass.
  "cat|européen": {
    title: "Chat européen : caractère et espérance de vie",
    h1: "Chat européen : caractère, espérance de vie et garde",
    description:
      "Chat européen : gabarit et pelage selon le standard LOOF, caractère, santé et conseils pour le faire garder chez vous. Guardiens est gratuit.",
  },
  "cat|oriental": {
    title: "Oriental : caractère, espérance de vie et garde",
    h1: "Oriental : caractère, espérance de vie et garde",
    description:
      "Oriental : gabarit et pelage selon le standard LOOF, caractère, santé et conseils pour le faire garder chez vous. Guardiens est gratuit.",
  },
  "cat|persan": {
    title: "Persan : caractère, espérance de vie et garde",
    h1: "Persan : caractère, espérance de vie et garde",
    description:
      "Persan : gabarit et pelage selon le standard LOOF, caractère, santé et conseils pour le faire garder chez vous. Guardiens est gratuit.",
  },
  "cat|ragdoll": {
    title: "Ragdoll : caractère, espérance de vie et garde",
    h1: "Ragdoll : caractère, espérance de vie et garde",
    description:
      "Ragdoll : gabarit et pelage selon le standard LOOF, caractère, santé et conseils pour le faire garder chez vous. Guardiens est gratuit.",
  },
  "cat|sacré de birmanie": {
    title: "Sacré de Birmanie : caractère et garde",
    h1: "Sacré de Birmanie : caractère, espérance de vie et garde",
    description:
      "Sacré de Birmanie : gabarit et pelage selon le standard LOOF, caractère, santé et conseils pour le faire garder chez vous. Guardiens est gratuit.",
  },
  "cat|savannah": {
    title: "Savannah : caractère, espérance de vie et garde",
    h1: "Savannah : caractère, espérance de vie et garde",
    description:
      "Savannah : gabarit et pelage selon le standard LOOF, caractère, santé et conseils pour le faire garder chez vous. Guardiens est gratuit.",
  },
  "cat|scottish fold": {
    title: "Scottish Fold : caractère et espérance de vie",
    h1: "Scottish Fold : caractère, espérance de vie et garde",
    description:
      "Scottish Fold : gabarit et pelage selon le standard LOOF, caractère, santé et conseils pour le faire garder chez vous. Guardiens est gratuit.",
  },
  "cat|sphynx": {
    title: "Sphynx : caractère, espérance de vie et garde",
    h1: "Sphynx : caractère, espérance de vie et garde",
    description:
      "Sphynx : gabarit et pelage selon le standard LOOF, caractère, santé et conseils pour le faire garder chez vous. Guardiens est gratuit.",
  },
  "cat|turc de van": {
    title: "Turc de Van : caractère et espérance de vie",
    h1: "Turc de Van : caractère, espérance de vie et garde",
    description:
      "Turc de Van : gabarit et pelage selon le standard LOOF, caractère, santé et conseils pour le faire garder chez vous. Guardiens est gratuit.",
  },
  "horse|mérens": {
    title: "Mérens : caractère et garde",
    h1: "Mérens : caractère, santé et garde",
    description:
      "Mérens : repères, santé, caractère et conseils pour le faire garder chez vous. Guardiens est gratuit.",
  },
  "horse|âne du cotentin": {
    title: "Âne du Cotentin : caractère et garde",
    h1: "Âne du Cotentin : caractère, santé et garde",
    description:
      "Âne du Cotentin : repères, santé, caractère et conseils pour le faire garder chez vous. Guardiens est gratuit.",
  },
  "horse|appaloosa": {
    title: "Appaloosa : caractère et garde",
    h1: "Appaloosa : caractère, santé et garde",
    description:
      "Appaloosa : repères, santé, caractère et conseils pour le faire garder chez vous. Guardiens est gratuit.",
  },
  "farm_animal|poules marans": {
    title: "Poule Marans : caractère et garde",
    h1: "Poule Marans : caractère, santé et garde",
    description:
      "Poule Marans : repères, santé, caractère et conseils pour le faire garder chez vous. Guardiens est gratuit.",
  },
  "farm_animal|poule pondeuse": {
    title: "Poule pondeuse : caractère et garde",
    h1: "Poule pondeuse : caractère, santé et garde",
    description:
      "Poule pondeuse : repères, santé, caractère et conseils pour le faire garder chez vous. Guardiens est gratuit.",
  },
  "bird|gris du gabon": {
    title: "Gris du Gabon : caractère et garde",
    h1: "Gris du Gabon : caractère, santé et garde",
    description:
      "Gris du Gabon : repères, santé, caractère et conseils pour le faire garder chez vous. Guardiens est gratuit.",
  },
};

export const breedSeoOverride = (species: string, breed: string): BreedSeoOverride | null =>
  BREED_SEO_OVERRIDES[`${species}|${breed.trim().toLowerCase()}`] ?? null;
