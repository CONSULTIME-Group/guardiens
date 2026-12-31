// Lot VOEUX1 (31/12/2026) : vœux 2027 d'Elisa et Jérémie, avec le film.
// Envoi unique par l'outil d'emails en masse, sur accord de Jérémie.
import { cleanName, withName } from './rel4-copy.ts'

export const VOEUX_TEMPLATE = 'voeux-2027'
const UTM = 'utm_source=email&utm_medium=email&utm_campaign=voeux_2027'

/** Adresse YouTube du film. Vide tant que le film n'est pas en ligne : le test voeux1 bloque la fusion. */
export const VOEUX_FILM_URL: string = 'https://youtu.be/6Ex7KECCMMA'
export const VOEUX_CTA_URL = `https://guardiens.fr/publier?${UTM}&utm_content=proposer`
export const VOEUX_SURVEY_URL = `https://guardiens.fr/dashboard?${UTM}&utm_content=enquete`

export const VOEUX_PREVIEW = 'Moins de deux minutes de film, et ce qui vous attend sur Guardiens cette année.'
export const VOEUX_TITLE = 'Très belle année 2027'
export const VOEUX_WISH = 'Nous vous souhaitons une excellente année 2027, avec du temps pour vous et du monde autour de la table.'
export const VOEUX_FILM_INTRO = 'Pour la commencer, nous avons fait un film. Un dimanche devant un écran, un chien qui attrape le téléphone, et une porte qui s’ouvre.'
export const VOEUX_FILM_LINK = 'Regarder le film (moins de 2 minutes)'
export const VOEUX_WHY = 'Il raconte ce que nous voulons pour Guardiens. La garde de maison et d’animaux en reste le cœur. Autour, nous voulons donner à chacun la chance de se rassembler, de vivre de nouvelles expériences et de faire ce qu’il aime : une partie d’échecs, un potager à arroser, une randonnée à plusieurs.'
export const VOEUX_NEWS_TITLE = 'Nouveau ces derniers jours'
export const VOEUX_NEWS = [
  { title: 'Les groupes de sortie', line: 'Dites ce que vous aimez faire. Quand une autre personne du coin dit oui aussi, le groupe se forme et choisit son jour.' },
  { title: 'Publier, une question à la fois', line: 'Une garde, un coup de main, une sortie, une balade ou un chantier : quelques réponses, et votre annonce est prête à relire.' },
  { title: 'Votre tableau de bord', line: 'Vos prochaines semaines, et les membres qui vivent autour de vous.' },
  { title: 'Votre profil', line: 'Touchez une phrase ou une photo pour la changer.' },
] as const
export const VOEUX_ASK = 'Et vous, de quoi avez-vous envie cette année ?'
export const VOEUX_CTA = 'Proposer ma première idée'
export const VOEUX_EXCHANGE = 'L’échange de maisons vous tente aussi ? Nous y réfléchissons, et votre avis compte :'
export const VOEUX_EXCHANGE_LINK = 'répondez à notre enquête, jusqu’au 10 janvier'
export const VOEUX_THANKS = 'Guardiens est gratuit, et il existe grâce à vous. Merci d’être là.'

export function voeuxSubject(d: Record<string, any>): string {
  return withName(d?.firstName, 'très belle année 2027 (et un film pour vous)')
}
export function voeuxHello(name: unknown): string {
  const n = cleanName(name)
  return n ? `Bonjour ${n},` : 'Bonjour,'
}
