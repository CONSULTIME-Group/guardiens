import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Heading, Html, Img, Preview, Text, Button, Section,
} from 'npm:@react-email/components@0.0.22'
import { BrandedHead } from './_branded-head.tsx'
import { BrandHeader } from './_brand-header.tsx'
import { LegalFooter } from './_legal-footer.tsx'
import type { TemplateEntry } from './registry.ts'

// Lot NUR3 (30/11/2026) : séquence « Entraide et sorties », email 1 (J+21).
// Maquette Claude Design « Emails Guardiens : entraide, sorties et relance
// J+60, avant / après », validée par Jérémie (« ok go », 30/11/2026).
// Variante A : coups de main ouverts à moins de 30 km (local-discovery.ts),
// variante B : idées de demandes. Aucune valeur inventée.

const SITE_URL = 'https://guardiens.fr'
const UTM = 'utm_source=email&utm_medium=nurturing&utm_campaign=entraide_sorties'
const BANNER = `${SITE_URL}/email/entraide-jardin-bandeau.jpg`

export interface MissionCardView {
  id: string
  title: string
  firstName?: string | null
  city?: string | null
  distanceKm?: number | null
  dates?: string | null
  url: string
}

interface Props {
  firstName?: string
  nearbyMissions?: MissionCardView[]
}

const IDEAS = ['Arroser le potager', 'Un trajet à partager', 'Quelques courses', 'Monter un meuble']

const DiscoverEntraideEmail = ({ firstName, nearbyMissions }: Props) => {
  const missions = Array.isArray(nearbyMissions) ? nearbyMissions.slice(0, 2) : []
  const hello = `Bonjour${firstName ? ` ${firstName}` : ''},`
  return (
    <Html lang="fr" dir="ltr">
      <BrandedHead />
      <Preview>Jardin, courses, trajets : l'entraide entre gens du coin, gratuite entre membres.</Preview>
      <Body style={main}>
        <Container style={container} className="em-container">
          <BrandHeader />
          <Img src={BANNER} alt="Aquarelle : deux membres s'échangent un panier de légumes au potager" width="560" style={banner} />
          <Heading style={h1} className="em-h1">Un coup de main, près de chez vous</Heading>
          <Text style={text} className="em-text">{hello}</Text>
          <Text style={text} className="em-text">
            Sur Guardiens, on s'entraide aussi pour les petites choses du quotidien : arroser un
            potager le temps d'un week-end, partager un trajet, faire quelques courses, prêter une
            perceuse. C'est gratuit entre membres, et la rencontre se décide entre vous.
          </Text>

          {missions.length > 0 ? (
            <Section style={box}>
              <Text style={boxTitle}>En ce moment près de chez vous</Text>
              {missions.map((m) => (
                <Section key={m.id} style={card}>
                  <Text style={cardTitle}>{m.title}</Text>
                  <Text style={cardLine}>
                    {[m.firstName, m.city ? (typeof m.distanceKm === 'number' ? `${m.city}, à ${m.distanceKm} km` : m.city) : null]
                      .filter(Boolean).join(' · ')}
                  </Text>
                  {m.dates ? <Text style={cardLine}>{m.dates}</Text> : null}
                  <Text style={cardLink}><a href={m.url} style={link}>Je peux aider</a></Text>
                </Section>
              ))}
            </Section>
          ) : (
            <Section style={box}>
              <Text style={boxTitle}>Et vous, de quoi auriez-vous besoin ?</Text>
              <Text style={ideas}>{IDEAS.join(' · ')}</Text>
              <Text style={cardLine}>Votre demande part aux membres prêts à aider autour de chez vous.</Text>
            </Section>
          )}

          <Section style={ctaSection} className="em-cta">
            <Button style={button} className="em-btn" href={`${SITE_URL}/petites-missions/creer?${UTM}`}>
              Demander un coup de main
            </Button>
            <Text style={secondary}>
              <a href={`${SITE_URL}/petites-missions?${UTM}`} style={link}>Je préfère proposer mon aide</a>
            </Text>
          </Section>

          <Text style={text} className="em-text">Une question ? Répondez à cet email, nous lisons chaque message.</Text>
          <Text style={sig}>Elisa et Jérémie</Text>
          <LegalFooter
            purpose="la découverte de l'entraide sur votre compte"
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
const boxTitle = { fontSize: '15px', fontWeight: '600' as const, color: '#3B352B', margin: '0 0 10px' }
const card = { backgroundColor: '#F8F6F1', borderRadius: '10px', padding: '12px 14px', margin: '0 0 10px' }
const cardTitle = { fontSize: '15px', fontWeight: '600' as const, color: '#3B352B', margin: '0 0 4px' }
const cardLine = { fontSize: '13px', color: '#6B655C', lineHeight: '20px', margin: '0 0 2px' }
const cardLink = { fontSize: '14px', fontWeight: '600' as const, margin: '8px 0 0' }
const ideas = { fontSize: '14px', color: '#3B352B', lineHeight: '22px', margin: '0 0 8px' }
const ctaSection = { textAlign: 'center' as const, margin: '24px 0 8px' }
const button = {
  backgroundColor: '#2C6D50', color: '#ffffff', padding: '14px 28px', borderRadius: '8px',
  fontSize: '15px', fontWeight: '600' as const, textDecoration: 'none', display: 'inline-block',
}
const secondary = { fontSize: '14px', margin: '14px 0 0', textAlign: 'center' as const }
const link = { color: '#2C6D50', textDecoration: 'underline' }
const sig = { fontSize: '14px', color: '#524E47', fontStyle: 'italic' as const, margin: '8px 0 0' }

export const template: TemplateEntry = {
  component: DiscoverEntraideEmail,
  subject: (d: Record<string, any>) => {
    const first = Array.isArray(d?.nearbyMissions) ? d.nearbyMissions[0] : null
    if (first?.firstName && first?.city) return `${first.firstName} cherche un coup de main à ${first.city}`
    return 'Un coup de main, près de chez vous'
  },
  displayName: 'Entraide et sorties, email 1 : un coup de main près de chez vous (J+21)',
  previewData: {
    firstName: 'Camille',
    nearbyMissions: [
      { id: 'demo', title: 'Arroser le potager pendant mon absence', firstName: 'Marie', city: 'Villeurbanne', distanceKm: 4, dates: 'Du 12 au 19 décembre', url: 'https://guardiens.fr/petites-missions/demo' },
    ],
  },
}
