import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Heading, Html, Img, Preview, Text, Button, Section,
} from 'npm:@react-email/components@0.0.22'
import { BrandedHead } from './_branded-head.tsx'
import { BrandHeader } from './_brand-header.tsx'
import { LegalFooter } from './_legal-footer.tsx'
import type { TemplateEntry } from './registry.ts'

// Lot NUR3 (30/11/2026) : séquence « Entraide et sorties », email 2 (J+35).
// Maquette Claude Design validée le 30/11/2026. Variante A : la sortie ouverte
// la plus proche à moins de 30 km (local-discovery.ts) ; variante B :
// invitation à proposer la première sortie du coin.

const SITE_URL = 'https://guardiens.fr'
const UTM = 'utm_source=email&utm_medium=nurturing&utm_campaign=entraide_sorties'
const BANNER = `${SITE_URL}/og/og-sorties.jpg`

export interface OutingCardView {
  id: string
  title: string
  city?: string | null
  distanceKm?: number | null
  when?: string | null
  organizerFirstName?: string | null
  placesLeft?: number | null
  url: string
}

interface Props {
  firstName?: string
  nearbyOuting?: OutingCardView | null
}

export function placesLine(n?: number | null): string | null {
  if (typeof n !== 'number' || !Number.isFinite(n) || n <= 0) return null
  return n === 1 ? 'Il reste 1 place' : `Il reste ${n} places`
}

const DiscoverSortiesEmail = ({ firstName, nearbyOuting }: Props) => {
  const o = nearbyOuting && typeof nearbyOuting === 'object' ? nearbyOuting : null
  const hello = `Bonjour${firstName ? ` ${firstName}` : ''},`
  const where = o?.city ? (typeof o.distanceKm === 'number' ? `${o.city}, à ${o.distanceKm} km` : o.city) : null
  return (
    <Html lang="fr" dir="ltr">
      <BrandedHead />
      <Preview>Une partie de cartes, une balade, un pique-nique : vous choisissez, Guardiens prévient les membres du coin.</Preview>
      <Body style={main}>
        <Container style={container} className="em-container">
          <BrandHeader />
          <Img src={BANNER} alt="Aquarelle : une partie de cartes entre membres" width="560" style={banner} />
          <Heading style={h1} className="em-h1">Une partie de cartes, une balade, un café</Heading>
          <Text style={text} className="em-text">{hello}</Text>
          <Text style={text} className="em-text">
            Les sorties Guardiens réunissent quelques membres du coin autour d'un moment simple.
            L'organisateur choisit le lieu, la date et le nombre de places, et Guardiens envoie
            l'invitation aux membres proches. Chacun s'inscrit, et la sortie est gratuite entre membres.
          </Text>

          {o ? (
            <Section style={card}>
              <Text style={cardTitle}>{o.title}</Text>
              {[where, o.when].filter(Boolean).length > 0 ? (
                <Text style={cardLine}>{[where, o.when].filter(Boolean).join(' · ')}</Text>
              ) : null}
              {[o.organizerFirstName ? `Proposée par ${o.organizerFirstName}` : null, placesLine(o.placesLeft)].filter(Boolean).length > 0 ? (
                <Text style={cardLine}>
                  {[o.organizerFirstName ? `Proposée par ${o.organizerFirstName}` : null, placesLine(o.placesLeft)].filter(Boolean).join(' · ')}
                </Text>
              ) : null}
              <Text style={cardLink}><a href={o.url} style={link}>Je m'inscris</a></Text>
            </Section>
          ) : (
            <Section style={box}>
              <Text style={boxTitle}>Près de chez vous, la première sortie vous attend</Text>
              <Text style={cardLine}>Un jour, un lieu, quelques places : vous proposez, et les membres du coin reçoivent l'invitation.</Text>
            </Section>
          )}

          <Section style={ctaSection} className="em-cta">
            <Button style={button} className="em-btn" href={`${SITE_URL}/sorties/proposer?${UTM}`}>
              Proposer une sortie
            </Button>
            <Text style={secondary}>
              <a href={`${SITE_URL}/sorties?${UTM}`} style={link}>Voir les sorties</a>
            </Text>
          </Section>

          <Section style={tip}>
            <Text style={tipText}>
              Pour une soirée jeux : feuilles de score à imprimer pour la belote, le Uno et le rami.{' '}
              <a href={`${SITE_URL}/ressources?univers=jeux&${UTM}`} style={linkStrong}>Télécharger les feuilles</a>
            </Text>
          </Section>

          <Text style={sig}>Elisa et Jérémie</Text>
          <LegalFooter
            purpose="la découverte des sorties sur votre compte"
            basis="6.1.f"
            signoff={false}
            extra="Vous recevez ce message en tant que membre de Guardiens. Vos préférences d'email se règlent depuis votre espace personnel."
          />
        </Container>
      </Body>
    </Html>
  )
}

