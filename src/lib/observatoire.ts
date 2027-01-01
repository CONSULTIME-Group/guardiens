/**
 * Lot OBS1 (29/12/2026) : Observatoire de la garde d'animaux et de maison, une édition datée.
 *
 * Tous les chiffres de la page, du tableau CSV et des données structurées viennent d'ici : une
 * phrase citée par un journaliste ou un assistant reste identique partout. Les données Guardiens
 * sont relevées en base à la date de l'édition (requêtes dans docs/decisions/2026-12.md).
 * Chaque mois (lot BARO1) : ajouter le relevé de `scripts/db/releves/observatoire.sql` au bout de
 * `src/data/observatoireReleves.json`, puis `node scripts/observatoire-csv.mjs`. Les anciens relevés
 * restent : ils montrent l'évolution. L'édition annuelle du baromètre (BAROMETER) ne change pas.
 * Règles : une source et une période par chiffre, l'effectif de chaque étude, aucune estimation.
 */
import releves from "../data/observatoireReleves.json";

export type Releve = (typeof releves)[number];
const LATEST: Releve = releves[releves.length - 1];
const MONTH_NAMES = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
export const dayLabel = (iso: string) => {
  const [year, month, day] = iso.split("-").map(Number);
  return `${day === 1 ? "1er" : day} ${MONTH_NAMES[month - 1]} ${year}`;
};

export const EDITION = LATEST.date;
export const EDITION_LABEL = dayLabel(EDITION);
export const OBS_PATH = "/observatoire-garde-animaux";
export const OBS_URL = `https://guardiens.fr${OBS_PATH}`;
export const OBS_CSV = "/donnees/observatoire-garde-animaux-guardiens.csv";
export const OBS_TITLE = "Garde d'animaux en France : chiffres et statistiques 2026";
export const OBS_DESCRIPTION =
  "Qui garde les animaux, combien de temps un chien ou un chat reste seul, combien coûte une garde : chiffres 2025 et 2026, études et données Guardiens.";
export const OBS_H1 = "La garde d'animaux et de maison en France, en chiffres";
/** Baromètre annuel, en tête de l'Observatoire (lot BARO1) : une seule page pour une seule recherche. */
export const BAROMETER_LABEL = "Baromètre 2027";
/** Chiffres arrêtés pour l'année : un article qui les cite doit les retrouver tels quels. */
export const BAROMETER = {
  date: "2027-01-01",
  medianNights: 10,
  distances: { total: 263, sitters: 153, medianKm: 155, under30: 48, to100: 55, to300: 91, over300: 69 },
} as const;
export const BAROMETER_DATE = dayLabel(BAROMETER.date);
export const BAROMETER_TITLE = "Six gardiens sur dix se proposent à plus de 100 km de chez eux";
export const OBS_CITATION = `${BAROMETER_LABEL} de la garde d'animaux, Observatoire Guardiens, guardiens.fr, ${BAROMETER_DATE}.`;

export interface ObsSource {
  label: string;
  /** Absent quand le document d'origine n'est pas en ligne sous une adresse à citer. */
  url?: string;
}

