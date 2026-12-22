import * as React from 'npm:react@18.3.1'
import { Body, Container, Heading, Html, Preview, Text, Hr } from 'npm:@react-email/components@0.0.22'
import { BrandedHead } from './_branded-head.tsx'
import { BrandHeader } from './_brand-header.tsx'
import { LegalFooter } from './_legal-footer.tsx'
import type { TemplateEntry } from './registry.ts'
import { helloLine } from '../rel4-copy.ts'
import { GALLERY_GOOGLE, GALLERY_H1, GALLERY_IDEAS, GALLERY_INTRO, REL5_ASK, bioExcerpt, gallerySubject } from '../rel5-copy.ts'
import {
  FichePreview, FoundersSignature, PaintedButton,
  relanceContainer, relanceEyebrow, relanceH1, relanceMain, relanceRule, relanceSmall, relanceText,
} from './_relance-parts.tsx'

// Lot REL5 (22/12/2026) : galerie vide d'un gardien dont la présentation est
// écrite. L'intérêt du membre d'abord (un propriétaire l'imagine chez lui),
// la recherche Google ensuite (règle d'indexabilité des fiches gardien).
const SITE_URL = 'https://guardiens.fr'
const UTM = 'utm_source=email&utm_medium=nurturing&utm_campaign=galerie'

interface Props { firstName?: string; city?: string | null; avatarUrl?: string | null; bio?: string | null }

const NudgeSitterGalleryPhotoEmail = ({ firstName, city, avatarUrl, bio }: Props) => {
  return (
    <Html lang="fr" dir="ltr">
      <BrandedHead />
      <Preview>Une photo dans votre galerie, et un propriétaire vous imagine chez lui.</Preview>
      <Body style={relanceMain}>
        <Container style={relanceContainer} className="em-container">
          <BrandHeader />
          <Text style={relanceEyebrow}>Votre galerie</Text>
          <Heading style={relanceH1}>{GALLERY_H1}</Heading>
          <Text style={relanceText}>{helloLine(firstName)} {GALLERY_INTRO}</Text>
          <FichePreview firstName={firstName} city={city} avatarUrl={avatarUrl} bio={bioExcerpt(bio)} gallery={GALLERY_IDEAS} />
          <PaintedButton href={`${SITE_URL}/profile?section=galerie&${UTM}`}>Ajouter une photo</PaintedButton>
          <Text style={relanceSmall}>{GALLERY_GOOGLE}</Text>
          <Hr style={relanceRule} />
          <Text style={relanceSmall}>{REL5_ASK}</Text>
          <FoundersSignature />
          <LegalFooter
            purpose="la visibilité de votre profil gardien"
            basis="6.1.f"
            signoff={false}
            extra="Vous recevez ce message parce que votre profil gardien porte déjà un texte de présentation et attend une photo. Vos préférences d'email se règlent depuis votre espace personnel."
          />
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: NudgeSitterGalleryPhotoEmail,
  subject: (d: Record<string, any>) => gallerySubject(d ?? {}),
  displayName: 'Galerie vide (gardien)',
  previewData: { firstName: 'Camille', city: 'Annecy', avatarUrl: 'https://guardiens.fr/email/exemple-nadia.jpg', bio: "Retraitée, j'ai toujours vécu avec des chats. Disponible en semaine, à Annecy et autour du lac." },
} satisfies TemplateEntry
