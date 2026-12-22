import * as React from 'npm:react@18.3.1'
import { Body, Container, Heading, Html, Preview, Text, Hr } from 'npm:@react-email/components@0.0.22'
import { BrandedHead } from './_branded-head.tsx'
import { BrandHeader } from './_brand-header.tsx'
import { LegalFooter } from './_legal-footer.tsx'
import type { TemplateEntry } from './registry.ts'
import { ENQ2_AFTER, ENQ2_ASK, ENQ2_CTA, ENQ2_LAB, ENQ2_PREVIEW, ENQ2_URL, enq2Closing, enq2Hello, enq2Intro, enq2Subject } from '../enq2-copy.ts'
import {
  EmailArt, FoundersSignature, PaintedButton,
  relanceContainer, relanceEyebrow, relanceH1, relanceMain, relanceRule, relanceSmall, relanceText,
} from './_relance-parts.tsx'

// Lot ENQ2 (22/12/2026) : annonce de la grande enquête des premiers membres.
// Envoi unique par l'outil d'emails en masse, sur accord de Jérémie.
interface Props { firstName?: string; memberCount?: number | null }

const letter = { ...relanceText, textAlign: 'left' as const, fontSize: '17px', lineHeight: '1.6', margin: '0 0 16px' }

const EnquetePremiersMembresEmail = ({ firstName, memberCount }: Props) => (
  <Html lang="fr" dir="ltr">
    <BrandedHead />
    <Preview>{ENQ2_PREVIEW}</Preview>
    <Body style={relanceMain}>
      <Container style={relanceContainer} className="em-container">
        <BrandHeader />
        <EmailArt name="lettre" />
        <Text style={relanceEyebrow}>La grande enquête des premiers membres</Text>
        <Heading style={relanceH1}>Sept questions pour dessiner Guardiens en 2027</Heading>
        <Text style={letter}>{enq2Hello(firstName)}</Text>
        <Text style={letter}>{enq2Intro(memberCount)}</Text>
        <Text style={letter}>{ENQ2_LAB}</Text>
        <Text style={letter}>{ENQ2_ASK}</Text>
        <PaintedButton href={ENQ2_URL}>{ENQ2_CTA}</PaintedButton>
        <Hr style={relanceRule} />
        <Text style={relanceSmall}>{ENQ2_AFTER}</Text>
        <Text style={relanceSmall}>{enq2Closing()}</Text>
        <FoundersSignature />
        <LegalFooter
          purpose="la vie de la communauté Guardiens"
          basis="6.1.f"
          signoff={false}
          extra="Vous recevez ce message en tant que membre de Guardiens. Vos préférences d'email se règlent depuis votre espace personnel."
        />
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: EnquetePremiersMembresEmail,
  subject: (d: Record<string, any>) => enq2Subject(d ?? {}),
  displayName: 'Annonce de la grande enquête des premiers membres',
  previewData: { firstName: 'Camille', memberCount: 2104 },
} satisfies TemplateEntry