export const SOURCES = {
  opinionway: { label: "OpinionWay pour Purina, 31 juillet au 10 août 2026, 1 006 possesseurs de chiens et de chats" },
  ipsos: {
    label: "Ipsos bva pour Santévet, 17 au 20 février 2026, propriétaires de chiens ou de chats dans un échantillon de 2 000 Français",
    url: "https://savoir-animal.fr/vacances-ete-46-des-proprietaires-ne-confient-leur-animal-qua-leurs-proches/",
  },
  ifop: {
    label: "Ifop pour la Fondation 30 Millions d'Amis, 10 au 12 mars 2026, maîtres qui partent en vacances, sur 1 069 possesseurs d'animaux",
    url: "https://www.ifopgroup.com/article/les-francais-les-vacances-et-leurs-animaux/",
  },
  /** Acteurs de la garde : décrits sans être nommés (Jérémie, 29/12/2026). Références complètes dans le document de cadrage. */
  prix: { label: "annuaire national de pensions, tarifs publics relevés en 2026" },
  rspca: { label: "RSPCA", url: "https://www.rspca.org.uk/adviceandwelfare/pets/dogs/behaviour/separationrelatedbehaviour" },
  catsProtection: { label: "Cats Protection", url: "https://www.cats.org.uk/cats-blog/how-long-can-you-leave-a-cat-alone" },
  facco: { label: "Facco-Odoxa, baromètre 2025-2026", url: "https://www.lepointveterinaire.fr/actualites/actualites-professionnelles/possession-suivi-veterinaire-alimentation-que-dit-le-barometre-facco-odoxa-2026.html" },
  icad: { label: "I-CAD, 2025", url: "https://www.i-cad.fr/articles/vacances-d-ete-les-demarches-a-suivre-pour-prevenir-la-perte-de-votre-animal-de-compagnie" },
  spa: { label: "SPA, juillet et août 2026", url: "https://www.la-spa.fr/la-societe-protectrice-des-animaux/nos-publications/les-actualites-de-la-spa/bilan-ete-2026/" },
  insee: { label: "Insee, 2025", url: "https://www.insee.fr/fr/statistiques/6436858" },
  drees: { label: "Drees, 2024", url: "https://drees.solidarites-sante.gouv.fr/publications-communique-de-presse-documents-de-reference/panoramas-de-la-drees/260520-Etablissements-de-sant%C3%A9-en-2024" },
  ssmsi: { label: "Ministère de l'Intérieur (SSMSI), 2025", url: "https://statistiques.interieur.gouv.fr/ssmsi/publications/insecurite-et-delinquance-en-2025-bilan-statistique-et-atlas-departemental" },
  assureurs: { label: "France Assureurs, 2025", url: "https://www.lelynx.fr/breves/degat-des-eaux-19-secondes-france-2025/" },
  ete: {
    label: "Ipsos bva pour Europ Assistance, 27 février au 7 avril 2026, 1 000 Français",
    url: "https://www.ipsos.com/fr-fr/vacances-dete-2026-les-francais-privilegient-lhexagone-face-aux-crises-mondiales-et-linflation",
  },
  odoxa: {
    label: "Odoxa pour Verisure et Le Figaro, juin 2026",
    url: "https://www.odoxa.fr/sondage/6-francais-sur-10-sont-inquiets-pour-la-securite-de-leur-domicile-pendant-leurs-vacances/",
  },
  ima: { label: "Ipsos bva pour IMA Protect, 3 au 7 avril 2026, 1 000 Français", url: "https://www.imaprotect.com/datasets/" },
  otv: {
    label: "Ministère de l'Intérieur, 2025, cité par ICI Mayenne",
    url: "https://www.ici.fr/emissions/l-info-d-ici-ici-mayenne/pendant-les-fetes-les-gendarmes-de-la-mayenne-surveillent-les-domiciles-inscrits-a-l-operation-tranquillite-vacances-2515335",
  },
  departements: {
    label: "I-CAD, baromètre 2026, animaux identifiés",
    url: "https://www.santevet.com/articles/barometre-2026-de-lidentification-des-chiens-et-des-chats-en-france",
  },
  saison: { label: "Insee, voyages personnels terminés dans le mois, 2025, 15 ans ou plus", url: "https://www.insee.fr/fr/statistiques/6436866" },
  villes: {
    label: "tarifs publiés par une plateforme de garde payante, novembre 2026",
  },
  gardes: { label: "Analyse indépendante des annonces publiques de grandes plateformes de garde, sur un an, octobre 2026" },
  foyers: { label: "Facco-Odoxa, baromètre 2025-2026", url: "https://www.facco.fr/qui-possede-un-chien-ou-un-chat-en-france/" },
  retraites: {
    label: "Facco-Odoxa, mai 2024 à février 2025, retraités sans chien ou sans chat",
    url: "https://www.depecheveterinaire.com/toujours-plus-de-chats-et-moins-de-chiens_679750843B6CA96A.html",
  },
  inoccupation: {
    label: "France Assureurs, fiche du 16 juillet 2025",
    url: "https://www.franceassureurs.fr/lassurance-protege-finance-et-emploie/lassurance-protege/lassurance-en-pratique-pour-les-particuliers/sejour-etranger-assurances-et-assistance/",
  },
} satisfies Record<string, ObsSource>;

/**
 * Données Guardiens du dernier relevé, comptes de l'équipe exclus. Ce que compte chaque champ est
 * écrit dans la requête `scripts/db/releves/observatoire.sql`.
 * `distances` et `sits` : annonces situées en France métropolitaine seulement (lot OBS2).
 */
export const GUARDIENS = LATEST;
const DURATION_LABELS = ["3 nuits ou moins", "4 à 7 nuits", "8 à 14 nuits", "15 à 30 nuits", "Plus de 30 nuits"];

