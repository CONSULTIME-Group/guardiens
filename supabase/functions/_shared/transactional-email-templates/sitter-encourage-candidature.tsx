import * as React from 'npm:react@18.3.1'
import { Body, Container, Heading, Html, Preview, Text, Hr } from 'npm:@react-email/components@0.0.22'
import { BrandedHead } from './_branded-head.tsx'
import { BrandHeader } from './_brand-header.tsx'
import { LegalFooter } from './_legal-footer.tsx'
import type { TemplateEntry } from './registry.ts'
import type { NearbySitView } from './_nearby-sits.tsx'
import type { AnnonceCard } from '../nearby-annonces.ts'
import { J14_H1, J14_INTRO, J14_STEPS, helloLine, j14Preview, j14Subject } from '../rel4-copy.ts'
import {
  AnnonceBig, BrushTitle, FoundersSignature, PaintedButton, StepsCard, annoncesFromProps,
  relanceContainer, relanceEyebrow, relanceH1, relanceLink, relanceMain, relanceSmall, relanceText,
} from './_relance-parts.tsx'

// Lot REL4 (22/12/2026) : gardien au profil prêt, avant sa première candidature (J+14 à
// J+30). Un seul sujet : écrire son premier message. Les trois conseils valent
// pour une garde comme pour un coup de main.
const SITE_URL = 'https://guardiens.fr'
const UTM = 'utm_source=email&utm_medium=nurturing&utm_campaign=gardien_premier_message'

interface Props {
  firstName?: string
  annonces?: AnnonceCard[]
  nearbySits?: NearbySitView[]
  primarySitUrl?: string
}

const SitterEncourageCandidatureEmail = ({ firstName, annonces, nearbySits, primarySitUrl }: Props) => {
  const cards = annoncesFromProps(annonces, nearbySits)
  const first = cards[0] ?? null
  const cta = first?.url || primarySitUrl || `${SITE_URL}/annonces?${UTM}`
  return (
    <Html lang="fr" dir="ltr">
      <BrandedHead />
      <Preview>{j14Preview(cards)}</Preview>
      <Body style={relanceMain}>
        <Container style={relanceContainer} className="em-container">
          <BrandHeader />
          <Text style={relanceEyebrow}>Votre première réponse</Text>
          <Heading style={relanceH1}>{J14_H1}</Heading>
          <Text style={relanceText}>{helloLine(firstName)} {J14_INTRO}</Text>
          <StepsCard steps={[...J14_STEPS]} />
          {first ? (
            <>
              <BrushTitle>Une annonce pour commencer</BrushTitle>
              <AnnonceBig card={first} />
            </>
          ) : null}
          <PaintedButton href={cta}>{first ? "Voir l'annonce" : 'Voir les annonces'}</PaintedButton>
          {first ? (
            <Text style={relanceSmall}><a href={`${SITE_URL}/annonces?${UTM}`} style={relanceLink}>Voir toutes les annonces</a></Text>
          ) : null}
          <Text style={relanceSmall}>La réponse arrive dans votre messagerie.</Text>
          <FoundersSignature />
          <LegalFooter
            purpose="l'accompagnement de votre activation"
            basis="6.1.f"
            signoff={false}
            extra="Vous recevez ce message en tant que membre de Guardiens. Vos préférences d'email se règlent depuis votre espace personnel."
          />
        </Container>
      </Body>
    </Html>
  )
}

const DEMO_ANNONCES: AnnonceCard[] = [
  { kind: 'garde', title: 'Une présence à la maison, à Annecy', where: 'Annecy · à 12 km de chez vous', when: 'Du 25 janvier au 26 février · 1 chien', imageUrl: 'https://guardiens.fr/email/art/porte.png', url: 'https://guardiens.fr/sits/demo', distanceKm: 12 },
  { kind: 'coup-de-main', title: 'Rempoter deux monsteras', where: 'Annecy · à 4 km de chez vous', when: null, imageUrl: null, url: 'https://guardiens.fr/petites-missions/demo', distanceKm: 4 },
  { kind: 'balade', title: 'Où promener un chien à Annecy', where: 'Le guide des balades de votre ville', when: null, imageUrl: null, url: 'https://guardiens.fr/guides/annecy', distanceKm: null },
]

export const template: TemplateEntry = {
  component: SitterEncourageCandidatureEmail,
  subject: (d: Record<string, any>) => j14Subject(d ?? {}),
  displayName: 'Premier message du gardien (J+14)',
  previewData: { firstName: 'Camille', annonces: DEMO_ANNONCES },
}
