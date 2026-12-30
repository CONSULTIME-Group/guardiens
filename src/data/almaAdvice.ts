/**
 * Lot CON1 (30/12/2026) : « Les conseils d'Alma ».
 * Un conseil d'Alma vient de ce que Guardiens voit ou sait, arrive au bon moment
 * et mène à un geste ou à un guide. Aucun chiffre interne n'est écrit ici.
 * Maquette : https://claude.ai/artifact/4dK8kc7n6gsoQxbnpxGgT4
 */
import cartes from "@/assets/conseils/partie-de-cartes.webp";
import jardiniere from "@/assets/conseils/jardiniere.webp";
import cles from "@/assets/aquarelles/accueil-rencontre-440.webp";
import sac from "@/assets/aquarelles/es-vide-depart-gardien-640.webp";
import potager from "@/assets/aquarelles/coup-de-main-448.webp";
import promenade from "@/assets/aquarelles/es-vide-promenade-384.webp";

export type Season = "hiver" | "printemps" | "ete" | "automne";
export interface AdviceLink { label: string; to: string }
export interface AdviceArt { src: string; alt: string; width: number; height: number }
export interface Advice {
  title: string;
  text: string;
  /** Geste proposé. `visitorTo` remplace l'adresse pour une personne sans compte. */
  action?: AdviceLink & { visitorTo?: string };
}
export interface AdviceTopic {
  id: string;
  nav: string;
  art: AdviceArt;
  winterArt?: AdviceArt;
  advice: Advice[];
  /** Listes nommées, sous les conseils. */
  lists?: { title: string; links: AdviceLink[] }[];
  read?: AdviceLink[];
}
export interface SeasonAdvice { title: string; text: string; action: AdviceLink; more: AdviceLink; art: AdviceArt }

const post = (slug: string) => `/actualites/${slug}`;
const OWNER_START = "/inscription?role=owner&redirect=%2Fsits%2Fcreate";

const ART = {
  cartes: { src: cartes, alt: "Deux personnes jouent aux cartes autour d'une petite table", width: 760, height: 601 },
  jardiniere: { src: jardiniere, alt: "Une jardinière arrose de jeunes plants", width: 380, height: 407 },
  cles: { src: cles, alt: "Des clés passent d'une main à l'autre devant une porte, un chien entre les deux personnes", width: 440, height: 583 },
  sac: { src: sac, alt: "Un sac de voyage, une laisse et une gamelle", width: 640, height: 482 },
  potager: { src: potager, alt: "Un panier de légumes passe d'une personne à l'autre dans un potager", width: 448, height: 379 },
  promenade: { src: promenade, alt: "Une personne promène un chien", width: 384, height: 570 },
  neige: { src: "/saison/hiver-balade.webp", alt: "Une promeneuse et son chien dans la neige", width: 251, height: 400 },
  cartesHiver: { src: "/saison/hiver-sortie.webp", alt: "Deux joueurs en pull d'hiver, des cartes en main", width: 240, height: 195 },
} satisfies Record<string, AdviceArt>;

export function seasonOf(month: number): Season {
  if (month === 12 || month <= 2) return "hiver";
  if (month <= 5) return "printemps";
  return month <= 8 ? "ete" : "automne";
}

export const SEASON_ADVICE: Record<Season, SeasonAdvice> = {
  hiver: {
    title: "La nuit tombe tôt, c'est le moment d'une belote.",
    text: "Quatre personnes, un jeu de 32 cartes, environ une heure. Proposez un jour et un lieu, les gens autour de vous s'inscrivent.",
    action: { label: "Proposer une partie", to: "/sorties/proposer?categorie=jeux" },
    more: { label: "Les règles et la feuille de marque", to: post("regles-belote-feuille-de-score") },
    art: ART.cartes,
  },
  printemps: {
    title: "Le jardin repart, une heure à deux change tout.",
    text: "Tailler, semer, désherber : demandez une seule chose, un samedi matin, et offrez le café.",
    action: { label: "Demander un coup de main", to: "/petites-missions/creer" },
    more: { label: "30 idées de coups de main", to: post("idees-coups-de-main-entraide-pres-de-chez-soi") },
    art: ART.jardiniere,
  },
  ete: {
    title: "Vous partez cet été ? Votre maison peut rester habitée.",
    text: "Un gardien s'installe chez vous, arrose le jardin et prend soin des animaux. Publiez dès que vos dates sont fixées.",
    action: { label: "Publier mon annonce", to: OWNER_START },
    more: { label: "Préparer sa maison", to: post("preparer-maison-avant-garde") },
    art: ART.cles,
  },
  automne: {
    title: "Les chemins changent de couleur, proposez votre balade.",
    text: "Celle que vous faites le dimanche suffit. Fixez l'heure, l'allure et le point de départ.",
    action: { label: "Proposer une balade", to: "/sorties/proposer?categorie=balades" },
    more: { label: "Organiser une sortie à plusieurs", to: post("organiser-une-sortie-a-plusieurs") },
    art: ART.promenade,
  },
};