/** Médianes de tarifs publics (SOURCES.prix) : par nuit en pension, par visite à domicile. */
export const PRICES = { dogNight: 22, catNight: 15, visit: 17, visitsPerDay: 2 } as const;

/** Départements qui comptent le plus d'animaux identifiés (SOURCES.departements). */
export const TOP_DEPARTMENTS: { species: "chiens" | "chats"; rows: [string, number][] }[] = [
  { species: "chiens", rows: [["Nord", 373_569], ["Pas-de-Calais", 305_486], ["Gironde", 231_260]] },
  { species: "chats", rows: [["Paris", 348_413], ["Nord", 331_006], ["Bouches-du-Rhône", 274_320]] },
];

/** Garde d'un chien chez son propriétaire, prix d'une nuit (SOURCES.villes). */
export const CITY_PRICES: [string, number][] = [
  ["Paris, Nice", 25],
  ["Strasbourg", 23],
  ["Lyon, Marseille, Toulouse, Bordeaux, Lille, Nantes, Montpellier, Rennes", 20],
];

/** Voyages personnels en 2025 : mois de retour, millions de voyages, millions de nuits (SOURCES.saison). */
export const MONTHS: [string, number, number][] = [
  ["Janvier", 12.7, 57.3], ["Février", 12.8, 52.3], ["Mars", 13.3, 54.4], ["Avril", 18.1, 82.4],
  ["Mai", 18.0, 77.8], ["Juin", 18.2, 78.9], ["Juillet", 20.7, 127.3], ["Août", 27.1, 212.3],
  ["Septembre", 16.1, 92.9], ["Octobre", 15.1, 69.1], ["Novembre", 11.9, 47.0], ["Décembre", 17.3, 68.8],
];

export const WHO_KEEPS: [string, number][] = [
  ["Famille", 74],
  ["Amis", 47],
  ["Gens du quartier", 27],
  ["Pension", 18],
  ["Pet-sitter", 15],
];

export interface Study { finding: string; authors: string; url: string }

export const STUDIES: Record<"hospital" | "dogsAlone" | "catsAlone" | "boarding", Study[]> = {
  hospital: [
    {
      finding: "À l'hôpital, 38 % des patients propriétaires d'un animal disent que sa garde a pesé sur une décision médicale.",
      authors: "Polick et collègues, 2026, États-Unis, 352 patients (prépublication)",
      url: "https://www.medrxiv.org/content/10.64898/2026.01.16.26344223v1.full",
    },
  ],
  dogsAlone: [
    {
      finding: "Environ 9 % des chiens montrent des signes modérés à sérieux liés à la séparation.",
      authors: "Serpell et Powell, 2025, États-Unis, 43 517 chiens",
      url: "https://doi.org/10.1016/j.jveb.2025.11.005",
    },
    {
      finding: "À six mois, 47 % des chiots montrent au moins un signe lié à la séparation. L'étude n'a pas trouvé de lien avec la durée passée seul.",
      authors: "Dale et collègues, 2024, Royaume-Uni et Irlande, 145 chiots",
      url: "https://doi.org/10.1017/awf.2024.56",
    },
  ],
  catsAlone: [
    {
      finding: "15 % des chats restent seuls plus de huit heures par jour. Leurs propriétaires ne signalent pas davantage de troubles du comportement.",
      authors: "Hirsch et collègues, 2022, Suède, 3 253 propriétaires de chats",
      url: "https://doi.org/10.3390/ani12192664",
    },
  ],
  boarding: [
    {
      finding: "Des chiens de refuge accueillis une semaine dans un foyer : l'hormone du stress baisse et ils se reposent davantage.",
      authors: "Gunter et collègues, 2026, États-Unis, 84 chiens de refuge",
      url: "https://doi.org/10.7717/peerj.20608",
    },
    {
      finding: "À l'arrivée dans un refuge, le stress visible des chats diminue au fil des cinq premiers jours.",
      authors: "Yaw et collègues, 2025, États-Unis, 101 chats de refuge",
      url: "https://doi.org/10.1016/j.isci.2025.112709",
    },
  ],
};

export type LandmarkGroup = "Les animaux" | "Les absences" | "La maison vide";
export interface Landmark { group: LandmarkGroup; topic: string; value: string; source: ObsSource }

