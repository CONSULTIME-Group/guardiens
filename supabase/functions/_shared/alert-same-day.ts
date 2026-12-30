// Lot N0 (29/12/2026) : aucun conseil le jour d'une alerte.
//
// Constat (15/11 au 29/12/2026) : 70 emails de parcours sur 872 sont partis le
// même jour qu'une alerte ou un récapitulatif d'annonces, dont 58 après elle.
// L'annonce réelle passe d'abord, le conseil attend le lendemain.
//
// L'attente est bornée : un membre qui reçoit un récapitulatif chaque jour
// reçoit quand même son conseil, au plus tard MAX_WAIT_MS après l'échéance.

export const LISTING_ALERT_TEMPLATES = [
  'nearby-sit-alert',
  'sitter-daily-digest',
  'nearby-daily-digest',
  'alert-digest',
  'mutual-aid-weekly-digest',
] as const

/** La bienvenue garde son heure : elle ouvre la relation. */
const NEVER_HELD: ReadonlySet<string> = new Set(['onboarding-j1'])

const MAX_WAIT_MS = 72 * 3600_000

const parisDay = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit',
})

/** Jour civil à Paris, « 2026-12-29 ». */
export const parisDayOf = (value: number | string | Date): string => parisDay.format(new Date(value))

export interface AlertLogRow { recipient_email: string | null; created_at: string }

/** Destinataires déjà servis en annonces aujourd'hui, adresses en minuscules. */
export function alertedOn(rows: AlertLogRow[], nowMs: number): Set<string> {
  const today = parisDayOf(nowMs)
  const out = new Set<string>()
  for (const r of rows) {
    if (r.recipient_email && parisDayOf(r.created_at) === today) out.add(r.recipient_email.toLowerCase())
  }
  return out
}

/** Vrai quand le conseil attend le lendemain. */
export function holdForAlert(p: { template: string; alertedToday: boolean; dueAtMs: number; nowMs: number }): boolean {
  if (!p.alertedToday || NEVER_HELD.has(p.template)) return false
  return p.nowMs - p.dueAtMs < MAX_WAIT_MS
}
