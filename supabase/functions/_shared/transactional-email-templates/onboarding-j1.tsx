import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Head, Heading, Html, Preview, Text, Button, Hr, Section, Row, Column, Img,
} from 'npm:@react-email/components@0.0.22'
import { BrandedHead } from './_branded-head.tsx'
import { BrandHeader } from './_brand-header.tsx'
import { LegalFooter } from './_legal-footer.tsx'
import type { TemplateEntry } from './registry.ts'
import { onboardingJ1Subject } from '../onboarding-j1-subject.ts'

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
}

const utm = 'utm_source=email&utm_campaign=onboarding_j1&utm_medium=lifecycle'

const OnboardingJ1Email = ({
  firstName,
  isOwner,
  city,
  nearbySittersLabel,
  topSitters,
  top_3_sitters,
}: OnboardingJ1Props) => {
  const name = firstName || ''
  const nearbyLabel = typeof nearbySittersLabel === 'string' && nearbySittersLabel.trim() ? nearbySittersLabel.trim() : null
  // Lot NUR2 : le parcours transmet top_3_sitters ; le bloc ne s'affichait jamais.
  const sitters = Array.isArray(topSitters) && topSitters.length > 0 ? topSitters : (Array.isArray(top_3_sitters) ? top_3_sitters : [])
  const hasSitters = sitters.length > 0
  const locationLabel = city ? ` près de ${city}` : ' près de chez vous'

  return (
    <Html lang="fr" dir="ltr">
      <BrandedHead />
      <Preview>
        {isOwner
          ? `Les gardiens à proximité${locationLabel} attendent votre annonce`
          : `Votre profil ${SITE_NAME} vous attend`}
      </Preview>
      <Body style={main}>
        <Container style={container}>
          <BrandHeader />
          <Heading style={h1}>{name ? `Bonjour ${name},` : 'Bonjour,'}</Heading>

          {isOwner ? (
            <>
              <Text style={text}>
                Bienvenue sur {SITE_NAME}. Vos dates, votre logement, une photo :
                c'est tout ce qu'il faut pour publier votre première annonce.
                Guardiens est gratuit.
              </Text>

              {nearbyLabel && (
                <Text style={textStrong}>
                  Autour de vous&nbsp;: {nearbyLabel}.
                </Text>
              )}

              {hasSitters && (
                <>
                  <Heading as="h2" style={h2}>Ces gardiens sont déjà là</Heading>
                  <Section style={cardsSection}>
                    {sitters.slice(0, 3).map((s, i) => (
                      <Row key={i} style={cardRow}>
                        <Column style={cardAvatarCol}>
                          {s.avatar_url ? (
                            <Img
                              src={s.avatar_url}
                              alt=""
                              width="48"
                              height="48"
                              style={avatarImg}
                            />
                          ) : (
                            <div style={avatarFallback}>
                              {(s.first_name || '?').slice(0, 1).toUpperCase()}
                            </div>
                          )}
                        </Column>
                        <Column style={cardBodyCol}>
                          <Text style={cardName}>{s.first_name || 'Gardien'}</Text>
                          <Text style={cardMeta}>
                            {[s.city, s.distance_km != null ? `à ${Math.round(s.distance_km)} km` : null]
                              .filter(Boolean).join(' · ')}
                          </Text>
                          {typeof s.affinity_score === 'number' && s.affinity_score > 0 && (
                            <Text style={cardScore}>Affinité {s.affinity_score}/100</Text>
                          )}
                        </Column>
                      </Row>
                    ))}
                  </Section>
                </>
              )}

              <Section style={ctaSection}>
                <Button style={button} href={`${SITE_URL}/sits/create?${utm}`}>
                  Publier mon annonce
                </Button>
              </Section>

              <Text style={textMuted}>
                Astuce : sur le formulaire, décrivez votre absence en une phrase,
                Alma prépare l'annonce pour vous.
              </Text>

              <Hr style={hr} />

              <Text style={textSmall}>
                Vous préférez compléter votre profil d'abord ?{' '}
                <a href={`${SITE_URL}/profile?${utm}`} style={link}>Compléter mon profil</a>.
              </Text>
            </>
          ) : (
            <>
              <Text style={text}>
                Votre inscription sur {SITE_NAME} date d'hier, bienvenue dans la communauté.
              </Text>
              <Text style={text}>
                Pour accéder aux annonces de garde et aux petites missions près de chez vous,
                ou ailleurs en France si vous élargissez votre rayon,
                votre profil s'ouvre aux annonces à partir de 40 % : une photo et une
                courte présentation suffisent souvent.
              </Text>
              <Section style={ctaSection}>
                <Button style={button} href={`${SITE_URL}/profile?${utm}`}>
                  Compléter mon profil
                </Button>
              </Section>
            </>
          )}

          <Hr style={hr} />

          <LegalFooter
            purpose="la bonne marche de votre compte"
            basis="6.1.f"
          />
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

const main = { backgroundColor: '#ffffff', fontFamily: "'Outfit', Arial, sans-serif" }
const container = { padding: '24px 28px', maxWidth: '560px', margin: '0 auto' }
const h1 = { fontSize: '22px', fontWeight: 'bold' as const, color: '#2C6D50', margin: '0 0 20px' }
const h2 = { fontSize: '16px', fontWeight: '600' as const, color: '#494236', margin: '24px 0 12px' }
const text = { fontSize: '14px', color: '#756F66', lineHeight: '1.6', margin: '0 0 16px' }
const textStrong = { ...text, color: '#494236', fontWeight: '600' as const }
const textMuted = { fontSize: '13px', color: '#948E84', lineHeight: '1.6', margin: '12px 0 0', textAlign: 'center' as const }
const textSmall = { fontSize: '12px', color: '#888277', lineHeight: '1.5', margin: '0 0 12px' }
const link = { color: '#2C6D50', textDecoration: 'underline' }
const hr = { borderColor: '#E9E4DD', margin: '20px 0' }
const ctaSection = { textAlign: 'center' as const, margin: '28px 0 8px' }
const button = {
  backgroundColor: '#2C6D50',
  color: '#ffffff',
  padding: '14px 28px',
  borderRadius: '8px',
  fontSize: '15px',
  fontWeight: '600' as const,
  textDecoration: 'none',
  display: 'inline-block',
}
const cardsSection = { margin: '8px 0 20px' }
const cardRow = {
  borderTop: '1px solid #EFECE6',
  padding: '10px 0',
}
const cardAvatarCol = { width: '60px', verticalAlign: 'middle' as const }
const cardBodyCol = { verticalAlign: 'middle' as const }
const avatarImg = { borderRadius: '50%', display: 'block' }
const avatarFallback = {
  width: '48px', height: '48px', borderRadius: '50%',
  backgroundColor: '#E2F3EB', color: '#2C6D50',
  textAlign: 'center' as const, lineHeight: '48px', fontWeight: '600' as const,
}
const cardName = { fontSize: '14px', fontWeight: '600' as const, color: '#3B352B', margin: 0 }
const cardMeta = { fontSize: '12px', color: '#888277', margin: '2px 0 0' }
const cardScore = { fontSize: '12px', color: '#2C6D50', margin: '2px 0 0', fontWeight: '600' as const }
