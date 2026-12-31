// Lot TRU1 (01/01/2027) : une demande d'avis Trustpilot après une garde, un
// coup de main ou une sortie qui a eu lieu.
// Règles Trustpilot : même demande pour tous, quelle que soit la note laissée
// sur Guardiens, aucune contrepartie citée, aucune adresse transmise.
import { cleanName, withName } from './rel4-copy.ts'

export const TRUSTPILOT_TEMPLATE = 'invitation-trustpilot'
export const TRUSTPILOT_REVIEW_URL = 'https://fr.trustpilot.com/evaluate/guardiens.fr'

export type ActivityKind = 'garde' | 'coup-de-main' | 'sortie'
type KindCopy = { eyebrow: string; subject: string; done: string; art: 'rencontre' | 'envie-coup' | 'chaises' }

const KINDS: Record<ActivityKind, KindCopy> = {
  garde: { eyebrow: 'Après votre garde', subject: 'comment s’est passée votre garde ?', done: 'Votre garde est terminée', art: 'rencontre' },
  'coup-de-main': { eyebrow: 'Après votre coup de main', subject: 'comment s’est passé votre coup de main ?', done: 'Votre coup de main est terminé', art: 'envie-coup' },
  sortie: { eyebrow: 'Après votre sortie', subject: 'comment s’est passée votre sortie ?', done: 'Votre sortie est passée', art: 'chaises' },
}

export function kindCopy(kind: unknown): KindCopy {
  return KINDS[kind as ActivityKind] ?? KINDS.garde
}

export const TRUSTPILOT_TITLE = 'Vous nous racontez ?'
export const TRUSTPILOT_ASK = 'Dites sur Trustpilot ce que vous pensez de Guardiens : ce qui a bien marché, et ce qui pourrait être mieux. Deux ou trois phrases suffisent.'
export const TRUSTPILOT_WHY = 'Trustpilot est un site d’avis indépendant. Votre récit aidera les personnes qui découvrent Guardiens à se faire leur idée.'
export const TRUSTPILOT_CTA = 'Donner mon avis'
export const TRUSTPILOT_FREE = 'C’est facultatif, et cela ne change rien à votre compte. Trustpilot vous demandera une adresse email pour publier votre avis.'

export function trustpilotIntro(d: Record<string, any>): string {
  const name = cleanName(d?.firstName)
  return `Bonjour${name ? ` ${name}` : ''}. ${kindCopy(d?.kind).done}. Merci de faire vivre Guardiens.`
}
export function trustpilotSubject(d: Record<string, any>): string {
  return withName(d?.firstName, kindCopy(d?.kind).subject)
}
