// Lot REL6 (22/12/2026) : textes des emails d'échanges (message à lire,
// candidature en attente, échange engagé, garde à confirmer, avis après la
// garde). La personne concernée vient en tête : portrait, prénom, lieu, extrait
// de ce qu'elle a écrit. Chaque phrase dit ce qui se passe ensuite.
import { cleanName } from './rel4-copy.ts'

/** Extrait d'un message ou d'une candidature, coupé sur un mot. */
export function msgExcerpt(text: unknown, max = 170): string | null {
  if (typeof text !== 'string') return null
  const flat = text.replace(/\s+/g, ' ').trim()
  if (flat.length < 8) return null
  if (flat.length <= max) return flat
  const cut = flat.slice(0, max)
  const stop = cut.lastIndexOf(' ')
  return `${cut.slice(0, stop > 60 ? stop : max).replace(/[\s,;:.]+$/, '')}…`
}

/** « Annecy · à 4 km de chez vous », « Annecy », ou rien. */
export function personLine(city: unknown, distanceKm: unknown, extra?: string | null): string | null {
  const parts: string[] = []
  const c = cleanName(city)
  if (c) parts.push(c)
  if (typeof distanceKm === 'number' && Number.isFinite(distanceKm) && distanceKm >= 0 && distanceKm <= 300) {
    parts.push(distanceKm < 1 ? 'tout près de chez vous' : `à ${Math.round(distanceKm)} km de chez vous`)
  }
  if (extra) parts.push(extra)
  return parts.length ? parts.join(' · ') : null
}

export function daysAgo(n: unknown): string | null {
  if (typeof n !== 'number' || !Number.isFinite(n) || n < 0) return null
  if (n < 1) return 'aujourd’hui'
  if (n < 2) return 'hier'
  return `il y a ${Math.floor(n)} jours`
}

/* Message à lire */
export function unreadIsSingle(d: Record<string, any>): boolean {
  return Boolean(cleanName(d?.topSenderFirstName)) && Number(d?.conversationsCount ?? 1) <= 1
}
export function unreadSubject(d: Record<string, any>): string {
  const sender = cleanName(d?.topSenderFirstName)
  const n = Number(d?.unreadCount ?? 1)
  if (unreadIsSingle(d)) return `${sender} vous a écrit`
  return n > 1 ? `${n} messages vous attendent sur Guardiens` : 'Un message vous attend sur Guardiens'
}
export function unreadPreview(d: Record<string, any>): string {
  const ex = msgExcerpt(d?.messagePreview, 90)
  if (ex) return `« ${ex} »`
  const sender = cleanName(d?.topSenderFirstName)
  return sender ? `${sender} vous a écrit sur Guardiens.` : 'Votre messagerie Guardiens vous attend.'
}
export const UNREAD_AFTER = 'Le bouton vous dépose dans la conversation, sur Guardiens.'

/* Candidature en attente */
export function pendingSubject(d: Record<string, any>): string {
  return `${cleanName(d?.sitterFirstName) || 'Un gardien'} attend votre réponse`
}
export function pendingPreview(d: Record<string, any>): string {
  const days = typeof d?.daysSince === 'number' && d.daysSince > 0 ? d.daysSince : 2
  return `Sa candidature date d’il y a ${days} jour${days > 1 ? 's' : ''}.`
}
export const QUICK_INTRO = 'Ou répondez en un clic :'
export const QUICK_THINKING = 'Je réfléchis encore'
export const QUICK_DECLINE = 'Décliner poliment'
export const QUICK_CHANGED = 'Nos plans ont changé'
export const QUICK_NOTE = 'Chaque lien ouvre une page de confirmation.'

/* Échange engagé */
export function stalledSubject(d: Record<string, any>): string {
  return `Où en êtes-vous avec ${cleanName(d?.sitterFirstName) || 'votre gardien'} ?`
}
export const STALLED_PREVIEW = 'Vous êtes d’accord ? Il reste à confirmer sa candidature.'
export const STALLED_WHY = 'Vous êtes d’accord ? Confirmez sa candidature : la garde devient officielle, et votre accord de garde est prêt à signer en ligne.'

/* Garde à confirmer */
export const UNCONFIRMED_BENEFITS_TITLE = 'Une fois la garde confirmée :'
export function unconfirmedBenefits(names: string[]): string[] {
  const one = names.length === 1 ? names[0] : null
  return [
    one ? `${one} reçoit le Guide de la maison.` : 'Vos gardiens reçoivent le Guide de la maison.',
    one ? 'Vous recevez tous les deux les rappels avant le départ.' : 'Chacun reçoit les rappels avant le départ.',
    'Vous échangez vos avis au retour.',
  ]
}
export const UNCONFIRMED_OTHER = 'J’ai finalement trouvé autrement'

/* Avis après la garde */
export const REVIEW_STARS = 'Touchez une étoile pour commencer'
export function reviewAfter(revieweeName: unknown): string {
  return `Une note et une phrase suffisent. Votre avis est publié avec celui de ${cleanName(revieweeName) || 'l’autre membre'}, ou 14 jours après le vôtre.`
}
export const REVIEW_THANKS_OWNER = 'Vous venez de confier votre maison et vos animaux le temps d’un séjour.'
export const REVIEW_THANKS_SITTER = 'Vous venez de prendre soin d’une maison et de ses animaux pendant plusieurs jours.'
export const REVIEW_THANKS_END = 'Guardiens est encore jeune, et l’utiliser aujourd’hui est une forme de pari. Merci de l’avoir fait.'
export const REVIEW_ASK = 'Si quelque chose vous a plu, vous a gêné ou vous a manqué pendant cette garde, répondez simplement à cet email. Trois lignes suffisent, je lis tout.'
export const REVIEW_ASK_SHORT = 'Un dernier mot : si quelque chose vous a plu ou vous a gêné pendant cette garde, répondez simplement à cet email, je lis tout.'
export const REVIEW_LAST = 'C’est notre dernier rappel. Votre avis reste possible depuis la garde.'
export const REVIEW_GOOGLE = 'Guardiens vous plaît ? Un avis Google nous aide à nous faire connaître :'

const MONTHS_LONG = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']
function ymd(iso: unknown): { m: number; d: number } | null {
  const r = typeof iso === 'string' ? /^\d{4}-(\d{2})-(\d{2})/.exec(iso) : null
  if (!r) return null
  const m = Number(r[1]), d = Number(r[2])
  return m >= 1 && m <= 12 && d >= 1 && d <= 31 ? { m, d } : null
}
const dayOf = (d: number) => (d === 1 ? '1er' : String(d))
/** « du 14 au 21 janvier », « du 28 janvier au 3 février », ou rien. */
export function shortRange(startIso: unknown, endIso: unknown): string | null {
  const a = ymd(startIso), b = ymd(endIso)
  if (!a) return null
  if (!b) return `à partir du ${dayOf(a.d)} ${MONTHS_LONG[a.m - 1]}`
  return a.m === b.m
    ? `du ${dayOf(a.d)} au ${dayOf(b.d)} ${MONTHS_LONG[b.m - 1]}`
    : `du ${dayOf(a.d)} ${MONTHS_LONG[a.m - 1]} au ${dayOf(b.d)} ${MONTHS_LONG[b.m - 1]}`
}
