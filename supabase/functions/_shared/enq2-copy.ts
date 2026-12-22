// Lot ENQ2 (22/12/2026) : email d'annonce de la grande enquête des premiers
// membres (ouverte jusqu'au 10 janvier 2027). Le nombre de membres est lu à
// l'envoi ; absent, la phrase s'écrit sans chiffre.
import { cleanName, withName } from './rel4-copy.ts'

export const ENQ2_TEMPLATE = 'enquete-premiers-membres'
export const ENQ2_URL = 'https://guardiens.fr/dashboard?utm_source=email&utm_medium=email&utm_campaign=enquete_premiers_membres&utm_content=annonce'
export const ENQ2_PREVIEW = 'Quelques clics, jusqu\u2019au 10 janvier.'
export const ENQ2_CTA = 'J\u2019offre mon avis'
export const ENQ2_LAB = 'Cette première année est notre année laboratoire. On a plein d\u2019idées autour de l\u2019échange, des maisons et des animaux, et avant de choisir, on veut vous connaître, vous.'
export const ENQ2_ASK = 'Alors on lance la grande enquête des premiers membres : sept questions, quelques clics, jusqu\u2019au 10 janvier. Elle s\u2019ouvre dès que vous vous connectez.'
export const ENQ2_AFTER = 'Les résultats vous seront partagés en janvier. Pour vous, tout continue comme aujourd\u2019hui : Guardiens est gratuit, et la communauté se construit avec vous.'

export function enq2Subject(d: Record<string, any>): string {
  return withName(d?.firstName, 'sept questions pour dessiner Guardiens en 2027')
}

/** Âge du site en mois pleins depuis le lancement du 13 mai 2026. */
export function siteAgeMonths(now: Date = new Date()): number {
  const m = (now.getUTCFullYear() - 2026) * 12 + (now.getUTCMonth() - 4) - (now.getUTCDate() < 13 ? 1 : 0)
  return Math.max(1, m)
}
const MONTHS_WORDS = ['un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze']

export function enq2Intro(memberCount: unknown, now: Date = new Date()): string {
  const months = siteAgeMonths(now)
  const age = `${MONTHS_WORDS[months - 1] ?? String(months)} mois`
  const n = typeof memberCount === 'number' && Number.isFinite(memberCount) && memberCount >= 100 ? Math.floor(memberCount) : null
  const count = n ? `, et vous êtes déjà ${n.toLocaleString('fr-FR').replace(/\u202f/g, '\u00a0')} à l\u2019avoir rejoint` : ', et la communauté grandit vite'
  return `Guardiens a ${age}${count}. On en est très heureux, et il nous reste beaucoup à construire.`
}

/** Vœux après Noël, fêtes avant. */
export function enq2Closing(now: Date = new Date()): string {
  const afterChristmas = now.getUTCMonth() === 0 || (now.getUTCMonth() === 11 && now.getUTCDate() > 25)
  return afterChristmas ? 'Très belle année 2027, et à très vite.' : 'Joyeuses fêtes, et à très vite.'
}

export function enq2Hello(name: unknown): string {
  const n = cleanName(name)
  return n ? `Bonjour ${n},` : 'Bonjour,'
}
