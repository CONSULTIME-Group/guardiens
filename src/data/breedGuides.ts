/**
 * Lot RACE7 (29/11/2026) : guides pratiques par race, en PDF de 4 pages.
 *
 * Pages 1 et 2 : conseils au propriétaire (adopter, éduquer ou vivre avec,
 * sortir, nourrir, soigner, urgences, absences). Page 3 : fiche propriétaire
 * à remplir. Page 4 : fiche gardien avec carnet de bord.
 * Fichiers dans public/guides-races/ (hors du catalogue /ressources, qui
 * liste public/telechargements/). Sources officielles d'abord :
 * Service-public.fr, I-CAD, ministère de l'Agriculture, standards FCI, LOOF.
 * Liste fermée : une race entre ici quand sa fiche est réécrite (RACE2,
 * RACE3, RACE5) et son guide généré.
 */

export interface BreedGuide {
  file: string;
  /** Libellé court pour le bouton (« du golden », « du lapin »). */
  label: string;
}

export const BREED_GUIDES: Record<string, BreedGuide> = {
  "dog|golden retriever": { file: "guide-golden-retriever-guardiens.pdf", label: "du golden retriever" },
  "dog|labrador retriever": { file: "guide-labrador-retriever-guardiens.pdf", label: "du labrador" },
  "dog|cavalier king charles": { file: "guide-cavalier-king-charles-guardiens.pdf", label: "du cavalier king charles" },
  "dog|border collie": { file: "guide-border-collie-guardiens.pdf", label: "du border collie" },
  "dog|berger belge malinois": { file: "guide-berger-belge-malinois-guardiens.pdf", label: "du malinois" },
  "dog|whippet": { file: "guide-whippet-guardiens.pdf", label: "du whippet" },
  "dog|berger créole": { file: "guide-berger-creole-guardiens.pdf", label: "du berger créole" },
  "dog|bouvier bernois": { file: "guide-bouvier-bernois-guardiens.pdf", label: "du bouvier bernois" },
  "dog|chihuahua": { file: "guide-chihuahua-guardiens.pdf", label: "du chihuahua" },
  "dog|spitz japonais": { file: "guide-spitz-japonais-guardiens.pdf", label: "du spitz japonais" },
  "cat|bengal": { file: "guide-bengal-guardiens.pdf", label: "du bengal" },
  "cat|maine coon": { file: "guide-maine-coon-guardiens.pdf", label: "du maine coon" },
  "cat|siamois": { file: "guide-siamois-guardiens.pdf", label: "du siamois" },
  "rodent|rat": { file: "guide-rat-guardiens.pdf", label: "du rat domestique" },
  "nac|lapin": { file: "guide-lapin-guardiens.pdf", label: "du lapin" },  // Lot RACE9 (30/11/2026) : lot A.
  "dog|berger allemand": { file: "guide-berger-allemand-guardiens.pdf", label: "du berger allemand" },
  "dog|berger australien": { file: "guide-berger-australien-guardiens.pdf", label: "du berger australien" },
  "dog|beagle": { file: "guide-beagle-guardiens.pdf", label: "du beagle" },
  "dog|bouledogue français": { file: "guide-bouledogue-francais-guardiens.pdf", label: "du bouledogue français" },
  "dog|bouledogue anglais": { file: "guide-bouledogue-anglais-guardiens.pdf", label: "du bouledogue anglais" },
  "dog|boxer": { file: "guide-boxer-guardiens.pdf", label: "du boxer" },
  "dog|caniche": { file: "guide-caniche-guardiens.pdf", label: "du caniche" },
  "dog|carlin": { file: "guide-carlin-guardiens.pdf", label: "du carlin" },
  "dog|husky sibérien": { file: "guide-husky-siberien-guardiens.pdf", label: "du husky" },
  "dog|rottweiler": { file: "guide-rottweiler-guardiens.pdf", label: "du rottweiler" },
  "dog|akita inu": { file: "guide-akita-inu-guardiens.pdf", label: "de l'akita inu" },
  "dog|american staffordshire terrier": { file: "guide-american-staffordshire-terrier-guardiens.pdf", label: "de l'American Staffordshire terrier" },
  "dog|basset hound": { file: "guide-basset-hound-guardiens.pdf", label: "du basset hound" },
  "dog|beauceron": { file: "guide-beauceron-guardiens.pdf", label: "du beauceron" },
  "dog|berger belge tervueren": { file: "guide-berger-belge-tervueren-guardiens.pdf", label: "du berger belge tervueren" },
  "dog|berger de l'atlas": { file: "guide-berger-de-l-atlas-guardiens.pdf", label: "du berger de l'Atlas" },
  "dog|berger hollandais": { file: "guide-berger-hollandais-guardiens.pdf", label: "du berger hollandais" },
  "dog|berger roumain": { file: "guide-berger-roumain-guardiens.pdf", label: "du berger roumain" },
  "dog|bichon frisé": { file: "guide-bichon-frise-guardiens.pdf", label: "du bichon frisé" },
  "dog|bichon maltais": { file: "guide-bichon-maltais-guardiens.pdf", label: "du bichon maltais" },
  "dog|cane corso": { file: "guide-cane-corso-guardiens.pdf", label: "du cane corso" },
  "dog|cocker américain": { file: "guide-cocker-americain-guardiens.pdf", label: "du cocker américain" },
  "dog|cocker anglais": { file: "guide-cocker-anglais-guardiens.pdf", label: "du cocker anglais" },
  "dog|dalmatien": { file: "guide-dalmatien-guardiens.pdf", label: "du dalmatien" },
  "dog|dogue allemand": { file: "guide-dogue-allemand-guardiens.pdf", label: "du dogue allemand" },
  "dog|épagneul breton": { file: "guide-epagneul-breton-guardiens.pdf", label: "de l'épagneul breton" },
  "dog|jack russell": { file: "guide-jack-russell-guardiens.pdf", label: "du Jack Russell terrier" },
  "dog|malamute d'alaska": { file: "guide-malamute-d-alaska-guardiens.pdf", label: "du malamute d'Alaska" },
  "dog|saint-bernard": { file: "guide-saint-bernard-guardiens.pdf", label: "du saint-bernard" },
  "dog|setter anglais": { file: "guide-setter-anglais-guardiens.pdf", label: "du setter anglais" },
  "dog|setter irlandais": { file: "guide-setter-irlandais-guardiens.pdf", label: "du setter irlandais" },
  "dog|shiba inu": { file: "guide-shiba-inu-guardiens.pdf", label: "du shiba inu" },
  "dog|shih tzu": { file: "guide-shih-tzu-guardiens.pdf", label: "du shih tzu" },
  "dog|springer anglais": { file: "guide-springer-anglais-guardiens.pdf", label: "du springer anglais" },
  "dog|staffordshire bull terrier": { file: "guide-staffordshire-bull-terrier-guardiens.pdf", label: "du staffordshire bull terrier" },
  "dog|teckel": { file: "guide-teckel-guardiens.pdf", label: "du teckel" },
  "dog|teckel nain": { file: "guide-teckel-nain-guardiens.pdf", label: "du teckel nain" },
  "dog|terre-neuve": { file: "guide-terre-neuve-guardiens.pdf", label: "du terre-neuve" },
  "dog|yorkshire terrier": { file: "guide-yorkshire-terrier-guardiens.pdf", label: "du yorkshire terrier" },
  "cat|abyssin": { file: "guide-abyssin-guardiens.pdf", label: "de l'abyssin" },
  "cat|bleu de russe": { file: "guide-bleu-de-russe-guardiens.pdf", label: "du bleu russe" },
  "cat|bombay": { file: "guide-bombay-guardiens.pdf", label: "du bombay" },
  "cat|british shorthair": { file: "guide-british-shorthair-guardiens.pdf", label: "du british shorthair" },
  "cat|burmese": { file: "guide-burmese-guardiens.pdf", label: "du burmese" },
  "cat|chartreux": { file: "guide-chartreux-guardiens.pdf", label: "du chartreux" },
  "cat|chat des forêts norvégiennes": { file: "guide-chat-des-forets-norvegiennes-guardiens.pdf", label: "du chat des forêts norvégiennes" },
  "cat|cornish rex": { file: "guide-cornish-rex-guardiens.pdf", label: "du cornish rex" },
  "cat|devon rex": { file: "guide-devon-rex-guardiens.pdf", label: "du devon rex" },
  "cat|écaille de tortue": { file: "guide-ecaille-de-tortue-guardiens.pdf", label: "du chat écaille de tortue" },
  "cat|européen": { file: "guide-europeen-guardiens.pdf", label: "du chat européen" },
  "cat|oriental": { file: "guide-oriental-guardiens.pdf", label: "de l'oriental" },
  "cat|persan": { file: "guide-persan-guardiens.pdf", label: "du persan" },
  "cat|ragdoll": { file: "guide-ragdoll-guardiens.pdf", label: "du ragdoll" },
  "cat|sacré de birmanie": { file: "guide-sacre-de-birmanie-guardiens.pdf", label: "du sacré de Birmanie" },
  "cat|savannah": { file: "guide-savannah-guardiens.pdf", label: "du savannah" },
  "cat|scottish fold": { file: "guide-scottish-fold-guardiens.pdf", label: "du scottish fold" },
  "cat|sphynx": { file: "guide-sphynx-guardiens.pdf", label: "du sphynx" },
  "cat|turc de van": { file: "guide-turc-de-van-guardiens.pdf", label: "du turc de Van" },
  "horse|mérens": { file: "guide-merens-guardiens.pdf", label: "du Mérens" },
  "horse|âne du cotentin": { file: "guide-ane-du-cotentin-guardiens.pdf", label: "de l'âne du Cotentin" },
  "horse|appaloosa": { file: "guide-appaloosa-guardiens.pdf", label: "de l'appaloosa" },
  "farm_animal|poules marans": { file: "guide-poules-marans-guardiens.pdf", label: "de la marans" },
  "farm_animal|poule pondeuse": { file: "guide-poule-pondeuse-guardiens.pdf", label: "de la poule pondeuse" },
  "bird|gris du gabon": { file: "guide-gris-du-gabon-guardiens.pdf", label: "du gris du Gabon" },
};

export const BREED_GUIDES_DIR = "/guides-races";

export const breedGuideFor = (species: string, breed: string): BreedGuide | null =>
  BREED_GUIDES[`${species}|${breed.trim().toLowerCase()}`] ?? null;

export const breedGuideHref = (g: BreedGuide): string => `${BREED_GUIDES_DIR}/${g.file}`;

/** Lot RACE8 : liste pour la page /ressources (nom affiché, espèce, race). */
export const breedGuideList = (): { key: string; species: string; breed: string; name: string; guide: BreedGuide }[] =>
  Object.entries(BREED_GUIDES).map(([key, guide]) => {
    const [species, breed] = key.split("|");
    const bare = guide.label.replace(/^du /, "");
    return { key, species, breed, name: bare.charAt(0).toUpperCase() + bare.slice(1), guide };
  });
