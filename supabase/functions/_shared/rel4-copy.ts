// Lot REL4 (22/12/2026) : textes des emails gardien refondus (J+1, J+7,
// J+14, relance du lundi, J+30, J+60). Décisions de Jérémie du 22/12 : on
// parle d'annonces plutôt que de gardes, la liste mélange gardes, coups de
// main, sorties et balades, et les photos des annonces remplacent l'aquarelle
// de tête. Aucun chiffre inventé : un compte absent retire la phrase.
import { annoncesAreNear, annoncesKindsLine, type AnnonceCard } from './nearby-annonces.ts'

export const REL4_FREE = 'Guardiens est gratuit.'

export function cleanName(v: unknown): string {
  return typeof v === 'string' ? v.trim() : ''
}

/** « Camille, trois annonces… » ou la phrase seule, majuscule en tête. */
export function withName(name: unknown, body: string): string {
  const n = cleanName(name)
  return n ? `${n}, ${body}` : body.charAt(0).toLocaleUpperCase('fr-FR') + body.slice(1)
}

export function helloLine(name: unknown): string {
  const n = cleanName(name)
  return n ? `Bonjour ${n},` : 'Bonjour,'
}

/** Annonces réelles de la liste : gardes, coups de main, sorties. */
export function realCount(cards: AnnonceCard[] | null | undefined): number {
  return (Array.isArray(cards) ? cards : []).filter((c) => c.kind === 'garde' || c.kind === 'coup-de-main' || c.kind === 'sortie').length
}

function annoncesWord(n: number, adj = ''): string {
  return n === 1 ? `une ${adj ? `${adj} ` : ''}annonce` : `${n} ${adj ? `${adj}s ` : ''}annonces`
}

function firstKm(cards: AnnonceCard[] | null | undefined): number | null {
  const first = Array.isArray(cards) ? cards[0] : null
  return first && typeof first.distanceKm === 'number' ? first.distanceKm : null
}

/* J+1 gardien */
export const J1_SITTER_STEPS = [
  { title: 'Une photo de vous', line: 'Un visage, et la confiance s’installe.' },
  { title: 'Quelques lignes sur vous', line: 'Qui vous êtes, les animaux que vous connaissez.' },
  { title: 'Votre ville', line: 'Pour voir les annonces à proximité.' },
] as const
export const J1_SITTER_H1 = 'Votre profil, et les annonces s’ouvrent'
export const J1_SITTER_INTRO = 'Sur Guardiens, une annonce peut être une garde de maison, un coup de main ou une sortie. Pour y répondre, votre profil tient en trois étapes.'
export const J1_SITTER_PREVIEW = 'Gardes, coups de main, sorties : les annonces près de chez vous.'

/* J+7 */
export function j7Subject(d: Record<string, any>): string {
  const n = realCount(d?.annonces)
  if (n === 0) return withName(d?.firstName, 'les annonces du moment sur Guardiens')
  return withName(d?.firstName, `${annoncesWord(n)} ${annoncesAreNear(d?.annonces) ? 'près de chez vous' : 'du moment sur Guardiens'}`)
}
export function j7Preview(cards: AnnonceCard[] | null | undefined): string {
  const kinds = annoncesKindsLine(cards)
  return kinds ? `${kinds.charAt(0).toLocaleUpperCase('fr-FR')}${kinds.slice(1)}.` : 'Les annonces ouvertes sur Guardiens.'
}
export function j7Copy(cards: AnnonceCard[] | null | undefined): { eyebrow: string; h1: string; intro: string } {
  const near = annoncesAreNear(cards)
  const kinds = annoncesKindsLine(cards)
  return {
    eyebrow: near ? 'Autour de chez vous' : 'Sur Guardiens',
    h1: 'Les annonces du moment',
    intro: kinds
      ? `${near ? 'voici ce qui se passe près de chez vous' : 'voici les annonces ouvertes les plus proches de chez vous'} : ${kinds}.`
      : 'voici les annonces ouvertes en ce moment.',
  }
}

