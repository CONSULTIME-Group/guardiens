// Lot BRO1 (24/12/2026) : textes du rappel de brouillon, validés par Jérémie sur
// https://claude.ai/artifact/Gb4DNKjXTyn5iHgJwcW2t2. Une seule demande par email.
// Module pur, sans dépendance Deno : lu par le gabarit sit-draft-reminder et par Vitest.

import { frenchDate } from './rel1-copy.ts'
import { DRAFT_URGENT_DAYS, daysUntilStart } from './rel2-copy.ts'

export type DraftAsk = 'dates' | 'photo' | 'other' | 'ready' | 'unknown'

export interface DraftReminderInput {
  firstName?: string | null
  city?: string | null
  missingItems?: Array<{ id?: string; label: string }> | null
  startDate?: string | null
  endDate?: string | null
  /** 1 : le lendemain matin, 2 : second et dernier, 3 : un mois après « Mes dates bougent encore ». */
  stage?: number | null
  /** Jour civil de Paris, AAAA-MM-JJ. Par défaut : aujourd'hui. */
  today?: string
}

/** « MASSONGY » devient « Massongy », « lyon » devient « Lyon » ; une commune bien écrite reste telle quelle. */
export function tidyCity(city: string | null | undefined): string {
  const c = (city ?? '').trim()
  if (c !== c.toUpperCase() && c !== c.toLowerCase()) return c
  const small = new Set(['de', 'du', 'des', 'la', 'le', 'les', 'en', 'sur', 'sous', 'et', 'aux', 'lès'])
  return c.toLowerCase().split(/([\s'’-]+)/).map((w, i) => (i > 0 && small.has(w)) || w.length < 2 ? (i === 0 ? w.toUpperCase() : w) : w.charAt(0).toUpperCase() + w.slice(1)).join('')
}

/** « d’Annecy », « de Lyon », « du Havre », « des Angles ». */
export function ofCity(city: string): string {
  const c = city.trim()
  if (/^le /i.test(c)) return `du ${c.slice(3)}`
  if (/^les /i.test(c)) return `des ${c.slice(4)}`
  return /^[aeiouyhàâäéèêëîïôöûü]/i.test(c) ? `d’${c}` : `de ${c}`
}
/** « à Annecy », « au Havre », « aux Angles ». */
export function atCity(city: string): string {
  const c = city.trim()
  if (/^le /i.test(c)) return `au ${c.slice(3)}`
  if (/^les /i.test(c)) return `aux ${c.slice(4)}`
  return `à ${c}`
}

/** Ce que l'email demande : les dates d'abord, puis la photo, puis le reste (firstDraftAsk). */
export function draftAsk(missing: DraftReminderInput['missingItems']): DraftAsk {
  if (!Array.isArray(missing)) return 'unknown'
  if (missing.length === 0) return 'ready'
  if (missing.some(m => String(m.id ?? '').startsWith('date'))) return 'dates'
  return missing.some(m => m.id === 'photo') ? 'photo' : 'other'
}

const inDays = (n: number) => (n === 0 ? 'aujourd’hui' : n === 1 ? 'demain' : `dans ${n} jours`)
const SUBJECT_MAX = 60
const fit = (long: string, short: string) => (long.length <= SUBJECT_MAX ? long : short)

export function draftReminderSubject(input: DraftReminderInput): string {
  const city = tidyCity(input.city)
  if (input.stage === 2) return city ? fit(`Où en êtes-vous pour ${city} ?`, 'Où en êtes-vous de votre annonce ?') : 'Où en êtes-vous de votre annonce ?'
  if (input.stage === 3) return 'Vos dates sont-elles fixées ?'
  const ask = draftAsk(input.missingItems)
  if (ask === 'ready') return 'Votre annonce est prête : il reste à la publier'
  const days = daysUntilStart(input.startDate, input.today)
  if (days !== null && days <= DRAFT_URGENT_DAYS) return `Départ ${inDays(days)} : terminez votre annonce`
  if (ask === 'dates') return city ? fit(`${city} : quand partez-vous ?`, 'Quand partez-vous ?') : 'Quand partez-vous ?'
  if (ask === 'photo') return city ? fit(`Il manque une photo à votre annonce ${ofCity(city)}`, 'Il manque une photo à votre annonce') : 'Il manque une photo à votre annonce'
  return 'Votre annonce vous attend : encore une étape'
}

/** « Du 14 au 21 janvier », « Du 28 décembre au 3 janvier ». */
export function draftDates(start?: string | null, end?: string | null): string | null {
  const a = frenchDate(start, false)
  if (!a) return null
  const b = frenchDate(end, false)
  if (!b) return `À partir du ${a}`
  const sameMonth = String(start).slice(0, 7) === String(end).slice(0, 7)
  return `Du ${sameMonth ? a.split(' ')[0] : a} au ${b}`
}

export function draftReminderCopy(input: DraftReminderInput) {
  const name = input.firstName?.trim()
  const hello = `Bonjour${name ? ` ${name}` : ''},`
  const city = tidyCity(input.city)
  const ask = draftAsk(input.missingItems)
  const days = daysUntilStart(input.startDate, input.today)
  const missing = input.missingItems ?? []
  const free = 'Guardiens est gratuit, et vous choisissez votre gardien.'

  if (input.stage === 2) {
    const start = days === null ? '' : `, pour un départ le ${frenchDate(input.startDate, false)}`
    return {
      ask, kind: 'where' as const, preview: 'Une réponse en un geste.', heading: 'Où en êtes-vous ?',
      intro: `${hello} votre annonce${city ? ` ${atCity(city)}` : ''} est toujours enregistrée${start}. Dites-nous simplement où vous en êtes.`,
      button: '', hint: 'Autre chose vous arrête ? Répondez à cet email, nous lisons tout.', free: '', step: '',
    }
  }
  if (input.stage === 3) {
    return {
      ask, kind: 'ask' as const, preview: 'Votre annonce vous attend, comme vous l’avez laissée.', heading: 'Vos dates sont-elles fixées ?',
      intro: `${hello} il y a un mois, vos dates bougeaient encore. Si elles sont fixées, votre annonce vous attend.`,
      button: 'Choisir mes dates', hint: '', free, step: '',
    }
  }

  // Départ dans la semaine : la phrase le dit, la demande reste la même.
  const soon = days !== null && days <= DRAFT_URGENT_DAYS ? ` Votre départ est ${inDays(days)}, il est encore temps.` : ''
  const only = missing.length === 1
  const byAsk = {
    dates: {
      preview: 'Vos dates prévues suffisent pour avancer.', heading: 'Quand partez-vous ?',
      intro: `${hello} votre annonce est enregistrée. Donnez-nous vos dates prévues, vous pourrez les ajuster ensuite.`,
      button: 'Choisir mes dates', hint: '', step: '',
    },
    photo: {
      preview: 'Le salon, le jardin, la pièce que vous préférez.', heading: only ? 'Une photo, et votre annonce part' : 'Commençons par une photo',
      intro: only ? `${hello} votre annonce est prête, à une photo près.` : `${hello} votre annonce est enregistrée. Une photo de chez vous, et elle prend forme.`,
      button: 'Ajouter une photo', hint: 'Prise au téléphone, elle convient très bien : le salon, le jardin, la pièce que vous préférez.', step: '',
    },
    other: {
      preview: 'Vous reprenez là où vous en étiez.', heading: only ? 'Encore une étape, et votre annonce part' : 'Reprenons votre annonce',
      intro: `${hello} votre annonce est enregistrée. La prochaine étape :`,
      button: 'Compléter mon annonce', hint: '', step: (missing[0]?.label ?? '').replace(/\s*\(.*\)\s*$/, '').trim(),
    },
    ready: {
      preview: 'Un dernier coup d’œil, et vous la publiez.', heading: 'Votre annonce est prête',
      intro: `${hello} tout est renseigné. Un dernier coup d’œil, et vous la publiez.`,
      button: 'Relire et publier', hint: 'Les gardiens à proximité la reçoivent dès sa publication.', step: '',
    },
    unknown: {
      preview: 'Vous reprenez là où vous en étiez.', heading: 'Reprenons votre annonce',
      intro: `${hello} votre annonce est enregistrée. Elle s’ouvre là où vous l’avez laissée.`,
      button: 'Reprendre mon annonce', hint: '', step: '',
    },
  }[ask]
  return { ask, kind: 'ask' as const, free, ...byAsk, intro: ask === 'other' ? `${byAsk.intro}` : `${byAsk.intro}${soon}` }
}

/** Les trois réponses du second rappel. */
export const DRAFT_REPLIES = [
  { id: 'reprendre', label: 'Je reprends mon annonce', effect: 'Elle s’ouvre là où vous l’avez laissée.' },
  { id: 'dates', label: 'Mes dates bougent encore', effect: 'Nous vous écrirons dans un mois.' },
  { id: 'solution', label: 'J’ai trouvé une solution', effect: 'Nos rappels s’arrêtent, votre annonce reste à vous.' },
] as const

/** « Giulia, Nadia, Rania et 39 autres gardiens sont à moins de 50 km de chez vous. » */
export function nearbyLine(names: string[], count: number | null | undefined, city?: string | null): string | null {
  const total = typeof count === 'number' && Number.isFinite(count) ? Math.floor(count) : 0
  const shown = names.map(n => n.trim()).filter(Boolean).slice(0, 3)
  const where = `à moins de 50 km ${tidyCity(city) ? ofCity(tidyCity(city)) : 'de chez vous'}.`
  if (shown.length === 0) return total <= 0 ? null : total === 1 ? `Un gardien habite ${where}` : `${total} gardiens sont ${where}`
  const others = Math.max(0, total - shown.length)
  if (others > 0) return `${shown.join(', ')} et ${others === 1 ? '1 autre gardien' : `${others} autres gardiens`} sont ${where}`
  if (shown.length === 1) return `${shown[0]} habite ${where}`
  return `${shown.slice(0, -1).join(', ')} et ${shown[shown.length - 1]} sont ${where}`
}
