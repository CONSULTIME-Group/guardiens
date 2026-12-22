import * as React from 'npm:react@18.3.1'
import { Body, Container, Heading, Html, Preview, Text, Hr } from 'npm:@react-email/components@0.0.22'
import { BrandedHead } from './_branded-head.tsx'
import { BrandHeader } from './_brand-header.tsx'
import { LegalFooter } from './_legal-footer.tsx'
import type { TemplateEntry } from './registry.ts'
import { helloLine } from '../rel4-copy.ts'
import type { AnnonceCard } from '../nearby-annonces.ts'
import { CP_H1, cpCountLine, cpIntro, cpSubject } from '../rel5-copy.ts'
import {
  AnnonceList, BrushTitle, FoundersSignature, PaintedButton,
  relanceContainer, relanceEyebrow, relanceH1, relanceMain, relanceRule, relanceSmall, relanceText,
} from './_relance-parts.tsx'

// Lot REL5 (22/12/2026) : code postal manquant (trois envois au plus, un
// texte par envoi). Le bouton d'abord, puis deux annonces récentes et le
// compte réel des annonces ouvertes.
interface RelanceCpProps {
  prenom?: string
  cta_url?: string
  /** Rang de la relance, de 1 à 3 : choisit l'introduction. */
  rang?: number
  /** Nombre de gardes ouvertes en France. */
  open_sits_count?: number
  /** Nombre de coups de main ouverts en France. */
  open_missions_count?: number
  /** Conservé pour la compatibilité des appels. */
  open_sits_zone?: string
  /** Deux annonces récentes, distance omise (le membre attend son secteur). */
  annonces?: AnnonceCard[]
  /** Lien profond authentifié, prioritaire sur cta_url quand il est présent. */
  deepLinkUrl?: string
}

const RelanceCpManquantEmail = ({ prenom, cta_url, rang, open_sits_count, open_missions_count, annonces, deepLinkUrl }: RelanceCpProps) => {
  const link = deepLinkUrl || cta_url || 'https://guardiens.fr/mon-secteur'
  const cards = (Array.isArray(annonces) ? annonces : []).slice(0, 2)
  const countLine = cpCountLine(open_sits_count, open_missions_count)
  return (
    <Html lang="fr" dir="ltr">
      <BrandedHead />
      <Preview>Un seul champ à remplir.</Preview>
      <Body style={relanceMain}>
        <Container style={relanceContainer} className="em-container">
          <BrandHeader />
          <Text style={relanceEyebrow}>Votre secteur</Text>
          <Heading style={relanceH1}>{CP_H1}</Heading>
          <Text style={relanceText}>{helloLine(prenom)} {cpIntro(rang)}</Text>
          <PaintedButton href={link}>Indiquer mon code postal</PaintedButton>
          <Text style={relanceSmall}>Un seul champ à remplir, depuis votre téléphone.</Text>
          {cards.length > 0 ? (
            <>
              <BrushTitle>En ce moment en France</BrushTitle>
              <AnnonceList cards={cards} compact />
            </>
          ) : null}
          {countLine ? <Text style={relanceSmall}>{countLine}</Text> : null}
          <Hr style={relanceRule} />
          <Text style={relanceSmall}>Ces rappels s'arrêtent d'un clic, avec le lien en bas de ce message.</Text>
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
  component: RelanceCpManquantEmail,
  subject: (d: Record<string, any>) => cpSubject(d ?? {}),
  displayName: 'Relance code postal manquant',
  previewData: {
    prenom: 'Camille',
    cta_url: 'https://guardiens.fr/mon-secteur',
    rang: 1,
    open_sits_count: 25,
    open_missions_count: 5,
    annonces: [
      { kind: 'garde', title: 'Une présence à la maison, à Annecy', where: 'Annecy', when: 'Du 25 janvier au 26 février · 1 chien', imageUrl: 'https://guardiens.fr/email/art/porte.png', url: 'https://guardiens.fr/sits/demo', distanceKm: null },
    ],
  },
} satisfies TemplateEntry