/**
 * « Partir sans son animal » est le complément des réponses « oui » de l'Ifop
 * (64 % des maîtres de chiens, 28 % des maîtres de chats). « S'inquiéter »
 * additionne les quatre premières durées d'IMA Protect : 10,9 + 9,9 + 22,4 + 21,8.
 */
export const LANDMARKS: Landmark[] = [
  { group: "Les animaux", topic: "Animaux en France", value: "16,6 millions de chats, 9,6 millions de chiens", source: SOURCES.facco },
  { group: "Les animaux", topic: "Avoir un chien", value: "36 % des ruraux, 22 % dans l'agglomération parisienne, 13 % des personnes seules", source: SOURCES.foyers },
  { group: "Les animaux", topic: "Renoncer à un animal à cause des départs", value: "46 % des retraités sans chien, 39 % des retraités sans chat", source: SOURCES.retraites },
  { group: "Les animaux", topic: "Partir en vacances sans son animal, parmi ceux qui partent", value: "72 % des maîtres de chats, 36 % des maîtres de chiens", source: SOURCES.ifop },
  { group: "Les animaux", topic: "Choisir sa destination selon son animal, parmi ceux qui partent", value: "63 % des maîtres de chiens, 34 % des maîtres de chats", source: SOURCES.ifop },
  { group: "Les animaux", topic: "Animaux déclarés perdus", value: "90 081, soit près de 250 par jour", source: SOURCES.icad },
  { group: "Les animaux", topic: "Animaux recueillis l'été", value: "9 508, en hausse de 20,8 %", source: SOURCES.spa },
  { group: "Les absences", topic: "Partir l'été", value: "76 % des Français prévoyaient de partir, 1,9 semaine en moyenne", source: SOURCES.ete },
  { group: "Les absences", topic: "Voyages personnels", value: "201,5 millions, environ 5 nuits chacun", source: SOURCES.insee },
  { group: "Les absences", topic: "Séjours à l'hôpital", value: "10,8 millions d'au moins une nuit", source: SOURCES.drees },
  { group: "Les absences", topic: "Publier son annonce de garde", value: "38 jours avant le départ en France, en médiane", source: SOURCES.gardes },
  { group: "Les absences", topic: "Trouver un gardien", value: "72 % des annonces pourvues en France", source: SOURCES.gardes },
  { group: "La maison vide", topic: "S'inquiéter pour son domicile lors d'un long départ", value: "56 % des Français", source: SOURCES.odoxa },
  { group: "La maison vide", topic: "S'inquiéter dès une semaine d'absence, ou moins", value: "65 % des Français", source: SOURCES.ima },
  { group: "La maison vide", topic: "Risque le plus redouté", value: "Cambriolage 42 %, incendie 12 %, dégât des eaux 8 %", source: SOURCES.ima },
  { group: "La maison vide", topic: "Opération tranquillité vacances", value: "213 789 demandes", source: SOURCES.otv },
  { group: "La maison vide", topic: "Cambriolages de logements", value: "211 600, soit 5,6 pour 1 000 logements", source: SOURCES.ssmsi },
  { group: "La maison vide", topic: "Garantie vol suspendue si la maison reste vide", value: "Après 60 ou 90 jours dans la plupart des contrats", source: SOURCES.inoccupation },
  { group: "La maison vide", topic: "Dégâts des eaux", value: "1 263 € en moyenne par sinistre", source: SOURCES.assureurs },
];

export const LANDMARK_GROUPS: LandmarkGroup[] = ["Les animaux", "Les absences", "La maison vide"];

