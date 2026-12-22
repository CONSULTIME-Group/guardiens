// Lot REL2 (22/12/2026) : textes de la relance de brouillon, validés par
// Jérémie le 22/12/2026 sur les maquettes
// https://claude.ai/artifact/RfaJgPBsxFEVcXbGMHpwtv. Module pur, sans
// dépendance Deno : lu par le gabarit sit-draft-reminder et par Vitest.

import { frenchDate, parisDay } from './rel1-copy.ts'

/** Départ à 7 jours ou moins : la relance le dit en titre. */
export const DRAFT_URGENT_DAYS = 7
/** À partir de 14 jours, la ligne du départ rappelle qu'il reste du temps. */
export const DRAFT_COMFORT_DAYS = 14

export type DraftReminderVariant = 'ready' | 'photo' | 'missing' | 'unknown'
export type DraftReminderArt = 'porte' | 'cles' | 'sac' | 'chat'

export interface DraftReminderInput {
  firstName?: string | null
  title?: string | null
  missingItems?: Array<{ id?: string; label: string }> | null
  startDate?: string | null
  nearbySittersCount?: number | null
  /** 1 : première relance, 2 : seconde. */
  stage?: number | null
  /** Jour civil de Paris, AAAA-MM-JJ. Par défaut : aujourd'hui. */
  today?: string
}

/** Jours entiers entre aujourd'hui et le départ, null sans date lisible ou départ passé. */
export function daysUntilStart(startDate: string | null | undefined, today = parisDay(Date.now())): number | null {
  const m = /^(\d{4}-\d{2}-\d{2})/.exec(String(startDate ?? ''))
  if (!m) return null
  const diff = Math.round((Date.parse(`${m[1]}T12:00:00Z`) - Date.parse(`${today}T12:00:00Z`)) / 86400000)
  return Number.isFinite(diff) && diff >= 0 ? diff : null
}

const MONTH_SHORT = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']
const inDays = (n: number) => (n === 0 ? "aujourd'hui" : n === 1 ? 'demain' : `dans ${n} jours`)
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const quoted = (title?: string | null) => (title?.trim() ? ` « ${title.trim()} »` : '')
const isPhoto = (item: { id?: string; label: string }) => item.id === 'photo' || /^une photo\b/i.test(item.label.trim())

export function draftReminderVariant(missingItems: DraftReminderInput['missingItems']): DraftReminderVariant {
  if (!Array.isArray(missingItems)) return 'unknown'
  if (missingItems.length === 0) return 'ready'
  return missingItems.length === 1 && isPhoto(missingItems[0]) ? 'photo' : 'missing'
}

/** Objet : 60 signes au plus, sobre, jamais « prête » quand la liste est inconnue. */
export function draftReminderSubject(input: DraftReminderInput): string {
  const variant = draftReminderVariant(input.missingItems)
  if (variant === 'ready') return 'Votre annonce est prête : il reste à la publier'
  const days = daysUntilStart(input.startDate, input.today)
  if (days !== null && days <= DRAFT_URGENT_DAYS) return `Départ ${inDays(days)} : terminez votre annonce`
  const count = typeof input.nearbySittersCount === 'number' ? Math.floor(input.nearbySittersCount) : 0
  if (count === 1) return '1 gardien à proximité attend votre annonce'
  if (count > 1) return `${count} gardiens à proximité attendent votre annonce`
  return 'Votre brouillon vous attend : terminez votre annonce'
}

