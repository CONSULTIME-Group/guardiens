// Lot MC1 : réponse à un message de contact. Module pur, partagé par le gabarit
// contact-reply et par la page Messages contact (aperçu, message sur le site).
import { splitParagraphs } from './admin-personal-message.ts'

export const REPLY_SIGNATURE = 'Jérémie, de Guardiens'

const GREETING = /^\s*(bonjour|bonsoir|coucou|hello|hi|hey|dear|ch[eè]re?s?)(?![\p{L}])/iu
const SIGNED = /(j[ée]r[ée]mie|elisa|[ée]quipe guardiens)/iu

export interface ReplyParts { greeting: string | null; paragraphs: string[][]; signature: string | null }

/** Un seul bonjour et une seule signature, même quand le texte les contient déjà. */
export function replyParts(firstName: string | null | undefined, body: string): ReplyParts {
  const paragraphs = splitParagraphs(body)
  const name = (firstName ?? '').replace(/\s+/g, ' ').trim()
  const last = paragraphs[paragraphs.length - 1] ?? []
  const signed = last.slice(-2).some((l) => l.length <= 60 && SIGNED.test(l))
  return {
    greeting: GREETING.test(body) ? null : name ? `Bonjour ${name},` : 'Bonjour,',
    paragraphs,
    signature: signed ? null : REPLY_SIGNATURE,
  }
}

/** Même réponse en texte simple, pour la messagerie du site. */
export function replyText(firstName: string | null | undefined, body: string): string {
  const p = replyParts(firstName, body)
  return [p.greeting, ...p.paragraphs.map((l) => l.join('\n')), p.signature].filter(Boolean).join('\n\n')
}

/** Le message tel que la personne l'a écrit : l'écran et les échanges joints par Alma restent chez nous. */
export function writtenByMember(message: string | null | undefined): string {
  return (message ?? '').split(/\n\s*\nÉcran : /)[0].trim()
}