/** Chiffres officiels du baromètre, relus le 01/01/2027 : à la source, sauf I-CAD et Ipsos, lus dans la presse. */
export const OFFICIAL: { theme: string; figures: { value: string; text: string; source: ObsSource }[] }[] = [
  { theme: "Les animaux", figures: [
    { value: "26,2 millions", text: "de chiens et de chats vivent en France : 16,6 millions de chats et 9,6 millions de chiens.", source: { ...SOURCES.facco, label: "Facco-Odoxa, 2025-2026" } },
    { value: "90 081", text: "animaux ont été déclarés perdus en 2025, en hausse de 10 %. Près de huit sur dix sont des chats.", source: { ...SOURCES.icad, label: "I-CAD, fichier national d'identification, 2025" } },
    { value: "9 508", text: "animaux ont été recueillis par la SPA en juillet et août 2026, un cinquième de plus qu'en 2025.", source: { ...SOURCES.spa, label: "SPA, bilan de l'été 2026" } },
  ] },
  { theme: "Nos absences", figures: [
    { value: "201,5 millions", text: "de voyages personnels en 2025, soit cinq nuits en moyenne.", source: { ...SOURCES.insee, label: "Insee, 2025, 15 ans ou plus" } },
    { value: "212 millions", text: "de nuits pour les voyages terminés en août, plus de quatre fois novembre.", source: { ...SOURCES.saison, label: "Insee, 2025" } },
    { value: "10,8 millions", text: "de séjours à l'hôpital en hospitalisation complète : l'absence que personne ne choisit.", source: { ...SOURCES.drees, label: "Drees, 2024, dernier total publié" } },
  ] },
  { theme: "La maison vide", figures: [
    { value: "211 600", text: "cambriolages de logements en 2025, en baisse de 3 %.", source: { ...SOURCES.ssmsi, label: "Ministère de l'Intérieur (SSMSI), 2025" } },
    { value: "56 %", text: "des Français s'inquiètent pour leur domicile quand ils partent longtemps.", source: { ...SOURCES.odoxa, label: "Odoxa pour Verisure et Le Figaro, juin 2026" } },
    { value: "60 ou 90 jours", text: "de maison vide : au-delà, la plupart des contrats suspendent la garantie vol.", source: { ...SOURCES.inoccupation, label: "France Assureurs, juillet 2025" } },
  ] },
  { theme: "Trouver quelqu'un", figures: [
    { value: "72 %", text: "des maîtres de chats qui partent en vacances comptent partir sans leur animal. Pour les chiens, 36 %.", source: { ...SOURCES.ifop, label: "Ifop pour 30 Millions d'Amis, mars 2026" } },
    { value: "46 %", text: "des propriétaires n'envisagent que la famille ou les amis pour garder leur animal.", source: { ...SOURCES.ipsos, label: "Ipsos bva pour Santévet, février 2026" } },
    { value: "1 sur 4", text: "Près d'un quart des maîtres ont déjà reporté une urgence, ou y ont renoncé, faute de garde.", source: { ...SOURCES.opinionway, label: "OpinionWay pour Purina, août 2026" } },
  ] },
];

/** Départements les mieux pourvus en gardiens à la date de l'édition. */
export const DEPARTMENTS = [
  "Rhône", "Bouches-du-Rhône", "La Réunion", "Paris", "Var", "Loire-Atlantique", "Hérault",
  "Haute-Garonne", "Alpes-Maritimes", "Bas-Rhin", "Nord", "Haute-Savoie", "Isère", "Gironde",
];

export const percent = (part: number, total: number) => Math.round((part / total) * 100);
export const pct = (n: number) => `${n}\u00a0%`;
export const euros = (n: number) => `${n.toLocaleString("fr-FR")}\u00a0€`;

/** Espaces insécables devant « % », « € », « : », « ? » et dans les milliers. */
export const nb = (text: string) =>
  text.replace(/ ([%€?:;])/g, "\u00a0$1").replace(/(\d) (?=\d{3}(?!\d))/g, "$1\u00a0");

const clamp = (n: number, max: number) => Math.min(max, Math.max(0, Math.trunc(n) || 0));

/** Coût d'une absence aux tarifs médians. Une visite sert tous les animaux de la maison. */
export function absenceCost(input: { nights: number; dogs: number; cats: number }) {
  const nights = clamp(input.nights, 365);
  const dogs = clamp(input.dogs, 20);
  const cats = clamp(input.cats, 20);
  const animals = dogs + cats > 0;
  return {
    visits: animals ? nights * PRICES.visitsPerDay * PRICES.visit : 0,
    boarding: nights * (dogs * PRICES.dogNight + cats * PRICES.catNight),
  };
}

const { cats, dogs } = GUARDIENS.alone;
const { dogOwners } = GUARDIENS;