export function draftReminderCopy(input: DraftReminderInput) {
  const variant = draftReminderVariant(input.missingItems)
  const days = daysUntilStart(input.startDate, input.today)
  const urgent = days !== null && days <= DRAFT_URGENT_DAYS
  const name = input.firstName?.trim()
  const hello = `Bonjour${name ? ` ${name}` : ''},`
  const t = quoted(input.title)
  const items = variant === 'missing' ? (input.missingItems ?? []).map(m => m.label.trim()).filter(Boolean) : []

  const heading = urgent
    ? `Votre départ est ${inDays(days!)}`
    : variant === 'ready' ? 'Votre annonce est prête'
    : variant === 'photo' ? 'Une photo, et votre annonce part'
    : variant === 'missing' && items.length === 1 ? 'Encore une étape, et votre annonce part'
    : 'Reprenons votre annonce'

  let intro: string
  if (variant === 'ready') {
    intro = urgent
      ? `${hello} il est encore temps. Tout est renseigné dans votre annonce${t} : publiez-la aujourd'hui.`
      : `${hello} tout est renseigné dans votre annonce${t}. Un dernier coup d'œil, et vous la publiez.`
  } else if (variant === 'photo') {
    intro = urgent
      ? `${hello} il est encore temps. Ajoutez une photo de chez vous aujourd'hui, et votre annonce${t} part aux gardiens à proximité.`
      : `${hello} votre annonce${t} est presque en ligne. Il lui manque une photo de chez vous.`
  } else if (variant === 'missing') {
    intro = urgent
      ? `${hello} il est encore temps. Complétez votre annonce${t} aujourd'hui, et elle part aux gardiens à proximité. Il reste à compléter :`
      : `${hello} votre annonce${t} est enregistrée. Pour la publier, il reste à compléter :`
  } else {
    intro = `${hello} votre annonce${t} est enregistrée. Reprenez-la pour vérifier les informations et la publier.`
  }

  const date = frenchDate(input.startDate, false)
  const departure = days === null || !date ? null : {
    day: String(Number(String(input.startDate).slice(8, 10))),
    month: MONTH_SHORT[Number(String(input.startDate).slice(5, 7)) - 1] ?? '',
    title: `Départ le ${date}`,
    line: urgent
      ? `${cap(inDays(days))}. C'est le moment de publier.`
      : days >= DRAFT_COMFORT_DAYS
        ? `${cap(inDays(days))}. Publiée cette semaine, elle vous laisse le temps de choisir.`
        : `${cap(inDays(days))}.`,
  }

  const art: DraftReminderArt = variant === 'ready' ? 'cles' : urgent ? 'sac' : input.stage === 2 ? 'chat' : 'porte'

  return {
    variant,
    urgent,
    art,
    preview: variant === 'ready'
      ? 'Un dernier coup d’œil, et vous la publiez.'
      : variant === 'photo' ? 'Il lui manque une photo de chez vous.'
      : 'Votre saisie est conservée. Voici ce qu’il reste à compléter.',
    heading,
    intro,
    items,
    departure,
    button: variant === 'ready' ? 'Relire et publier' : variant === 'photo' ? 'Ajouter une photo' : 'Compléter mon annonce',
    after: variant === 'ready'
      ? 'Les gardiens à proximité la reçoivent dès sa publication, et leurs candidatures arrivent dans votre espace.'
      : variant === 'photo'
        ? 'Une photo prise au téléphone suffit : le salon, le jardin, la pièce que vous préférez.'
        : 'Votre saisie est conservée, vous reprenez où vous en étiez.',
    free: "Guardiens est gratuit, et c'est vous qui choisissez votre gardien.",
    closing: urgent
      ? 'Vous avez trouvé une solution ? Dites-le-nous d’un mot, cela nous aide à améliorer Guardiens.'
      : 'Vos plans ont changé ? Répondez à cet email, nous lisons tout.',
  }
}

/** « et 39 autres gardiens à moins de 50 km de Lyon », ou le libellé entier sans visage affiché. */
export function nearbyOthersLine(count: number | null | undefined, shown: number, label: string | null | undefined): { strong: string; rest: string } | null {
  const text = typeof label === 'string' ? label.trim() : ''
  if (!text || typeof count !== 'number' || count <= 0) return null
  const m = /^(\d[\d\s\u00A0\u202F]*\s*gardiens?)\s+(.*)$/.exec(text)
  if (!m) return { strong: '', rest: text }
  if (shown <= 0) return { strong: m[1], rest: m[2] }
  const others = Math.floor(count) - shown
  if (others <= 0) return null
  return { strong: others === 1 ? 'et 1 autre gardien' : `et ${others} autres gardiens`, rest: m[2] }
}