/* J+14, première réponse */
export const J14_STEPS = [
  { title: 'Un détail de l’annonce', line: 'Le nom des animaux, le jardin, le lieu.' },
  { title: 'Vos dates', line: 'Dites précisément quand vous êtes disponible.' },
  { title: 'Ce qui vous plaît', line: 'Une phrase sur ce qui vous donne envie.' },
] as const
export const J14_H1 = 'Votre premier message, en trois phrases'
export const J14_INTRO = 'votre profil est prêt. Garde ou coup de main, la personne qui a publié l’annonce lit d’abord votre message : voici ce qui le rend personnel.'
export function j14Subject(d: Record<string, any>): string {
  return withName(d?.firstName, 'votre premier message en trois phrases')
}
export function j14Preview(cards: AnnonceCard[] | null | undefined): string {
  const km = firstKm(cards)
  return km === null ? 'Et une annonce pour commencer.' : `Et une annonce pour commencer, à ${km} km de chez vous.`
}

/* Relance du lundi (jusqu'à trois envois, un texte par envoi) */
export function dormantCopy(d: Record<string, any>): { eyebrow: string; h1: string; intro: string } {
  const fresh = typeof d?.newCount === 'number' && d.newCount > 0
  const send = typeof d?.sendNumber === 'number' ? d.sendNumber : 1
  const intros = [
    fresh ? 'nous avons pensé à vous en les voyant arriver. Voici les plus proches de chez vous.' : 'nous avons pensé à vous. Voici les annonces ouvertes les plus proches de chez vous.',
    'voici ce qui a bougé sur Guardiens depuis notre dernier message.',
    'un tour des annonces ouvertes en ce moment, les plus proches de chez vous en premier.',
  ]
  return {
    eyebrow: fresh ? 'Nouvelles annonces' : 'Sur Guardiens',
    h1: fresh ? 'De nouvelles annonces viennent d’arriver' : 'Les annonces du moment',
    intro: intros[Math.min(Math.max(send, 1), 3) - 1],
  }
}
export function dormantSubject(d: Record<string, any>): string {
  const km = firstKm(d?.annonces)
  const tail = km === null ? '' : `, la plus proche à ${km} km`
  const n = typeof d?.newCount === 'number' ? d.newCount : 0
  return withName(d?.firstName, n > 0 ? `${annoncesWord(n, 'nouvelle')}${tail}` : `les annonces du moment${tail}`)
}

/* J+30 gardien */
export function d30Copy(d: Record<string, any>): { eyebrow: string; h1: string; intro: string } {
  const n = typeof d?.newCount === 'number' ? d.newCount : 0
  const has = realCount(d?.annonces) > 0
  return {
    eyebrow: n > 0 ? 'Depuis votre dernière visite' : 'Sur Guardiens',
    h1: n > 0
      ? (n === 1 ? 'Une nouvelle annonce depuis votre passage' : `${n} nouvelles annonces depuis votre passage`)
      : 'Les annonces du moment',
    intro: has ? 'voici les plus proches de chez vous.' : 'les annonces ouvertes sont à consulter quand vous le souhaitez.',
  }
}
export function d30Subject(d: Record<string, any>): string {
  if (d?.isOwner) return withName(d?.firstName, 'une absence en vue ?')
  const n = typeof d?.newCount === 'number' ? d.newCount : 0
  return withName(d?.firstName, n > 0 ? `${annoncesWord(n, 'nouvelle')} depuis votre passage` : 'les annonces du moment sur Guardiens')
}
export const D30_OWNER_INTRO = 'vacances, week-end ou déplacement : votre logement et vos animaux sont déjà enregistrés sur votre compte. Il reste à choisir les dates.'
export const PAUSE_LINE = 'Envie de faire une pause ? Votre compte reste ouvert, à retrouver quand vous le souhaitez.'

/* J+60, la lettre */
export function d60Since(days: unknown): string {
  const n = typeof days === 'number' && days > 0 ? Math.round(days / 30) : 0
  return n >= 2 ? `date de ${n === 2 ? 'deux' : n === 3 ? 'trois' : n} mois` : 'date de quelques semaines'
}
export const D60_ASK = 'Répondez simplement à cet email. Nous lisons chaque réponse, et elle nous aide à construire Guardiens.'