/** Les questions affichées sur la page et, mot pour mot, dans les données structurées. */
export const QUESTIONS = {
  population: {
    q: "Combien de chiens et de chats en France ?",
    a: "La France compte 16,6\u00a0millions de chats et 9,6\u00a0millions de chiens. Un chat vit chez 39 % des Français, un chien chez 28 %.",
  },
  who: {
    q: "Qui peut garder mon animal si je m'absente ou si je suis hospitalisé ?",
    a: "Les propriétaires pensent d'abord à la famille (74 %), puis aux amis (47 %). Pour 46 % d'entre eux, ce sont même les seules solutions envisagées. Un gardien peut aussi venir chez vous : l'animal garde sa maison et ses habitudes.",
  },
  alone: {
    q: "Combien de temps un chat ou un chien peut-il rester seul ?",
    a: `Environ quatre heures pour un chien et douze heures pour un chat adulte, selon les associations britanniques RSPCA et Cats Protection. Sur Guardiens, ${dogOwners.twoHours} propriétaires de chiens sur ${dogOwners.total} ont un chien qui ne reste pas seul plus de deux heures.`,
  },
  home: {
    q: "Vaut-il mieux faire garder son animal chez lui ?",
    a: "Cela dépend de son caractère. À la maison, l'animal garde ses odeurs, ses cachettes et son rythme. Chez des chiens de refuge, une semaine dans un foyer suffit à faire baisser l'hormone du stress.",
  },
  cost: {
    q: "Combien coûte une garde pendant mon absence ?",
    a: `En pension, comptez ${PRICES.dogNight} € la nuit pour un chien et ${PRICES.catNight} € pour un chat. Une visite à domicile coûte ${PRICES.visit} €. En garde de maison, le gardien est hébergé chez vous et Guardiens est gratuit : restent la nourriture et les soins de vos animaux.`,
  },
  season: {
    q: "Quand les Français s'absentent-ils le plus ?",
    a: "En juillet et en août : ces deux mois réunissent un tiers des nuits d'absence de l'année. En août, un voyage dure près de huit nuits, contre quatre en novembre.",
  },
  course: {
    q: "Comment se passe une garde en France ?",
    a: `Les propriétaires publient leur annonce ${GUARDIENS.sits.daysBefore} jours avant le départ, et la moitié des gardes durent ${GUARDIENS.sits.medianNights} nuits ou plus. Une annonce sur quatre paraît plus de deux mois avant.`,
  },
} as const;

export const ALONE_ROWS = ([
  ["Toute la journée", "allDay"],
  ["Six heures", "six"],
  ["Deux heures", "two"],
  ["Jamais seul", "never"],
] as const).map(([label, key]) => ({ label, cats: percent(cats[key], cats.total), dogs: percent(dogs[key], dogs.total) }));

export const DURATION_ROWS = GUARDIENS.sits.durations.map((n, i) => ({ label: DURATION_LABELS[i], value: percent(n, GUARDIENS.sits.total) }));

const { animals } = GUARDIENS.sits;
export const ANIMAL_ROWS = [
  { label: "Chien, sans chat", value: percent(animals.dogs, animals.total) },
  { label: "Chat, sans chien", value: percent(animals.cats, animals.total) },
  { label: "Chien et chat", value: percent(animals.both, animals.total) },
];

const distanceRows = (d: Releve["distances"]) => [
  { label: "Moins de 30 km", value: percent(d.under30, d.total) },
  { label: "30 à 100 km", value: percent(d.to100, d.total) },
  { label: "100 à 300 km", value: percent(d.to300, d.total) },
  { label: "Plus de 300 km", value: percent(d.over300, d.total) },
];
/** Part des candidatures venues de plus de 100 km. */
const farShare = (d: Releve["distances"]) => percent(d.to300 + d.over300, d.total);
/** Les quatre barres et le chiffre de tête du baromètre, arrêtés pour l'année. */
export const DISTANCE_ROWS = distanceRows(BAROMETER.distances);
export const FAR_SHARE = farShare(BAROMETER.distances);

/** L'évolution, un relevé par colonne, le plus récent d'abord (visible au téléphone sans défiler). Ni nombre d'annonces, ni nombre de candidatures (Jérémie, 29/12/2026). */
export const monthlyTable = (oldestFirst: Releve[] = releves) => {
  const list = [...oldestFirst].reverse();
  return {
    dates: list.map((x) => dayLabel(x.date)),
    rows: [
      { label: "Nouveaux inscrits par semaine, depuis l'ouverture", values: list.map((x) => String(x.signups.perWeek)) },
      { label: "Candidatures venues de plus de 100 km", values: list.map((x) => `${farShare(x.distances)} %`) },
      { label: "Distance médiane entre le gardien et la garde", values: list.map((x) => `${x.distances.medianKm} km`) },
      { label: "Durée médiane d'une garde", values: list.map((x) => `${x.sits.medianNights} nuits`) },
      { label: "Publication avant le départ, délai médian", values: list.map((x) => `${x.sits.daysBefore} jours`) },
      { label: "Première candidature, délai médian", values: list.map((x) => `${x.sits.firstApplicationHours} heures`) },
    ],
  };
};
/** Propriétaires qui n'envisagent que la famille ou les amis (SOURCES.ipsos). */
export const ONLY_RELATIVES = 46;

