import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Html, Preview, Section, Text,
} from 'npm:@react-email/components@0.0.22'
import { BrandedHead } from './_branded-head.tsx'
import { BrandHeader } from './_brand-header.tsx'
import { LegalFooter } from './_legal-footer.tsx'
import { replyParts, writtenByMember } from '../contact-reply.ts'
import type { TemplateEntry } from './registry.ts'

// Réponse à un message de contact. Lot MC1 : paragraphes et retours à la ligne
// gardés, un seul bonjour, une seule signature, message d'origine en rappel.

interface ContactReplyProps {
  firstName?: string
  originalMessage?: string
  originalDate?: string
  replyBody?: string
}

const Lines = ({ lines }: { lines: string[] }) => (
  <>
    {lines.map((line, j) => (
      <React.Fragment key={j}>
        {j > 0 ? <br /> : null}
        {line}
      </React.Fragment>
    ))}
  </>
)

const ContactReplyEmail = ({ firstName, originalMessage, originalDate, replyBody = '' }: ContactReplyProps) => {
  const { greeting, paragraphs, signature } = replyParts(firstName, replyBody)
  const original = writtenByMember(originalMessage)
  return (
    <Html lang="fr" dir="ltr">
      <BrandedHead />
      <Preview>{paragraphs[0]?.join(' ') || 'Une réponse de Guardiens'}</Preview>
      <Body style={main}>
        <Container style={container} className="em-container">
          <BrandHeader />
          {greeting ? <Text style={text} className="em-text">{greeting}</Text> : null}
          {paragraphs.map((lines, i) => (
            <Text key={i} style={text} className="em-text"><Lines lines={lines} /></Text>
          ))}
          {signature ? <Text style={signName}>{signature}</Text> : null}
          <Text style={note}>Vous pouvez répondre directement à cet email.</Text>
          {original ? (
            <Section style={quote}>
              <Text style={quoteTitle}>{originalDate ? `Votre message du ${originalDate}` : 'Votre message'}</Text>
              <Text style={quoteText}><Lines lines={original.split('\n')} /></Text>
            </Section>
          ) : null}
          <LegalFooter purpose="la réponse à votre demande de contact" basis="6.1.b" signoff={false} />
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: ContactReplyEmail,
  subject: (data: Record<string, any>) => data.subject || 'Re : Votre message',
  displayName: 'Réponse message contact',
  previewData: {
    firstName: 'Marie',
    originalMessage: "Bonjour, je n'arrive pas à ajouter une photo.\nMerci d'avance pour votre aide.",
    originalDate: '8 décembre',
    replyBody: 'Merci pour votre message. Voici la marche à suivre :\n\n1. Ouvrez votre profil.\n2. Touchez « Ajouter une photo ».\n\nBelle journée à vous,',
    subject: 'Re : Ajouter une photo',
  },
} satisfies TemplateEntry

const main = { backgroundColor: '#FAF8F5', fontFamily: "'Outfit', Arial, sans-serif", margin: 0, padding: '24px 0' }
const container = {
  padding: '28px 28px 24px', maxWidth: '600px', margin: '0 auto',
  backgroundColor: '#ffffff', borderRadius: '16px', border: '1px solid #EDE7DE',
}
const text = { fontSize: '17px', color: '#1D1B16', lineHeight: '1.6', margin: '0 0 18px' }
const signName = { fontFamily: "'Playfair Display', Georgia, serif", fontSize: '18px', color: '#1D1B16', margin: '4px 0 22px' }
const note = { fontSize: '15px', color: '#655D53', lineHeight: '1.5', margin: '0 0 18px' }
const quote = { backgroundColor: '#FAF8F5', borderRadius: '12px', padding: '14px 16px' }
const quoteTitle = { fontSize: '14px', fontWeight: '600' as const, color: '#4F483F', margin: '0 0 6px' }
const quoteText = { fontSize: '15px', color: '#4F483F', lineHeight: '1.5', margin: 0 }
