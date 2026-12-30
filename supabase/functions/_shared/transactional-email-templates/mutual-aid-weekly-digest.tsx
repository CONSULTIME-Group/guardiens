/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Body, Container, Head, Heading, Html, Preview, Text, Button, Section, Hr, Link, Img } from 'npm:@react-email/components@0.0.22'
import { BrandedHead } from './_branded-head.tsx'
import { BrandHeader } from './_brand-header.tsx'
import { AlmaSignature, AlmaIntro } from './_alma-signature.tsx'
import { AlmaSignoff } from './_alma-signoff.tsx'
import { LegalFooter } from './_legal-footer.tsx'
import type { TemplateEntry } from './registry.ts'
import { NearbyWeek } from './_nearby-week.tsx'
import { weekSummary, type WeekGroup } from '../group-email-copy.ts'

const SITE_URL = 'https://guardiens.fr'
const utm = (section: string) => `utm_source=email&utm_campaign=mutual_aid_weekly_digest&utm_medium=weekly&utm_content=${section}`

interface MissionItem {
  id: string
  slug?: string | null
  title?: string
  city?: string
  missionType?: 'besoin' | 'offre' | null
  category?: string | null
  distanceKm?: number | null
  isNew?: boolean | null
  photoUrl?: string | null
}
interface QuestionItem {
  id: string
  title?: string
  city?: string | null
  answersCount?: number
}
interface TopMemberItem {
  userId: string
  firstName?: string
  city?: string | null
  badgesCount?: number
}
interface Props {
  firstName?: string
  city?: string | null
  radiusKm?: number | null
  newCount?: number
  missions?: MissionItem[]
  questions?: QuestionItem[]
  topMembers?: TopMemberItem[]
  /** Lot PER4 : groupes de sortie proches. Avec eux, l'email prend sa mise en page « Près de chez vous cette semaine ». */
  groups?: WeekGroup[]
}

const zoneOf = (city?: string | null) => (city ? `${city}` : 'chez vous')

const headline = (newCount: number, city?: string | null) =>
  newCount > 0
    ? `${newCount} nouveau${newCount > 1 ? 'x' : ''} coup${newCount > 1 ? 's' : ''} de main autour de ${zoneOf(city)}`
    : `L'entraide ouverte autour de ${zoneOf(city)}`

