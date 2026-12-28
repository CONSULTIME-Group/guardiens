// Lot OUT2 (23/12/2026) : réponse au signaleur (CGU 14.4). Module pur, lu par
// l'email report-resolved, par l'écran admin (aperçu avant envoi) et par les tests.

export const REPORT_REASON_LABELS: Record<string, string> = {
  inappropriate: 'Contenu inapproprié',
  fake: 'Faux profil ou avis frauduleux',
  fake_profile: 'Faux profil',
  harassment: 'Harcèlement',
  fraud: 'Annonce frauduleuse',
  scam: 'Arnaque suspectée',
  misleading: 'Annonce trompeuse',
  defamation: 'Diffamation',
  commercial: 'Activité commerciale',
  child_care: "Garde d'enfants",
  other: 'Autre',
}

/** Un motif écrit librement par le membre s'affiche tel quel. */
export function reportReasonLabel(reason?: string | null): string {
  const r = (reason ?? '').trim()
  return Object.prototype.hasOwnProperty.call(REPORT_REASON_LABELS, r) ? REPORT_REASON_LABELS[r] : r || 'Autre'
}

// [sujet, accord du participe passé]
const SUBJECT: Record<string, [string, string]> = {
  profile: ['Le profil', ''],
  listing: ["L'annonce", 'e'],
  review: ["L'avis", ''],
  message: ['Le message', ''],
  small_mission: ["La demande d'entraide", 'e'],
  mission_question: ['La question', 'e'],
  outing: ['La sortie', 'e'],
}

export function reportOutcome(action: string, targetType?: string): string {
  const [subject, e] = SUBJECT[targetType ?? ''] ?? ['Le contenu', '']
  switch (action) {
    case 'hide':
    case 'delete': return `${subject} a été retiré${e} du site.`
    case 'suspend': return 'Le compte concerné a été suspendu.'
    case 'warn': return "La personne concernée a reçu un avertissement de l'équipe."
    default: return `Après lecture, ${subject.charAt(0).toLowerCase()}${subject.slice(1)} respecte nos règles et reste en place.`
  }
}

export const REPORT_RECOURSE =
  'Vous pouvez demander un réexamen de cette décision pendant 6 mois en écrivant à contact@guardiens.fr.'