export const ADVICE_TOPICS: AdviceTopic[] = [
  {
    id: "confier", nav: "Confier sa maison", art: ART.cles,
    advice: [
      { title: "Publiez un à deux mois avant de partir.", text: "Les gardiens ont encore leurs dates libres, et vous avez le temps d'échanger avec plusieurs d'entre eux. Vous partez bientôt ? Publiez quand même, et invitez vous-même des gardiens à proximité.", action: { label: "Commencer mon annonce", to: "/sits/create", visitorTo: OWNER_START } },
      { title: "Répondez à chaque gardien, même d'un mot.", text: "Il garde ses dates libres en vous attendant. Un non rapide lui permet de se proposer ailleurs.", action: { label: "Voir mes annonces", to: "/sits" } },
      { title: "Notez deux numéros dans le guide de la maison.", text: "Le vétérinaire, et un proche à appeler en cas d'urgence. Ce sont deux numéros que les propriétaires oublient souvent.", action: { label: "Ouvrir mon guide de la maison", to: "/owner-profile?section=communication", visitorTo: "/ressources" } },
    ],
    read: [
      { label: "Rédiger une annonce", to: post("rediger-bonne-annonce-house-sitting") },
      { label: "Préparer sa maison", to: post("preparer-maison-avant-garde") },
      { label: "Accueillir son gardien", to: post("accueillir-gardien-bonnes-pratiques") },
    ],
  },
  {
    id: "garder", nav: "Garder", art: ART.sac,
    advice: [
      { title: "Aucun avis ? Lancez-vous.", text: "Des propriétaires choisissent des gardiens qui n'ont encore aucun avis. Racontez une vraie expérience avec un animal, et ce qui vous plaît dans cette maison.", action: { label: "Voir les gardes en ce moment", to: "/annonces" } },
      { title: "Demandez à quoi ressemble une journée normale.", text: "L'heure du premier repas, la promenade préférée, l'endroit où il dort. Vous saurez vite si quelque chose change." },
      { title: "Envoyez une photo le premier soir.", text: "Dans leurs avis, plusieurs propriétaires remercient pour les nouvelles reçues. Convenez du rythme ensemble avant le départ." },
    ],
    read: [
      { label: "Réussir sa première garde", to: post("reussir-premiere-garde-house-sitting") },
      { label: "Un profil qui donne confiance", to: post("creer-profil-gardien-attractif") },
      { label: "Les fiches de race", to: "/races" },
    ],
  },
  {
    id: "marcher", nav: "Marcher", art: ART.promenade, winterArt: ART.neige,
    advice: [
      { title: "Proposez votre balade habituelle.", text: "La randonnée est la passion que nos gardiens citent le plus. Celle que vous faites le dimanche suffit.", action: { label: "Proposer une balade", to: "/sorties/proposer?categorie=balades" } },
      { title: "Annoncez l'allure avant la distance.", text: "«\u00a0Deux heures, tranquille, avec une pause café\u00a0» parle à tout le monde. Ajoutez le dénivelé et l'heure de retour." },
      { title: "Avec un chien, vérifiez le lieu avant de partir.", text: "Les chiens sont en règle générale interdits dans les parcs nationaux et certaines réserves, même en laisse. En alpage, passez au large des troupeaux." },
      { title: "Après une garde, laissez votre balade préférée.", text: "Le prochain gardien la trouvera, et les gens du village aussi.", action: { label: "Partager une balade", to: "/balades/partager" } },
    ],
    read: [
      { label: "Nos guides de ville et leurs balades", to: "/guides" },
      { label: "Organiser une sortie à plusieurs", to: post("organiser-une-sortie-a-plusieurs") },
      { label: "Randonner avec son chien (FFRandonnée)", to: "https://www.ffrandonnee.fr/randonner/la-charte-du-randonneur/randonner-avec-des-animaux" },
    ],
  },
  {
    id: "jouer", nav: "Jouer", art: ART.cartes, winterArt: ART.cartesHiver,
    advice: [
      { title: "Ouvrez une place de plus.", text: "Cinq inscrits pour une belote à quatre : la partie a lieu même si quelqu'un se décommande, et on tourne." },
      { title: "Choisissez la règle avant de distribuer.", text: "Chaque famille a la sienne. Imprimez une feuille, posez-la au milieu de la table, et tout le monde joue au même jeu." },
      { title: "Dites si les débutants sont bienvenus.", text: "Une ligne suffit : «\u00a0on explique les règles en jouant\u00a0».", action: { label: "Proposer une partie", to: "/sorties/proposer?categorie=jeux" } },
    ],
    lists: [
      { title: "Les règles, avec leur feuille à imprimer", links: [
        { label: "Belote", to: post("regles-belote-feuille-de-score") },
        { label: "Rami", to: post("regles-rami-feuille-de-score") },
        { label: "Poker", to: post("regles-poker-feuille-de-score") },
        { label: "Yams", to: post("grille-yams-a-imprimer-regles") },
        { label: "Uno", to: post("regles-uno-feuille-de-score") },
        { label: "Skyjo", to: post("regles-skyjo-feuille-de-score") },
      ] },
      { title: "Les règlements officiels, ailleurs", links: [
        { label: "Tarot (Fédération française de tarot)", to: "https://fftarot.fr/assets/documents/ReglementFFT_DonnesLibres.pdf" },
        { label: "Pétanque (fédération internationale)", to: "https://www.fipjp.org/images/pdf/reglementFIPJP.pdf" },
      ] },
    ],
  },
  {
    id: "aider", nav: "S'entraider", art: ART.potager,
    advice: [
      { title: "Demandez une seule chose, à un moment précis.", text: "«\u00a0Samedi matin, une heure, pour tailler la haie\u00a0» : on sait tout de suite si l'on peut.", action: { label: "Demander un coup de main", to: "/petites-missions/creer" } },
      { title: "Dites ce que vous offrez en retour.", text: "Un café, des œufs, un coup de main une autre fois. Cela met tout le monde à l'aise." },
      { title: "Vous cherchez un premier contact ? Commencez par aider.", text: "Une heure ensemble, et l'on se connaît assez pour se confier une clé plus tard.", action: { label: "Voir les coups de main", to: "/petites-missions" } },
    ],
    read: [
      { label: "30 idées de coups de main", to: post("idees-coups-de-main-entraide-pres-de-chez-soi") },
      { label: "Oser demander", to: post("oser-demander-coup-de-main-pres-de-chez-soi") },
      { label: "L'affichette à poser au village (PDF)", to: "/telechargements/affichette-entraide-guardiens.pdf" },
    ],
  },
  {
    id: "maison", nav: "Maison, jardin, piscine", art: ART.jardiniere,
    advice: [
      { title: "Piscine : faites le tour du local ensemble.", text: "Filmez la pompe, le filtre et le skimmer pendant que le propriétaire explique. Le repère courant pour la filtration : la température de l'eau divisée par deux, soit 12 heures à 24 °C. Les produits et les doses, c'est lui qui les fixe." },
      { title: "Plantes : touchez la terre avant d'arroser.", text: "Sèche sur deux centimètres, on arrose. Encore fraîche, on repasse demain." },
      { title: "Chalet : demandez comment on y monte quand il neige.", text: "Les chaînes, la place où se garer, le bois déjà rentré, et le numéro de celui qui déneige." },
    ],
    read: [
      { label: "Le jardin pendant une absence", to: post("entretenir-jardin-pendant-absence") },
      { label: "Arroser les plantes", to: post("arroser-plantes-pendant-vacances-guide") },
      { label: "Un chalet en hiver", to: post("house-sitting-hiver-montagne-savoie") },
      { label: "Une maison vide et le gel", to: post("maison-inoccupee-hiver-temperature-hors-gel") },
    ],
  },
];
