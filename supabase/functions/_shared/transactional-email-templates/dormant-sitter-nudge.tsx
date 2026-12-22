import * as React from 'npm:react@18.3.1'
import { Body, Container, Heading, Html, Preview, Text, Hr } from 'npm:@react-email/components@0.0.22'
import { BrandedHead } from './_branded-head.tsx'
import { BrandHeader } from './_brand-header.tsx'
import { LegalFooter } from './_legal-footer.tsx'
import type { TemplateEntry } from './registry.ts'
import type { NearbySitView } from './_nearby-sits.tsx'
import type { AnnonceCard } from '../nearby-annonces.ts'
import { dormantCopy, dormantSubject, helloLine } from '../rel4-copy.ts'
import {
  AnnonceList, FoundersSignature, PaintedButton, annoncesFromProps,
  relanceContainer, relanceEyebrow, relanceH1, relanceLink, relanceMain, relanceRule, relanceSmall, relanceText,
} from './_relance-parts.tsx'

// Lot REL4 (22/12/2026) : relance du lundi d'un gardien inscrit depuis
// 30 jours, avant sa première candidature (trois envois au plus). Le texte change à
// chaque envoi (sendNumber), « nouvelles annonces » s'écrit seulement quand
// newCount en compte.
const SITE_URL = 'https://guardiens.fr'
const UTM = 'utm_source=email&utm_medium=email&utm_campaign=dormant_sitter'

interface Props {
  firstName?: string
  days?: number
  annonces?: AnnonceCard[]
  nearbySits?: NearbySitView[]
  primarySitUrl?: string
  /** Annonces déposées depuis 14 jours (cadence de la relance). */
  newCount?: number
  /** Rang de l'envoi pour ce gardien : 1, 2 ou 3. */
  sendNumber?: number
}

const DormantSitterNudgeEmail = ({ firstName, annonces, nearbySits, primarySitUrl, newCount, sendNumber }: Props) => {
  const cards = annoncesFromProps(annonces, nearbySits)
  const copy = dormantCopy({ newCount, sendNumber })
  const cta = cards[0]?.url || primarySitUrl || `${SITE_URL}/annonces?${UTM}`
  return (
    <Html lang="fr" dir="ltr">
      <BrandedHead />
      <Preview>Nous avons pensé à vous.</Preview>
      <Body style={relanceMain}>
        <Container style={relanceContainer} className="em-container">
          <BrandHeader />
          <Text style={relanceEyebrow}>{copy.eyebrow}</Text>
          <Heading style={relanceH1}>{copy.h1}</Heading>
          <Text style={relanceText}>{helloLine(firstName)} {copy.intro}</Text>
          <AnnonceList cards={cards} />
          <PaintedButton href={cta}>{cards.length > 0 ? "Voir l'annonce" : 'Voir les annonces'}</PaintedButton>
          {cards.length > 0 ? (
            <Text style={relanceSmall}><a href={`${SITE_URL}/annonces?${UTM}`} style={relanceLink}>Voir toutes les annonces</a></Text>
          ) : null}
          <Text style={relanceSmall}>Une annonce vous plaît&nbsp;? Un message suffit pour vous présenter.</Text>
          <Hr style={relanceRule} />
          <Text style={relanceSmall}>
            Pour les suivantes, vos alertes vous préviennent dès qu'une annonce arrive&nbsp;:{' '}
            <a href={`${SITE_URL}/settings?section=alerts&${UTM}`} style={relanceLink}>régler mes alertes</a>.
          </Text>
          <FoundersSignature />
          <LegalFooter
            purpose="l'accompagnement des gardiens inscrits"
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

export const template = {
  component: DormantSitterNudgeEmail,
  subject: (d: Record<string, any>) => dormantSubject({ ...d, annonces: annoncesFromProps(d?.annonces, d?.nearbySits) }),
  displayName: 'Relance du lundi du gardien',
  previewData: { firstName: 'Camille', days: 34, annonces: DEMO_ANNONCES, newCount: 3, sendNumber: 1 },
} satisfies TemplateEntry
