import * as React from 'npm:react@18.3.1'
import { Body, Container, Heading, Html, Preview, Text } from 'npm:@react-email/components@0.0.22'
import { BrandedHead } from './_branded-head.tsx'
import { BrandHeader } from './_brand-header.tsx'
import { LegalFooter } from './_legal-footer.tsx'
import type { TemplateEntry } from './registry.ts'
import {
  TRUSTPILOT_ASK, TRUSTPILOT_CTA, TRUSTPILOT_FREE, TRUSTPILOT_REVIEW_URL, TRUSTPILOT_TITLE, TRUSTPILOT_WHY,
  kindCopy, trustpilotIntro, trustpilotSubject,
} from '../invitation-trustpilot-copy.ts'
import {
  EmailArt, FoundersSignature, PaintedButton,
  relanceContainer, relanceEyebrow, relanceH1, relanceMain, relanceSmall, relanceText,
} from './_relance-parts.tsx'

// Lot TRU1 : le même email pour tous, seul le nom de l'activité change.
interface Props { firstName?: string; kind?: string }

const InvitationTrustpilotEmail = ({ firstName, kind }: Props) => {
  const copy = kindCopy(kind)
  return (
    <Html lang="fr" dir="ltr">
      <BrandedHead />
      <Preview>{TRUSTPILOT_ASK}</Preview>
      <Body style={relanceMain}>
        <Container style={relanceContainer} className="em-container">
          <BrandHeader />
          <EmailArt name={copy.art} />
          <Text style={relanceEyebrow}>{copy.eyebrow}</Text>
          <Heading style={relanceH1}>{TRUSTPILOT_TITLE}</Heading>
          <Text style={relanceText}>{trustpilotIntro({ firstName, kind })}</Text>
          <Text style={relanceText}>{TRUSTPILOT_ASK}</Text>
          <PaintedButton href={TRUSTPILOT_REVIEW_URL}>{TRUSTPILOT_CTA}</PaintedButton>
          <Text style={relanceSmall}>{TRUSTPILOT_WHY}</Text>
          <Text style={relanceSmall}>{TRUSTPILOT_FREE}</Text>
          <FoundersSignature />
          <LegalFooter
            purpose="la vie de la communauté Guardiens"
            basis="6.1.f"
            signoff={false}
            extra="Vous recevez ce message après une activité sur Guardiens, une fois tous les six mois au plus. Vos préférences d'email se règlent depuis votre espace personnel."
          />
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: InvitationTrustpilotEmail,
  subject: (d: Record<string, any>) => trustpilotSubject(d ?? {}),
  displayName: 'Avis Trustpilot, après une activité',
  previewData: { firstName: 'Camille', kind: 'garde' },
} satisfies TemplateEntry