const main = { backgroundColor: '#ffffff', fontFamily: "'Outfit', Arial, sans-serif" }
const container = { padding: '24px 28px', maxWidth: '560px', margin: '0 auto' }
const banner = { width: '100%', height: 'auto', borderRadius: '10px', display: 'block', margin: '8px 0 20px' }
const h1 = { fontSize: '22px', fontWeight: 'bold' as const, color: '#2C6D50', margin: '0 0 16px' }
const text = { fontSize: '15px', color: '#524E47', lineHeight: '1.6', margin: '0 0 16px' }
const box = { border: '1px solid #E5E0D8', borderRadius: '10px', padding: '14px 16px', margin: '8px 0 20px' }
const boxTitle = { fontSize: '15px', fontWeight: '600' as const, color: '#3B352B', margin: '0 0 8px' }
const card = { backgroundColor: '#F8F6F1', borderRadius: '10px', padding: '12px 14px', margin: '8px 0 20px' }
const cardTitle = { fontSize: '15px', fontWeight: '600' as const, color: '#3B352B', margin: '0 0 4px' }
const cardLine = { fontSize: '13px', color: '#6B655C', lineHeight: '20px', margin: '0 0 2px' }
const cardLink = { fontSize: '14px', fontWeight: '600' as const, margin: '8px 0 0' }
const ctaSection = { textAlign: 'center' as const, margin: '24px 0 8px' }
const button = {
  backgroundColor: '#2C6D50', color: '#ffffff', padding: '14px 28px', borderRadius: '8px',
  fontSize: '15px', fontWeight: '600' as const, textDecoration: 'none', display: 'inline-block',
}
const secondary = { fontSize: '14px', margin: '14px 0 0', textAlign: 'center' as const }
const tip = { backgroundColor: '#F7F2EA', borderRadius: '10px', padding: '12px 14px', margin: '16px 0' }
const tipText = { fontSize: '13px', color: '#6B655C', lineHeight: '20px', margin: 0 }
const link = { color: '#2C6D50', textDecoration: 'underline' }
const linkStrong = { color: '#2C6D50', textDecoration: 'underline', fontWeight: '600' as const }
const sig = { fontSize: '14px', color: '#524E47', fontStyle: 'italic' as const, margin: '8px 0 0' }

export const template: TemplateEntry = {
  component: DiscoverSortiesEmail,
  subject: (d: Record<string, any>) => {
    const o = d?.nearbyOuting
    if (o?.title && o?.city) {
      const places = placesLine(o.placesLeft)
      return places ? `${o.title} à ${o.city} : ${places.charAt(0).toLowerCase()}${places.slice(1)}` : `${o.title} à ${o.city}`
    }
    return 'Et si la première sortie du coin venait de vous ?'
  },
  displayName: 'Entraide et sorties, email 2 : une sortie près de chez vous (J+35)',
  previewData: {
    firstName: 'Camille',
    nearbyOuting: null,
  },
}
