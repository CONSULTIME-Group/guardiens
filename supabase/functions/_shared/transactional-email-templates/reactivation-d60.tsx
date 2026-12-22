import * as React from 'npm:react@18.3.1'
import { Body, Container, Heading, Html, Preview, Text, Hr, Section } from 'npm:@react-email/components@0.0.22'
import { BrandedHead } from './_branded-head.tsx'
import { BrandHeader } from './_brand-header.tsx'
import { LegalFooter } from './_legal-footer.tsx'
import type { TemplateEntry } from './registry.ts'
import type { NearbySitView } from './_nearby-sits.tsx'
import type { AnnonceCard } from '../nearby-annonces.ts'
import { D60_ASK, PAUSE_LINE, d60Since } from '../rel4-copy.ts'
import {
  EmailArt, FoundersSignature, BrushTitle, PaintedButton, annoncesFromProps, emailImage,
  RELANCE_INK, RELANCE_SERIF, RELANCE_SOFT, RELANCE_TEXT, relanceContainer, relanceMain,
} from './_relance-parts.tsx'

// Lot NUR3 (30/11/2026) : second email de la réactivation (J+60), une
// question des fondateurs ouverte à la réponse, puis les trois portes de
// Guardiens. Deux versions (isOwner, posé par evaluate-journeys).
// Lot REL4 (22/12/2026) : mise en lettre (aquarelle des chaises, question
// mise en avant, portes en lignes), première porte prise dans les annonces.
const SITE_URL = 'https://guardiens.fr'
const UTM = 'utm_source=email&utm_medium=nurturing&utm_campaign=reactivation_d60'

interface Props {
  firstName?: string
  daysSinceLastSeen?: number
  isOwner?: boolean
  annonces?: AnnonceCard[]
  nearbySits?: NearbySitView[]
  primarySitUrl?: string
  nearbySittersLabel?: string | null
}

const Door = ({ href, title, line, image, last }: { href: string; title: string; line: string | null; image?: string | null; last?: boolean }) => (
  <Section style={{ borderTop: '1px solid #EDE7DE', borderBottom: last ? '1px solid #EDE7DE' : undefined, padding: '12px 0' }}>
    <a href={href} style={{ textDecoration: 'none' }}>
      {image ? <img src={image} width="64" height="54" alt="" style={{ float: 'left' as const, borderRadius: '8px', marginRight: '12px' }} /> : null}
      <Text style={{ fontSize: '17px', fontWeight: 600, color: RELANCE_INK, margin: 0, lineHeight: '1.3' }}>{title}</Text>
      {line ? <Text style={{ fontSize: '15px', color: RELANCE_SOFT, margin: '1px 0 0', lineHeight: '1.4' }}>{line}</Text> : null}
    </a>
  </Section>
)

