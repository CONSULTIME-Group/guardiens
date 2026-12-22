import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Heading, Html, Preview, Text,
} from 'npm:@react-email/components@0.0.22'
import { BrandedHead } from './_branded-head.tsx'
import { BrandHeader } from './_brand-header.tsx'
import { LegalFooter } from './_legal-footer.tsx'
import type { TemplateEntry } from './registry.ts'
import { onboardingJ1Subject } from '../onboarding-j1-subject.ts'
import { annoncesAreNear, type AnnonceCard } from '../nearby-annonces.ts'
import { J1_SITTER_H1, J1_SITTER_INTRO, J1_SITTER_PREVIEW, J1_SITTER_STEPS } from '../rel4-copy.ts'
import {
  AlsoNearby, AnnonceList, BrushTitle, EmailArt, FoundersSignature, PaintedButton, StepsCard,
  relanceContainer, relanceEyebrow, relanceH1, relanceMain, relanceSmall, relanceText,
} from './_relance-parts.tsx'

/** Lot REL3 : les trois étapes de la première annonce. */
export const OWNER_STEPS = [
  { title: 'Vos dates', line: 'Le jour du départ et celui du retour.' },
  { title: 'Votre logement et vos animaux', line: 'Quelques lignes suffisent.' },
  { title: 'Une photo', line: 'Prise au téléphone, de chez vous.' },
]

const SITE_NAME = 'Guardiens'
const SITE_URL = 'https://guardiens.fr'

interface TopSitter {
  first_name?: string | null
  city?: string | null
  avatar_url?: string | null
  affinity_score?: number | null
  distance_km?: number | null
}

interface OnboardingJ1Props {
  firstName?: string
  /** true = propriétaire, false/undefined = gardien */
  isOwner?: boolean
  /** ville du destinataire (owner) */
  city?: string | null
  /** nombre de gardiens à moins de 50 km (owner-nearby.ts) */
  nearbySittersCount?: number | null
  /** libellé « N gardiens à moins de 50 km de {commune} » (owner-nearby.ts) */
  nearbySittersLabel?: string | null
  /** top 3 gardiens compatibles (owner only) */
  topSitters?: TopSitter[]
  /** cartes gardiens transmises par evaluate-journeys (owner-nearby.ts, lot NUR2) */
  top_3_sitters?: TopSitter[]
  /** Lot REL4 : annonces du moment montrées au gardien (nearby-annonces.ts). */
  annonces?: AnnonceCard[]
}

const utm = 'utm_source=email&utm_campaign=onboarding_j1&utm_medium=lifecycle'

const OnboardingJ1Email = ({
  firstName,
  isOwner,
  nearbySittersCount,
  nearbySittersLabel,
  annonces,
}: OnboardingJ1Props) => {
  const name = firstName || ''
  const nearbyLabel = typeof nearbySittersLabel === 'string' && nearbySittersLabel.trim() ? nearbySittersLabel.trim() : null

  if (isOwner) {
    const count = typeof nearbySittersCount === 'number' ? Math.floor(nearbySittersCount) : 0
    return (
      <Html lang="fr" dir="ltr">
        <BrandedHead />
        <Preview>Garde de maison, coups de main, sorties : tout commence ici.</Preview>
        <Body style={relanceMain}>
          <Container style={relanceContainer} className="em-container">
            <BrandHeader />
            <EmailArt name="arrivee" />
            <Text style={relanceEyebrow}>{name ? `Bienvenue, ${name}` : 'Bienvenue sur Guardiens'}</Text>
            <Heading style={relanceH1}>Près de chez vous, il y a toujours quelqu'un</Heading>
            <Text style={relanceText}>
              Pour garder la maison et les animaux quand vous partez
              {nearbyLabel && count > 0 ? `\u00a0: ${nearbyLabel}.` : '.'}{' '}
              Votre première annonce tient en trois étapes.
            </Text>
            <StepsCard steps={OWNER_STEPS} />
            <PaintedButton href={`${SITE_URL}/sits/create?${utm}`}>Publier mon annonce</PaintedButton>
            <Text style={relanceSmall}>
              Décrivez votre absence en une phrase&nbsp;: Alma, votre assistante, prépare l'annonce avec vous.
            </Text>
            <AlsoNearby utm={utm} />
            <Text style={relanceSmall}>Guardiens est gratuit.</Text>
            <FoundersSignature />
            <LegalFooter purpose="la bonne marche de votre compte" basis="6.1.f" signoff={false} />
          </Container>
        </Body>
      </Html>
    )
  }

  // Lot REL4 (22/12/2026) : bienvenue du gardien. Le profil en trois étapes,
  // puis les annonces du moment (garde, coup de main, sortie ou balade).
  const cards = (Array.isArray(annonces) ? annonces : []).slice(0, 3)
  return (
    <Html lang="fr" dir="ltr">
      <BrandedHead />
      <Preview>{J1_SITTER_PREVIEW}</Preview>
      <Body style={relanceMain}>
        <Container style={relanceContainer} className="em-container">
          <BrandHeader />
          <EmailArt name="arrivee" />
          <Text style={relanceEyebrow}>{name ? `Bienvenue, ${name}` : 'Bienvenue'}</Text>
          <Heading style={relanceH1}>{J1_SITTER_H1}</Heading>
          <Text style={relanceText}>{J1_SITTER_INTRO}</Text>
          <StepsCard steps={[...J1_SITTER_STEPS]} />
          <PaintedButton href={`${SITE_URL}/profile?${utm}`}>Compléter mon profil</PaintedButton>
          {cards.length > 0 ? (
            <>
              <BrushTitle>{annoncesAreNear(cards) ? 'En ce moment, près de chez vous' : 'En ce moment sur Guardiens'}</BrushTitle>
              <AnnonceList cards={cards} compact />
            </>
          ) : (
            <AlsoNearby utm={utm} />
          )}
          <Text style={relanceSmall}>Guardiens est gratuit.</Text>
          <FoundersSignature />
          <LegalFooter purpose="la bonne marche de votre compte" basis="6.1.f" signoff={false} />
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: OnboardingJ1Email,
  subject: (data: Record<string, any>) => onboardingJ1Subject(data),
  displayName: 'Onboarding J+1',
  previewData: {
    firstName: 'Marie',
    isOwner: true,
    city: 'Lyon',
    nearbySittersCount: 12,
    nearbySittersLabel: '12 gardiens à moins de 50 km de Lyon',
    topSitters: [
      { first_name: 'Camille', city: 'Villeurbanne', affinity_score: 82, distance_km: 4.2, avatar_url: null },
      { first_name: 'Léa', city: 'Lyon 3e', affinity_score: 78, distance_km: 6.1, avatar_url: null },
      { first_name: 'Thomas', city: 'Caluire', affinity_score: 71, distance_km: 8.5, avatar_url: null },
    ],
  },
} satisfies TemplateEntry