/** Tableau à télécharger : thème, indicateur, valeur, source, adresse. */
export function observatoireRows(): string[][] {
  const g = (n: string) => `Données Guardiens au ${EDITION_LABEL}, ${n}`;
  const { homes, seniors, signups, sits, distances } = GUARDIENS;
  const src = (s: ObsSource) => [s.label, s.url ?? ""];
  return [
    ["Thème", "Indicateur", "Valeur", "Source", "Adresse"],
    ...OFFICIAL.flatMap(({ theme, figures }) => figures.map((f) => [`${BAROMETER_LABEL}, ${theme.toLowerCase()}`, f.text, f.value, ...src(f.source)])),
    [`${BAROMETER_LABEL}, Guardiens`, "Candidatures venues de plus de 100 km", `${FAR_SHARE} %`, `Données Guardiens au ${BAROMETER_DATE}, candidatures de ${BAROMETER.distances.sitters} gardiens en métropole`, OBS_URL],
    ["Population", "Français qui ont un chat", "39 %", ...src(SOURCES.foyers)],
    ["Population", "Français qui ont un chien", "28 %", ...src(SOURCES.foyers)],
    ...TOP_DEPARTMENTS.flatMap(({ species, rows }) => rows.map(([name, n]) => [`Population, ${species} identifiés`, name, n.toLocaleString("fr-FR"), ...src(SOURCES.departements)])),
    ["Besoin de garde", "Ont déjà reporté une urgence ou y ont renoncé, faute de garde", "Près d'un quart", ...src(SOURCES.opinionway)],
    ["Besoin de garde", "Craignent que leur animal se sente abandonné", "68 %", ...src(SOURCES.opinionway)],
    ["Besoin de garde", "Prêts à devenir famille d'accueil", "60 %", ...src(SOURCES.opinionway)],
    ...WHO_KEEPS.map(([who, value]) => ["À qui confier son animal", who, `${value} %`, ...src(SOURCES.ipsos)]),
    ["À qui confier son animal", "Famille ou amis seulement", `${ONLY_RELATIVES} %`, ...src(SOURCES.ipsos)],
    ...ALONE_ROWS.flatMap((r) => [
      ["Temps seul au maximum, chats", r.label, `${r.cats} %`, g(`${cats.total} chats`), OBS_URL],
      ["Temps seul au maximum, chiens", r.label, `${r.dogs} %`, g(`${dogs.total} chiens`), OBS_URL],
    ]),
    ["Foyers", "Au moins deux animaux", `${percent(homes.several, homes.total)} %`, g(`${homes.total} foyers`), OBS_URL],
    ["Foyers", "Chien et chat ensemble", `${percent(homes.dogAndCat, homes.total)} %`, g(`${homes.total} foyers`), OBS_URL],
    ["Prix médian", "Nuit en pension, chien", `${PRICES.dogNight} €`, ...src(SOURCES.prix)],
    ["Prix médian", "Nuit en pension, chat", `${PRICES.catNight} €`, ...src(SOURCES.prix)],
    ["Prix médian", "Visite à domicile", `${PRICES.visit} €`, ...src(SOURCES.prix)],
    ["Gardes", "Publication avant le départ (médiane)", `${sits.daysBefore} jours`, g(`${sits.total} annonces en métropole`), OBS_URL],
    ["Gardes", "Durée médiane", `${sits.medianNights} nuits`, g(`${sits.total} annonces en métropole`), OBS_URL],
    ["Gardes", "Publiées plus de deux mois avant le départ", `${percent(sits.early, sits.total)} %`, g(`${sits.total} annonces en métropole`), OBS_URL],
    ...ANIMAL_ROWS.map((r) => ["Animaux à garder", r.label, `${r.value} %`, g(`${animals.total} annonces avec animaux, en métropole`), OBS_URL]),
    ["Animaux à garder", "Au moins deux animaux", `${percent(animals.several, animals.total)} %`, g(`${animals.total} annonces avec animaux, en métropole`), OBS_URL],
    ["Gardes", "Départ un vendredi, un samedi ou un dimanche", `${percent(sits.weekend, sits.total)} %`, g(`${sits.total} annonces en métropole`), OBS_URL],
    ...distanceRows(distances).map((r) => ["Distance entre le gardien et la garde", r.label, `${r.value} %`, g(`${distances.total} candidatures en métropole`), OBS_URL]),
    ["Distance entre le gardien et la garde", "Plus de 100 km", `${farShare(distances)} %`, g(`${distances.total} candidatures de ${distances.sitters} gardiens, en métropole`), OBS_URL],
    ["Distance entre le gardien et la garde", "Médiane", `${distances.medianKm} km`, g(`${distances.total} candidatures en métropole`), OBS_URL],
    ["Foyers", "Chats de 10 ans ou plus", `${percent(seniors.cats.old, seniors.cats.total)} %`, g(`${seniors.cats.total} chats`), OBS_URL],
    ["Foyers", "Chiens de 10 ans ou plus", `${percent(seniors.dogs.old, seniors.dogs.total)} %`, g(`${seniors.dogs.total} chiens`), OBS_URL],
    ...CITY_PRICES.map(([city, price]) => ["Prix d'une nuit, chien gardé chez son propriétaire", city, `${price} €`, ...src(SOURCES.villes)]),
    ...MONTHS.map(([month, , nights]) => ["Nuits d'absence par mois, 2025", month, `${nights.toLocaleString("fr-FR")} millions`, ...src(SOURCES.saison)]),
    ["Communauté", "Nouveaux inscrits par semaine, en moyenne depuis l'ouverture", String(signups.perWeek), g("site ouvert le 13 mai 2026"), OBS_URL],
    ...DURATION_ROWS.map((r) => ["Durée des gardes", r.label, `${r.value} %`, g(`${sits.total} annonces en métropole`), OBS_URL]),
    ...releves.slice(0, -1).flatMap((old) => monthlyTable([old]).rows.map((r) => ["Relevés précédents", r.label, r.values[0], `Données Guardiens au ${dayLabel(old.date)}`, OBS_URL])),
    ...LANDMARKS.map((l) => [`Repères nationaux, ${l.group.toLowerCase()}`, l.topic, l.value, ...src(l.source)]),
    ...Object.values(STUDIES).flat().map((s) => ["Études scientifiques", s.finding, "", s.authors, s.url]),
  ];
}