const ReactivationD60Email = ({ firstName, daysSinceLastSeen, isOwner, annonces, nearbySits, nearbySittersLabel }: Props) => {
  const name = (firstName || '').trim()
  const label = typeof nearbySittersLabel === 'string' && nearbySittersLabel.trim() ? nearbySittersLabel.trim() : null
  const first = annoncesFromProps(annonces, nearbySits).find((c) => c.kind === 'garde') ?? null
  const since = `Votre dernière visite sur Guardiens ${d60Since(daysSinceLastSeen)}`
  return (
    <Html lang="fr" dir="ltr">
      <BrandedHead />
      <Preview>
        {isOwner ? 'Votre prochaine annonce part en choisissant les dates.' : 'Ce qui vous ferait revenir sur Guardiens nous intéresse.'}
      </Preview>
      <Body style={relanceMain}>
        <Container style={relanceContainer} className="em-container">
          <BrandHeader />
          <EmailArt name="chaises" />
          <Heading style={letterH1}>{name ? `Bonjour ${name},` : 'Bonjour,'}</Heading>
          {isOwner ? (
            <>
              <Text style={letter}>
                {since}. Votre logement et vos animaux restent enregistrés&nbsp;: votre prochaine annonce part en choisissant les dates.
              </Text>
              {label ? <Text style={letter}>Aujourd'hui, {label}.</Text> : null}
              <Section style={ask}>
                <Text style={askText}>Qu'est-ce qui vous ferait revenir&nbsp;? {D60_ASK}</Text>
              </Section>
              <PaintedButton href={`${SITE_URL}/sits/create?${UTM}`}>Préparer ma prochaine annonce</PaintedButton>
              <BrushTitle>Et entre deux départs</BrushTitle>
              <Door href={`${SITE_URL}/petites-missions?${UTM}`} title="Les coups de main du coin" line="Jardin, potager, courses, trajets" />
              <Door href={`${SITE_URL}/sorties?${UTM}`} title="Les sorties près de chez vous" line="Jeux de société, balades" last />
            </>
          ) : (
            <>
              <Text style={letter}>{since}, et nous aimerions comprendre ce qui vous ferait revenir.</Text>
              <Text style={letter}>
                Des annonces plus proches de chez vous&nbsp;? D'autres dates&nbsp;? Un coup de main ou une sortie dans votre coin&nbsp;?
              </Text>
              <Section style={ask}>
                <Text style={askText}>{D60_ASK}</Text>
              </Section>
              <BrushTitle>En ce moment sur Guardiens</BrushTitle>
              {first ? (
                <Door href={first.url} title={first.title} line={[first.where, first.when].filter(Boolean).join(' · ') || null} image={emailImage(first.imageUrl, 128, 108)} />
              ) : (
                <Door href={`${SITE_URL}/annonces?${UTM}`} title="Les annonces ouvertes" line="Partout en France" />
              )}
              <Door href={`${SITE_URL}/petites-missions?${UTM}`} title="Les coups de main du coin" line="Jardin, potager, courses, trajets" />
              <Door href={`${SITE_URL}/sorties?${UTM}`} title="Les sorties près de chez vous" line="Jeux de société, balades" last />
            </>
          )}
          <Text style={{ ...letter, fontSize: '16px', color: RELANCE_SOFT, margin: '18px 0 14px' }}>{PAUSE_LINE}</Text>
          <FoundersSignature />
          <LegalFooter
            purpose="la réactivation de votre compte"
            basis="6.1.f"
            signoff={false}
            extra="Vous recevez ce message en tant que membre de Guardiens. Vos préférences d'email se règlent depuis votre espace personnel."
          />
        </Container>
      </Body>
    </Html>
  )
}

const letterH1 = { fontFamily: RELANCE_SERIF, fontSize: '28px', fontWeight: 600, color: RELANCE_INK, lineHeight: '1.2', margin: '6px 0 14px' }
const letter = { fontSize: '17px', color: RELANCE_TEXT, lineHeight: '1.6', margin: '0 0 16px' }
const ask = { backgroundColor: '#E6EFE9', borderRadius: '16px', padding: '14px 18px', margin: '0 0 18px' }
const askText = { fontSize: '17px', fontWeight: 600, color: '#235741', lineHeight: '1.5', margin: 0 }

export const template: TemplateEntry = {
  component: ReactivationD60Email,
  subject: (data: Record<string, any>) => {
    const name = typeof data?.firstName === 'string' && data.firstName.trim() ? data.firstName.trim() : null
    return name ? `Une question pour vous, ${name}` : 'Une question pour vous'
  },
  displayName: 'Réactivation à 60 jours, la question des fondateurs',
  previewData: {
    firstName: 'Camille',
    daysSinceLastSeen: 62,
    isOwner: false,
    annonces: [
      { kind: 'garde', title: 'Une présence à la maison, à Annecy', where: 'Annecy · à 12 km de chez vous', when: 'Du 25 janvier au 26 février · 1 chien', imageUrl: 'https://guardiens.fr/email/art/porte.png', url: 'https://guardiens.fr/sits/demo', distanceKm: 12 },
    ],
  },
}