const Email = ({ firstName, city, radiusKm, newCount = 0, missions = [], questions = [], topMembers = [], groups = [] }: Props) => {
  const publishUrl = `${SITE_URL}/petites-missions/creer?${utm('cta_publish')}`
  const askUrl = `${SITE_URL}/questions/nouvelle?${utm('cta_ask')}`
  const title = headline(newCount, city)
  if (groups.length > 0) {
    return (
      <Html lang="fr" dir="ltr">
        <BrandedHead />
        <Preview>{weekSummary(Math.min(groups.length, 3), Math.min(missions.length, 2))}</Preview>
        <Body style={{ ...main, backgroundColor: '#FAF8F5' }}>
          <Container style={container}>
            <BrandHeader />
            <NearbyWeek groups={groups} missions={missions} utm={utm} />
            <LegalFooter purpose="l'envoi du résumé hebdomadaire de l'entraide" basis="6.1.b" />
          </Container>
        </Body>
      </Html>
    )
  }
  return (
    <Html lang="fr" dir="ltr">
      <BrandedHead />
      <Preview>{title}</Preview>
      <Body style={main}>
        <Container style={container}>
          <BrandHeader />
          <AlmaSignature />
          <AlmaIntro firstName={firstName} />
          <Heading style={h1}>{title}</Heading>
          <Text style={intro}>
            Voici ce qui est ouvert à moins de {typeof radiusKm === 'number' ? Math.round(radiusKm) : 30} km de {zoneOf(city)}.
            Ici, on échange un service contre un service, jamais d'argent.
          </Text>

          {missions.length > 0 && (
            <Section style={section}>
              {missions.map((m) => {
                const isOffer = m.missionType === 'offre'
                return (
                  <div key={m.id} style={missionRow}>
                    {m.photoUrl ? (
                      <Img src={m.photoUrl} alt="" width="80" height="80" style={missionThumb} />
                    ) : null}
                    <Text style={itemLine}>
                      {m.isNew ? <span style={badgeNew}>Nouveau</span> : null}
                      <span style={isOffer ? badgeOffer : badgeNeed}>
                        {isOffer ? 'Propose son aide' : 'Cherche un coup de main'}
                      </span>
                      <br />
                      <Link
                        href={`${SITE_URL}/petites-missions/${m.slug || m.id}?${utm('mission')}`}
                        style={link}
                      >
                        {m.title || 'Annonce sans titre'}
                      </Link>
                      <span style={meta}>
                        {m.city ? ` · ${m.city}` : ''}
                        {typeof m.distanceKm === 'number' ? ` · à ${Math.round(m.distanceKm)} km de vous` : ''}
                      </span>
                    </Text>
                  </div>
                )
              })}
            </Section>
          )}

          {questions.length > 0 && (
            <Section style={section}>
              <Heading as="h2" style={h2}>Les questions qui font parler cette semaine</Heading>
              {questions.map((q) => (
                <Text key={q.id} style={itemLine}>
                  <Link href={`${SITE_URL}/questions/${q.id}?${utm('question')}`} style={link}>
                    {q.title || 'Question sans titre'}
                  </Link>
                  <span style={meta}>
                    {typeof q.answersCount === 'number' ? ` · ${q.answersCount} réponse${q.answersCount > 1 ? 's' : ''}` : ''}
                    {q.city ? ` · ${q.city}` : ''}
                  </span>
                </Text>
              ))}
            </Section>
          )}

          {topMembers.length > 0 && (
            <Section style={section}>
              <Heading as="h2" style={h2}>Les membres les plus reconnus cette semaine</Heading>
              {topMembers.map((tm) => (
                <Text key={tm.userId} style={itemLine}>
                  <Link href={`${SITE_URL}/gardiens/${tm.userId}?${utm('member')}`} style={link}>
                    {tm.firstName || 'Un membre'}
                  </Link>
                  <span style={meta}>
                    {tm.city ? ` · ${tm.city}` : ''}
                    {typeof tm.badgesCount === 'number' ? ` · ${tm.badgesCount} badge${tm.badgesCount > 1 ? 's' : ''} reçu${tm.badgesCount > 1 ? 's' : ''}` : ''}
                  </span>
                </Text>
              ))}
            </Section>
          )}

          <Section style={{ textAlign: 'center', margin: '24px 0' }}>
            <Button href={publishUrl} style={btnPrimary}>Publier votre demande ou votre offre</Button>
          </Section>
          <Text style={pCenter}>
            Ou <Link href={askUrl} style={link}>posez votre question</Link> à la communauté.
          </Text>

          <Hr style={hr} />
          <AlmaSignoff />
          <LegalFooter purpose="l'envoi du résumé hebdomadaire de l'entraide" basis="6.1.b" />
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: Email,
  subject: (data: Record<string, any>) => {
    if (Array.isArray(data?.groups) && data.groups.length > 0) return 'Près de chez vous cette semaine'
    const city = data?.city
    const n = Number(data?.newCount ?? 0)
    if (n > 0) {
      return `${n} coup${n > 1 ? 's' : ''} de main cherche${n > 1 ? 'nt' : ''} quelqu'un près de ${city || 'chez vous'}`
    }
    return `L'entraide ouverte autour de ${city || 'chez vous'}`
  },
  displayName: "Digest hebdo entraide",
  previewData: {
    firstName: 'Marie',
    city: 'Lyon',
    radiusKm: 30,
    newCount: 2,
    missions: [
      { id: 'm1', slug: 'sortir-mon-chien-mercredi', title: 'Sortir mon chien mercredi', city: 'Lyon', missionType: 'besoin', distanceKm: 2, isNew: true },
      { id: 'm2', slug: 'je-peux-garder-vos-plantes', title: 'Je peux arroser vos plantes', city: 'Bron', missionType: 'offre', distanceKm: 7, isNew: false },
    ],
    questions: [
      { id: 'q1', title: 'Comment habituer un chat à la laisse ?', answersCount: 4 },
    ],
    topMembers: [
      { userId: 'u1', firstName: 'Julien', city: 'Lyon', badgesCount: 3 },
    ],
  },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif" }
const container = { padding: '20px 25px', maxWidth: '600px', margin: '0 auto' }
const h1 = { color: '#1a1a1a', fontSize: '22px', fontWeight: 700, margin: '20px 0 8px 0' }
const h2 = { color: '#1a1a1a', fontSize: '16px', fontWeight: 700, margin: '0 0 8px 0' }
const intro = { color: '#555', fontSize: '14px', lineHeight: '22px', margin: '0 0 12px 0' }
const section = { margin: '18px 0', padding: '14px 16px', backgroundColor: '#fafafa', borderRadius: '10px' }
const itemLine = { color: '#333', fontSize: '14px', lineHeight: '22px', margin: '4px 0' }
const missionRow = { display: 'flex' as const, alignItems: 'flex-start' as const, gap: '10px', margin: '10px 0' }
const missionThumb = { borderRadius: '8px', objectFit: 'cover' as const, flexShrink: 0 }
const meta = { color: '#666', fontSize: '13px' }
const badgeNew = { backgroundColor: '#1a7f4b', color: '#ffffff', fontSize: '11px', fontWeight: 700, padding: '2px 8px', borderRadius: '999px', marginRight: '6px' }
const badgeNeed = { backgroundColor: '#eef2ff', color: '#33417a', fontSize: '11px', fontWeight: 700, padding: '2px 8px', borderRadius: '999px' }
const badgeOffer = { backgroundColor: '#fff3e0', color: '#8a5300', fontSize: '11px', fontWeight: 700, padding: '2px 8px', borderRadius: '999px' }
const link = { color: '#2b6cb0', textDecoration: 'underline', fontWeight: 600 }
const pCenter = { textAlign: 'center' as const, color: '#666', fontSize: '13px', margin: '6px 0 0 0' }
const btnPrimary = { backgroundColor: '#1a1a1a', color: '#fff', padding: '12px 24px', borderRadius: '8px', textDecoration: 'none', fontWeight: 600, fontSize: '14px' }
const hr = { borderColor: '#eee', margin: '20px 0' }
