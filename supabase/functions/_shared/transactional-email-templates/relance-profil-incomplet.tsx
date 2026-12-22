import * as React from 'npm:react@18.3.1'
import { Body, Container, Heading, Html, Preview, Text, Hr } from 'npm:@react-email/components@0.0.22'
import { BrandedHead } from './_branded-head.tsx'
import { BrandHeader } from './_brand-header.tsx'
import { LegalFooter } from './_legal-footer.tsx'
import type { TemplateEntry } from './registry.ts'
import { helloLine } from '../rel4-copy.ts'
import { INC_AFTER, INC_H1, INC_INTRO, INC_WHY, REL5_ASK, bioExcerpt, incSubject } from '../rel5-copy.ts'
import {
  FichePreview, FoundersSignature, PaintedButton,
  relanceContainer, relanceEyebrow, relanceH1, relanceMain, relanceRule, relanceSmall, relanceText,
} from './_relance-parts.tsx'

// Lot REL5 (22/12/2026) : profil incomplet (J+3). Le membre voit sa propre
// fiche, emplacements vides en pointillés.
const SITE_URL = 'https://guardiens.fr'
const UTM = 'utm_source=email&utm_medium=nurturing&utm_campaign=profil_incomplet'

interface Props { firstName?: string; city?: string | null; avatarUrl?: string | null; bio?: string | null }

const RelanceProfilIncompletEmail = ({ firstName, city, avatarUrl, bio }: Props) => {
  return (
    <Html lang="fr" dir="ltr">
      <BrandedHead />
      <Preview>Une photo et trois lignes, et elle est complète.</Preview>
      <Body style={relanceMain}>
        <Container style={relanceContainer} className="em-container">
          <BrandHeader />
          <Text style={relanceEyebrow}>Votre profil</Text>
          <Heading style={relanceH1}>{INC_H1}</Heading>
          <Text style={relanceText}>{helloLine(firstName)} {INC_INTRO}</Text>
          <FichePreview firstName={firstName} city={city} avatarUrl={avatarUrl} bio={bioExcerpt(bio)} />
          <Text style={relanceText}>{INC_WHY}</Text>
          <PaintedButton href={`${SITE_URL}/profile?section=identite&${UTM}`}>Compléter mon profil</PaintedButton>
          <Text style={relanceSmall}>{INC_AFTER}</Text>
          <Hr style={relanceRule} />
          <Text style={relanceSmall}>{REL5_ASK}</Text>
          <FoundersSignature />
          <LegalFooter
            purpose="la bonne marche de votre compte"
            basis="6.1.f"
            signoff={false}
            extra="Vous recevez ce message en tant que membre de Guardiens. Vos préférences d'email se règlent depuis votre espace personnel."
          />
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: RelanceProfilIncompletEmail,
  subject: (d: Record<string, any>) => incSubject(d ?? {}),
  displayName: 'Relance profil incomplet (J+3)',
  previewData: { firstName: 'Camille', city: 'Annecy' },
} satisfies TemplateEntry
