import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Heading, Html, Preview, Text, Button, Section,
} from 'npm:@react-email/components@0.0.22'
import { BrandedHead } from './_branded-head.tsx'
import { BrandHeader } from './_brand-header.tsx'
import { LegalFooter } from './_legal-footer.tsx'
import type { NearbySitView } from './_nearby-sits.tsx'
import type { TemplateEntry } from './registry.ts'

// Lot NUR3 (30/11/2026) : second email de la réactivation (J+60), à la place
// du J+30 renvoyé à l'identique. Maquette Claude Design validée le 30/11/2026.
// Une question des fondateurs, ouverte à la réponse, puis les trois portes de
// Guardiens : garde, entraide, sorties. Deux versions (isOwner, posé par
// evaluate-journeys). Chiffres lus à l'envoi, rien d'inventé.

const SITE_URL = 'https://guardiens.fr'
const UTM = 'utm_source=email&utm_medium=nurturing&utm_campaign=reactivation_d60'

interface Props {
  firstName?: string
  daysSinceLastSeen?: number
  isOwner?: boolean
  nearbySits?: NearbySitView[]
  primarySitUrl?: string
  nearbySittersLabel?: string | null
}

function lastVisitLine(days?: number): string {
  return typeof days === 'number' && days > 0
    ? `Votre dernière visite sur Guardiens remonte à ${days} jours.`
    : 'Votre dernière visite sur Guardiens remonte à quelques semaines.'
}

function sitDoor(sits?: NearbySitView[]): { title: string; detail: string; href: string } {
  const s = Array.isArray(sits) ? sits[0] : null
  if (!s) {
    return { title: 'Les gardes ouvertes', detail: 'Partout en France · Voir les annonces', href: `${SITE_URL}/annonces?${UTM}` }
  }
  const where = s.city
    ? (typeof s.distanceKm === 'number' ? `${s.city}, à ${s.distanceKm} km` : s.city)
    : null
  const dates = s.startDate && s.endDate ? `Du ${s.startDate} au ${s.endDate}` : null
  return {
    title: where ? `Une garde à ${where}` : s.title,
    detail: [dates, "Voir l'annonce"].filter(Boolean).join(' · '),
    href: s.url,
  }
}

const ReactivationD60Email = ({
  firstName, daysSinceLastSeen, isOwner, nearbySits, nearbySittersLabel,
}: Props) => {
  const hello = `Bonjour${firstName ? ` ${firstName}` : ''},`
  const label = typeof nearbySittersLabel === 'string' && nearbySittersLabel.trim() ? nearbySittersLabel.trim() : null
  const door = sitDoor(nearbySits)
  const tail = (
    <>
      <Text style={text} className="em-text">
        Envie de faire une pause ? Votre compte reste ouvert, à retrouver quand vous le souhaitez.
      </Text>
      <Text style={sig}>Elisa et Jérémie</Text>
      <LegalFooter
        purpose="la réactivation de votre compte"
        basis="6.1.f"
        signoff={false}
        extra="Vous recevez ce message en tant que membre de Guardiens. Vos préférences d'email se règlent depuis votre espace personnel."
      />
    </>
  )

  return (
    <Html lang="fr" dir="ltr">
      <BrandedHead />
      <Preview>
        {isOwner ? 'Votre prochaine annonce part en choisissant les dates.' : 'Ce qui vous ferait revenir sur Guardiens nous intéresse.'}
      </Preview>
      <Body style={main}>
        <Container style={container} className="em-container">
          <BrandHeader />
          <Heading style={h1} className="em-h1">Une question pour vous</Heading>
          <Text style={text} className="em-text">{hello}</Text>

          {isOwner ? (
            <>
              <Text style={text} className="em-text">
                {lastVisitLine(daysSinceLastSeen)} Votre logement et vos animaux restent enregistrés :
                votre prochaine annonce part en choisissant les dates.
              </Text>
              <Text style={text} className="em-text">
                Et entre deux départs, Guardiens sert aussi pour un coup de main ou une sortie près de chez vous.
              </Text>
              {label ? (
                <Section style={green}>
                  <Text style={greenText}>Aujourd'hui, {label}.</Text>
                </Section>
              ) : null}
              <Section style={ctaSection} className="em-cta">
                <Button style={button} className="em-btn" href={`${SITE_URL}/sits/create?${UTM}`}>
                  Préparer ma prochaine annonce
                </Button>
                <Text style={secondary}>
                  <a href={`${SITE_URL}/petites-missions?${UTM}`} style={link}>Voir les coups de main du coin</a>
                  {'   ·   '}
                  <a href={`${SITE_URL}/sorties?${UTM}`} style={link}>Voir les sorties</a>
                </Text>
              </Section>
              <Section style={question}>
                <Text style={questionTitle}>Qu'est-ce qui vous ferait revenir ?</Text>
                <Text style={cardLine}>
                  Une date en vue, une question sur les gardiens, une idée pour le site : répondez simplement
                  à cet email, nous lisons chaque réponse.
                </Text>
              </Section>
            </>
          ) : (
            <>
              <Text style={text} className="em-text">
                {lastVisitLine(daysSinceLastSeen)} Nous aimerions savoir ce qui vous ferait revenir : des
                gardes plus proches, d'autres dates, un coup de main ou une sortie dans votre coin ?
              </Text>
              <Text style={text} className="em-text">
                Répondez simplement à cet email. Nous lisons chaque réponse, et elle nous aide à construire Guardiens.
              </Text>
              <Section style={doors}>
                <Text style={doorsTitle}>En ce moment sur Guardiens</Text>
                <Section style={doorRow}>
                  <Text style={doorTitle}><a href={door.href} style={doorLink}>{door.title}</a></Text>
                  <Text style={cardLine}>{door.detail}</Text>
                </Section>
                <Section style={doorRow}>
                  <Text style={doorTitle}><a href={`${SITE_URL}/petites-missions?${UTM}`} style={doorLink}>Les coups de main du coin</a></Text>
                  <Text style={cardLine}>Jardin, courses, trajets · Voir l'entraide</Text>
                </Section>
                <Section style={doorRowLast}>
                  <Text style={doorTitle}><a href={`${SITE_URL}/sorties?${UTM}`} style={doorLink}>Les sorties près de chez vous</a></Text>
                  <Text style={cardLine}>Jeux, balades, pique-niques · Voir les sorties</Text>
                </Section>
              </Section>
            </>
          )}
          {tail}
        </Container>
      </Body>
    </Html>
  )
}

