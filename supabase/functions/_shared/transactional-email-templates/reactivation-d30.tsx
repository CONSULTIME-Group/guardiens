import * as React from 'npm:react@19.3.1'
import { Body, Container, Heading, Html, Preview, Text, Hr } from 'npm:@react-email/components@0.0.22'
import { BrandedHead } from './_branded-head.tsx'
import { BrandHeader } from './_brand-header.tsx'
import { LegalFooter } from './_legal-footer.tsx'
import type { TemplateEntry } from './registry.ts'
import type { NearbySitView } from './_nearby-sits.tsx'
import type { AnnonceCard } from '../nearby-annonces.ts'
import { nearbyOthersLine } from '../rel2-copy.ts'
import { D30_OWNER_INTRO, PAUSE_LINE, d30Copy, d30Subject, helloLine } from '../rel4-copy.ts'
import type { OwnerTopSitter } from './owner-no-sit-j3.tsx'
import {
  AnnonceList, FoundersSignature, NearbyFaces, PaintedButton, annoncesFromProps,
  relanceContainer, relanceEyebrow, relanceH1, relanceLink, relanceMain, relanceRule, relanceSmall, relanceText,
  type RelanceFace,
} from './_relance-parts.tsx'

// Lot NUR1 bloc B (08/11/2026) : deux versions selon le rôle du destinataire
// (isOwner, posé par evaluate-journeys).
// Lot REL4 (22/12/2026) : gardien, « N nouvelles annonces depuis votre
// passage » (newCount, compté à l'envoi) et liste mélangée ; propriétaire,
// « Une absence en vue ? » avec les visages des gardiens à proximité.
const SITE_URL = 'https://guardiens.fr'
const UTM = 'utm_source=email&utm_medium=nurturing&utm_campaign=reactivation_d30'

interface Props {
  firstName?: string
  daysSinceLastSeen?: number
  isOwner?: boolean
  annonces?: AnnonceCard[]
  nearbySits?: NearbySitView[]
  primarySitUrl?: string
  /** Annonces déposées depuis la dernière visite du membre. */
  newCount?: number
  nearbySittersLabel?: string | null
  nearby_sitters_count?: number
  top_3_sitters?: OwnerTopSitter[]
}

const ReactivationD30Email = ({
  firstName, isOwner, annonces, nearbySits, primarySitUrl, newCount, nearbySittersLabel, nearby_sitters_count, top_3_sitters,
}: Props) => {
  const legal = (
    <LegalFooter
      purpose="la réactivation de votre compte"
      basis="6.1.f"
      signoff={false}
      extra="Vous recevez ce message en tant que membre de Guardiens. Vos préférences d'email se règlent depuis votre espace personnel."
    />
  )
  if (isOwner) {
    const label = typeof nearbySittersLabel === 'string' && nearbySittersLabel.trim() ? nearbySittersLabel.trim() : null
    const faces = (label && Array.isArray(top_3_sitters) ? top_3_sitters : [])
      .filter((s) => s && s.avatar_url && (s.first_name || '').trim())
      .slice(0, 3)
      .map((s, i) => ({
        id: String(s.id ?? i), first_name: (s.first_name || '').trim(), avatar_url: s.avatar_url || undefined,
        distance_km: typeof s.distance_km === 'number' ? Math.round(s.distance_km) : 0, url: s.url || undefined,
      })) as RelanceFace[]
    const count = typeof nearby_sitters_count === 'number' ? Math.floor(nearby_sitters_count) : 0
    return (
      <Html lang="fr" dir="ltr">
        <BrandedHead />
        <Preview>{label ? `${label}.` : 'Votre prochaine absence se prépare depuis votre compte.'}</Preview>
        <Body style={relanceMain}>
          <Container style={relanceContainer} className="em-container">
            <BrandHeader />
            <Text style={relanceEyebrow}>Vos prochaines dates</Text>
            <Heading style={relanceH1}>Une absence en vue&nbsp;?</Heading>
            <Text style={relanceText}>{helloLine(firstName)} {D30_OWNER_INTRO}</Text>
            <NearbyFaces faces={faces} others={faces.length > 0 ? nearbyOthersLine(count, faces.length, label) : null} />
            {label && faces.length === 0 ? <Text style={relanceText}>Aujourd'hui, {label}.</Text> : null}
            <PaintedButton href={`${SITE_URL}/sits/create?${UTM}`}>Préparer ma prochaine annonce</PaintedButton>
            <Text style={relanceSmall}><a href={`${SITE_URL}/sits?${UTM}`} style={relanceLink}>Retrouver mes annonces</a></Text>
            <Hr style={relanceRule} />
            <Text style={relanceSmall}>
              Vous restez chez vous&nbsp;?{' '}
              <a href={`${SITE_URL}/petites-missions?${UTM}`} style={relanceLink}>Demandez un coup de main</a> ou{' '}
              <a href={`${SITE_URL}/sorties?${UTM}`} style={relanceLink}>proposez une sortie</a> près de chez vous.
            </Text>
            <Text style={relanceSmall}>{PAUSE_LINE}</Text>
            <FoundersSignature />
            {legal}
          </Container>
        </Body>
      </Html>
    )
  }

  const cards = annoncesFromProps(annonces, nearbySits)
  const copy = d30Copy({ newCount, annonces: cards })
  const cta = cards[0]?.url || primarySitUrl || `${SITE_URL}/annonces?${UTM}`
  return (
    <Html lang="fr" dir="ltr">
      <BrandedHead />
      <Preview>{cards.length > 0 ? 'Les annonces ouvertes les plus proches de chez vous.' : 'Les annonces ouvertes vous attendent sur Guardiens.'}</Preview>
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
          <Text style={relanceSmall}>
            Vos disponibilités à jour aident les propriétaires à penser à vous&nbsp;:{' '}
            <a href={`${SITE_URL}/profile?focus=availability&${UTM}`} style={relanceLink}>les mettre à jour</a>.
          </Text>
          <Hr style={relanceRule} />
          <Text style={relanceSmall}>{PAUSE_LINE}</Text>
          <FoundersSignature />
          {legal}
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
  component: ReactivationD30Email,
  subject: (d: Record<string, any>) => d30Subject(d ?? {}),
  displayName: 'Réactivation à 30 jours d\'inactivité',
  previewData: { firstName: 'Camille', daysSinceLastSeen: 32, isOwner: false, annonces: DEMO_ANNONCES, newCount: 4 },
}