const cell = (value: string) => (/[";\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value);

/** Point-virgule et marque UTF-8 : le fichier s'ouvre correctement dans un tableur en français. */
export const observatoireCsv = () => `\ufeff${observatoireRows().map((row) => row.map(cell).join(";")).join("\r\n")}\r\n`;

export function observatoireJsonLd() {
  const publisher = { "@id": "https://guardiens.fr/#organization" };
  return [
    {
      "@context": "https://schema.org",
      "@type": "Dataset",
      name: "Observatoire Guardiens de la garde d'animaux et de maison en France",
      description: `${OBS_DESCRIPTION} Édition du ${EDITION_LABEL}, chaque chiffre avec sa source.`,
      url: OBS_URL,
      inLanguage: "fr",
      isAccessibleForFree: true,
      datePublished: "2026-06-08",
      dateModified: EDITION,
      temporalCoverage: `2026-05-13/${EDITION}`,
      spatialCoverage: "France",
      creator: { "@type": "Organization", name: "Guardiens", url: "https://guardiens.fr" },
      publisher,
      variableMeasured: ["Mode de garde envisagé", "Temps seul au maximum", "Prix d'une garde", "Durée des gardes", "Délai de publication avant le départ", "Distance entre le gardien et la garde", "Nuits d'absence par mois"],
      distribution: [{ "@type": "DataDownload", encodingFormat: "text/csv", contentUrl: `https://guardiens.fr${OBS_CSV}` }],
    },
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: OBS_H1,
      description: OBS_DESCRIPTION,
      mainEntityOfPage: OBS_URL,
      inLanguage: "fr",
      datePublished: "2026-06-08",
      dateModified: EDITION,
      author: [
        { "@type": "Person", name: "Jérémie Martinot", url: "https://guardiens.fr/auteurs/jeremie" },
        { "@type": "Person", name: "Elisa", url: "https://guardiens.fr/auteurs/elisa" },
      ],
      publisher,
      citation: Object.values(STUDIES).flat().map((s) => s.url),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: Object.values(QUESTIONS).map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })),
    },
  ];
}
