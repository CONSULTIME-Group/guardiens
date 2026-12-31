import * as React from 'npm:react@18.3.1'
import { Body, Container, Heading, Html, Preview, Section, Text } from 'npm:@react-email/components@0.0.22'
import { BrandedHead } from './_branded-head.tsx'
import { BrandHeader } from './_brand-header.tsx'
import { LegalFooter } from './_legal-footer.tsx'
import type { TemplateEntry } from './registry.ts'
import { VOEUX_ALSO, voeuxHello } from '../voeux-2027-copy.ts'
import {
  VOEUX_AVIS_ASK, VOEUX_AVIS_CTA, VOEUX_AVIS_FREE, VOEUX_AVIS_LETTER, VOEUX_AVIS_PREVIEW, VOEUX_AVIS_SCENES_TITLE,
  VOEUX_AVIS_TITLE, VOEUX_AVIS_URL, VOEUX_AVIS_WHY, voeuxAvisSubject,
} from '../voeux-2027-avis-copy.ts'
import {
  FoundersSignature, PaintedButton, RELANCE_INK, RELANCE_SERIF,
  relanceContainer, relanceEyebrow, relanceH1, relanceMain, relanceSmall, relanceText,
} from './_relance-parts.tsx'
import { letter, VoeuxFilm, VoeuxScenes } from './voeux-2027.tsx'

// Lot VOEUX2 (01/01/2027) : vœux, film et invitation Trustpilot aux membres
// qui ont déjà vécu une garde ou un coup de main.
interface Props { firstName?: string }

const Voeux2027AvisEmail = ({ firstName }: Props) => (
  <Html lang="fr" dir="ltr">
    <BrandedHead />
    <Preview>{VOEUX_AVIS_PREVIEW}</Preview>
    <Body style={relanceMain}>
      <Container style={relanceContainer} className="em-container">
        <BrandHeader />
        <Text style={relanceEyebrow}>Meilleurs vœux</Text>
        <Heading style={relanceH1}>{VOEUX_AVIS_TITLE}</Heading>
        <VoeuxFilm />
        <Text style={letter}>{voeuxHello(firstName)}</Text>
        {VOEUX_AVIS_LETTER.map((p) => <Text key={p} style={letter}>{p}</Text>)}
        <Section style={{ margin: '26px 0 6px' }}>
          <Text style={{ ...relanceText, fontFamily: RELANCE_SERIF, fontSize: '21px', color: RELANCE_INK, lineHeight: '1.35' }}>{VOEUX_AVIS_ASK}</Text>
          <Text style={letter}>{VOEUX_AVIS_WHY}</Text>
          <PaintedButton href={VOEUX_AVIS_URL}>{VOEUX_AVIS_CTA}</PaintedButton>
          <Text style={relanceSmall}>{VOEUX_AVIS_FREE}</Text>
        </Section>
        <VoeuxScenes title={VOEUX_AVIS_SCENES_TITLE} />
        <Text style={relanceSmall}>{VOEUX_ALSO}</Text>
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
  component: Voeux2027AvisEmail,
  subject: (d: Record<string, any>) => voeuxAvisSubject(d ?? {}),
  displayName: 'Vœux 2027 et avis Trustpilot',
  previewData: { firstName: 'Camille' },
} satisfies TemplateEntry