const main = { backgroundColor: '#ffffff', fontFamily: "'Outfit', Arial, sans-serif" }
const container = { padding: '24px 28px', maxWidth: '560px', margin: '0 auto' }
const h1 = { fontSize: '22px', fontWeight: 'bold' as const, color: '#2C6D50', margin: '8px 0 16px' }
const text = { fontSize: '15px', color: '#524E47', lineHeight: '1.6', margin: '0 0 16px' }
const green = { backgroundColor: '#EAF4EE', borderRadius: '10px', padding: '12px 16px', margin: '4px 0 16px' }
const greenText = { fontSize: '15px', fontWeight: '600' as const, color: '#2C6D50', margin: 0 }
const ctaSection = { textAlign: 'center' as const, margin: '20px 0 8px' }
const button = {
  backgroundColor: '#2C6D50', color: '#ffffff', padding: '14px 28px', borderRadius: '8px',
  fontSize: '15px', fontWeight: '600' as const, textDecoration: 'none', display: 'inline-block',
}
const secondary = { fontSize: '14px', margin: '14px 0 0', textAlign: 'center' as const }
const question = { backgroundColor: '#F8F6F1', borderRadius: '10px', padding: '14px 16px', margin: '16px 0' }
const questionTitle = { fontSize: '15px', fontWeight: '600' as const, color: '#3B352B', margin: '0 0 6px' }
const doors = { border: '1px solid #E9E4DD', borderRadius: '10px', padding: '12px 14px 4px', margin: '4px 0 20px' }
const doorsTitle = { fontSize: '13px', fontWeight: '600' as const, color: '#3B352B', margin: '0 0 6px' }
const doorRow = { borderBottom: '1px solid #F0ECE5', padding: '8px 0' }
const doorRowLast = { padding: '8px 0' }
const doorTitle = { fontSize: '14px', fontWeight: '600' as const, margin: '0 0 2px' }
const doorLink = { color: '#3B352B', textDecoration: 'none' }
const cardLine = { fontSize: '13px', color: '#6B655C', lineHeight: '20px', margin: '0 0 2px' }
const link = { color: '#2C6D50', textDecoration: 'underline' }
const sig = { fontSize: '14px', color: '#524E47', fontStyle: 'italic' as const, margin: '8px 0 0' }

export const template: TemplateEntry = {
  component: ReactivationD60Email,
  subject: (d: Record<string, any>) => {
    const name = typeof d?.firstName === 'string' && d.firstName.trim() ? d.firstName.trim() : null
    return name ? `Une question pour vous, ${name}` : 'Une question pour vous'
  },
  displayName: 'Réactivation à 60 jours : une question des fondateurs',
  previewData: {
    firstName: 'Camille',
    daysSinceLastSeen: 62,
    isOwner: false,
    nearbySits: [
      { id: 'demo', title: 'Garde de deux chats', city: "Chazay-d'Azergues", startDate: '20 décembre', endDate: '27 décembre', distanceKm: 18, url: 'https://guardiens.fr/sits/demo' },
    ],
  },
}
