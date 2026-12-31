// Lot VOEUX2 (01/01/2027) : les vœux 2027 pour les membres qui ont déjà vécu
// une garde ou un coup de main, avec l'invitation Trustpilot.
// Règles Trustpilot : même texte pour tous, aucune contrepartie, aucune clé ni
// récompense citée, aucun tri par satisfaction, aucune adresse transmise.
import { withName } from './rel4-copy.ts'

export const VOEUX_AVIS_TEMPLATE = 'voeux-2027-avis'
export const VOEUX_AVIS_URL = 'https://fr.trustpilot.com/evaluate/guardiens.fr'
export const VOEUX_AVIS_PREVIEW = 'Vous étiez parmi les premiers. Un film, nos vœux, et une petite demande.'
export const VOEUX_AVIS_TITLE = 'Vous étiez là dès la première année'
export const VOEUX_AVIS_LETTER = [
  'Nous vous souhaitons une très belle année 2027. Du temps pour ce que vous aimez, et du monde avec qui le partager.',
  'Guardiens a ouvert en mai, et vous faites partie des tout premiers membres à avoir vécu une garde ou un coup de main. Merci d’avoir essayé quand tout était encore neuf.',
] as const
export const VOEUX_AVIS_ASK = 'Vous voulez bien raconter comment ça s’est passé ?'
export const VOEUX_AVIS_WHY = 'Nous venons d’ouvrir notre page sur Trustpilot, un site d’avis indépendant. Dites-y ce qui a bien marché, et ce qui pourrait être mieux : deux ou trois phrases suffisent.'
export const VOEUX_AVIS_CTA = 'Raconter mon expérience'
export const VOEUX_AVIS_FREE = 'C’est facultatif, et cela ne change rien à votre compte. Trustpilot vous demandera une adresse email pour publier votre avis.'
export const VOEUX_AVIS_SCENES_TITLE = 'Ce qui vous attend en 2027'

export function voeuxAvisSubject(d: Record<string, any>): string {
  return withName(d?.firstName, 'merci, et un film pour vous souhaiter une belle année')
}
