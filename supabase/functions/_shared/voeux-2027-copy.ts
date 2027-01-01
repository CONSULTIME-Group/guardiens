// Lot VOEUX1 (31/12/2026) : vœux 2027 d'Elisa et Jérémie, avec le film.
// Envoi unique par l'outil d'emails en masse, sur accord de Jérémie.
import { cleanName, withName } from './rel4-copy.ts'

export const VOEUX_TEMPLATE = 'voeux-2027'
const UTM = 'utm_source=email&utm_medium=email&utm_campaign=voeux_2027'

/** Adresse YouTube du film. Vide tant que le film n'est pas en ligne : le test voeux1 bloque la fusion. */
export const VOEUX_FILM_URL: string = 'https://youtu.be/6Ex7KECCMMA'
/** Lot VOEUX3 : page ouverte sans connexion, qui suit le rôle du membre (gardes ou gardiens près de chez lui). */
export const VOEUX_CTA_URL = `https://guardiens.fr/recherche?${UTM}&utm_content=bouton`
/** Page ouverte sans connexion ; un membre connecté est conduit vers son enquête. */
export const VOEUX_SURVEY_URL = `https://guardiens.fr/enquete?${UTM}&utm_content=enquete`

export const VOEUX_PREVIEW = 'Un dimanche devant un écran, un chien qui attrape le téléphone, et une porte qui s’ouvre.'
export const VOEUX_TITLE = 'Et si 2027 commençait par une porte qui s’ouvre ?'
export const VOEUX_FILM_LINK = 'Regarder le film (moins de 2 minutes)'
export const VOEUX_LETTER = [
  'Nous vous souhaitons une très belle année 2027. Du temps pour ce que vous aimez, et du monde avec qui le partager.',
  'Guardiens a ouvert en mai. Depuis l’été, il couvre toute la France, grâce à ses membres : ils confient leurs clés, veillent sur des animaux, donnent un coup de main.',
  'En 2027, nous voulons donner à chacun la chance de se rassembler, de vivre de nouvelles expériences et de faire ce qu’il aime. La garde de maison et d’animaux reste le cœur de Guardiens. Le reste, c’est vous qui l’inventez.',
] as const
export const VOEUX_SCENES_TITLE = 'Ce que vous pouvez vivre'
export const VOEUX_SCENES = [
  {
    img: 'voeux-2027-garde.jpg', alt: 'Une main tend des clés devant une maison en pierre, les propriétaires partent en voyage',
    title: 'Partir, la maison entre de bonnes mains', line: 'Un gardien veille sur votre maison et vos animaux. Votre annonce s’écrit maintenant une question à la fois.',
    link: 'Préparer une garde', url: `https://guardiens.fr/sits/create?${UTM}&utm_content=garde`,
  },
  {
    img: 'voeux-2027-coup-de-main.jpg', alt: 'Dans un potager, une femme offre un panier de légumes',
    title: 'Donner un coup de main', line: 'Un potager à arroser, des courses, un trajet. On rend service, et on repart parfois avec des tomates.',
    link: 'Voir les coups de main', url: `https://guardiens.fr/petites-missions?${UTM}&utm_content=coup_de_main`,
  },
  {
    img: 'voeux-2027-sortie.jpg', alt: 'En montagne, un petit groupe de marcheurs fait signe d’approcher',
    title: 'Sortir à plusieurs', line: 'C’est tout nouveau : dites ce qui vous fait envie. Dès qu’une deuxième personne près de chez vous a la même envie, le groupe se forme.',
    link: 'Voir les sorties', url: `https://guardiens.fr/sorties?${UTM}&utm_content=sorties`,
  },
] as const
export const VOEUX_ALSO = 'Votre tableau de bord et votre profil ont aussi fait peau neuve. Vous les découvrirez à votre prochaine visite.'
/** Même email avec l'invitation Trustpilot, pour les membres actifs (lot VOEUX3). */
export const VOEUX_ACTIFS_TEMPLATE = 'voeux-2027-actifs'
// Lot VOEUX3 : trois images sans lien, puis un seul lien. Une seule demande par email : l'enquête, ou Trustpilot pour les membres actifs.
export const VOEUX_TRIO = [
  { img: 'voeux-2027-carre-garde.jpg', alt: 'Une main tend des clés devant une maison en pierre', line: 'Partir l’esprit tranquille' },
  { img: 'voeux-2027-carre-coup-de-main.jpg', alt: 'Dans un potager, une femme offre un panier de légumes', line: 'Donner un coup de main' },
  { img: 'voeux-2027-carre-sortie.jpg', alt: 'En montagne, un petit groupe de marcheurs fait signe d’approcher', line: 'Sortir à plusieurs' },
] as const
export const VOEUX_FILM_BUTTON = 'Regarder le film'
export const VOEUX_CTA = 'Voir ce qui se passe près de chez moi'
export const VOEUX_DEMANDE_ENQUETE = {
  title: 'Et si vous choisissiez la suite ?',
  text: 'Sept questions, quelques clics, jusqu’au 10 janvier. L’échange de maisons, par exemple : nous y réfléchissons, et votre avis compte.',
  link: 'Répondre à l’enquête', url: VOEUX_SURVEY_URL,
} as const
/** Même texte pour tous ceux qui le reçoivent, sans contrepartie ni tri par satisfaction. */
export const VOEUX_DEMANDE_TRUSTPILOT = {
  title: 'Une petite demande',
  text: 'Vous faites partie des membres qui font vivre Guardiens. Nous venons d’ouvrir notre page sur Trustpilot, un site d’avis indépendant. Dites-y ce qui vous plaît, et ce qui pourrait être mieux : votre avis aide la communauté à grandir.',
  link: 'Donner mon avis', url: 'https://fr.trustpilot.com/evaluate/guardiens.fr',
} as const
export const VOEUX_THANKS = 'Guardiens est gratuit, et il existe grâce à vous. Merci d’être là.'

export function voeuxSubject(d: Record<string, any>): string {
  return withName(d?.firstName, 'un film pour vous souhaiter une belle année')
}
export function voeuxHello(name: unknown): string {
  const n = cleanName(name)
  return n ? `Bonjour ${n},` : 'Bonjour,'
}
