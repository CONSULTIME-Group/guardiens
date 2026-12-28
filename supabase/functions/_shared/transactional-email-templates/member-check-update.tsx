import * as React from 'npm:react@18.3.1'
import {
  Body, Button, Container, Heading, Html, Preview, Text, Hr,
} from 'npm:@react-email/components@0.0.22'
import { BrandedHead } from './_branded-head.tsx'
import { BrandHeader } from './_brand-header.tsx'
import { LegalFooter } from './_legal-footer.tsx'
import type { TemplateEntry } from './registry.ts'
import { buildMemberCheckCopy, type MemberCheckData } from '../member-check-copy.ts'

// Lot OUT2 : une décision ou une demande de l'équipe sur un dossier du membre
// (expérience, pièce d'identité). Tout le texte vient de buildMemberCheckCopy.

const MemberCheckUpdateEmail = (props: MemberCheckData) => {
  const copy = buildMemberCheckCopy(props)
  return (
    <Html lang="fr" dir="ltr">
      <BrandedHead />
      <Preview>{copy.title}</Preview>
      <Body style={main}>
        <Container style={container}>
          <BrandHeader />
          <Heading style={h1}>{copy.title}</Heading>
          <Text style={text}>{props.firstName ? `Bonjour ${props.firstName},` : 'Bonjour,'}</Text>
          <Text style={text}>{copy.body}</Text>
          {props.message ? <Text style={noteText}>{props.message}</Text> : null}
          <Text style={text}>{copy.after}</Text>
          <Button style={button} href={copy.link}>{copy.cta}</Button>
          <Hr style={hr} />
          <Text style={text}>Pour toute question, répondez simplement à cet email : Elisa et Jérémie vous lisent.</Text>
          <LegalFooter purpose="la bonne marche de votre compte" basis="6.1.f" />
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: MemberCheckUpdateEmail,
  subject: (data: Record<string, any>) => buildMemberCheckCopy(data as MemberCheckData).subject,
  displayName: "Suivi d'un dossier (expérience, identité)",
  previewData: { kind: 'experience_refused', firstName: 'Camille', message: 'La capture est illisible.' },
} satisfies TemplateEntry

const button = { backgroundColor: '#2C6D50', color: '#ffffff', padding: '14px 28px', borderRadius: '24px', fontSize: '15px', fontWeight: '600' as const, textDecoration: 'none', display: 'inline-block' }
const main = { backgroundColor: '#ffffff', fontFamily: "'Outfit', Arial, sans-serif" }
const container = { padding: '20px 25px', maxWidth: '560px', margin: '0 auto' }
const h1 = { fontSize: '22px', fontWeight: 'bold' as const, color: '#2C6D50', margin: '0 0 20px' }
const text = { fontSize: '14px', color: '#756F66', lineHeight: '1.6', margin: '0 0 16px' }
const hr = { borderColor: '#E9E4DD', margin: '20px 0' }
const noteText = { fontSize: '14px', color: '#1D1B16', lineHeight: '1.5', margin: '0 0 16px', padding: '12px 16px', backgroundColor: '#F1EEE9', borderRadius: '8px', whiteSpace: 'pre-line' as const }
