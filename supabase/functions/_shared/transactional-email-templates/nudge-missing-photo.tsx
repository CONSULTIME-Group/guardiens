import * as React from 'npm:react@19.3.1'
import { Body, Container, Heading, Html, Preview, Text, Hr } from 'npm:@react-email/components@0.0.22'
import { BrandedHead } from './_branded-head.tsx'
import { BrandHeader } from './_brand-header.tsx'
import { LegalFooter } from './_legal-footer.tsx'
import type { TemplateEntry } from './registry.ts'
import { helloLine } from '../rel4-copy.ts'
import { PHOTO_H1, PHOTO_TIPS, REL5_ASK, bioExcerpt, photoIntro, photoSubject } from '../rel5-copy.ts'
import {
  FichePreview, FoundersSignature, PaintedButton, TipsList,
  relanceContainer, relanceEyebrow, relanceH1, relanceMain, relanceRule, relanceSmall, relanceText,
} from './_relance-parts.tsx'

// Lot REL5 (22/12/2026) : photo de profil manquante. Le membre voit sa fiche
// avec l'emplacement de la photo en pointillés, puis trois conseils.
const SITE_URL = 'https://guardiens.fr'
const UTM = 'utm_source=email&utm_medium=nurturing&utm_campaign=photo_profil'

interface Props { firstName?: string; city?: string | null; bio?: string | null }

const NudgeMissingPhotoEmail = ({ firstName, city, bio }: Props) => {
  const excerpt = bioExcerpt(bio)
  return (
    <Html lang="fr" dir="ltr">
      <BrandedHead />
      <Preview>{excerpt ? 'Votre présentation est en ligne, il manque votre photo.' : 'Il manque votre photo sur votre fiche.'}</Preview>
      <Body style={relanceMain}>
        <Container style={relanceContainer} className="em-container">
          <BrandHeader />
          <Text style={relanceEyebrow}>Votre photo</Text>
          <Heading style={relanceH1}>{PHOTO_H1}</Heading>
          <Text style={relanceText}>{helloLine(firstName)} {photoIntro(!!excerpt)}</Text>
          <FichePreview firstName={firstName} city={city} bio={excerpt} />
          <PaintedButton href={`${SITE_URL}/profile?${UTM}`}>Ajouter ma photo</PaintedButton>
          <TipsList tips={PHOTO_TIPS} />
          <Hr style={relanceRule} />
          <Text style={relanceSmall}>{REL5_ASK}</Text>
          <FoundersSignature />
          <LegalFooter
            purpose="l'accompagnement de votre activation en tant que gardien"
            basis="6.1.f"
            signoff={false}
            extra="Vous recevez ce message parce que votre profil gardien attend sa photo. Vos préférences d'email se règlent depuis votre espace personnel."
          />
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: NudgeMissingPhotoEmail,
  subject: (d: Record<string, any>) => photoSubject(d ?? {}),
  displayName: 'Photo de profil manquante (gardien)',
  previewData: { firstName: 'Camille', city: 'Annecy', bio: "Retraitée, j'ai toujours vécu avec des chats. Disponible en semaine, à Annecy et autour du lac." },
} satisfies TemplateEntry
