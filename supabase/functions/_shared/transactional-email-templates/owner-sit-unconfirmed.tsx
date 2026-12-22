import * as React from 'npm:react@18.3.1'
import { Body, Container, Heading, Html, Preview, Text, Link } from 'npm:@react-email/components@0.0.22'
import { BrandedHead } from './_branded-head.tsx'
import { BrandHeader } from './_brand-header.tsx'
import { LegalFooter } from './_legal-footer.tsx'
import type { TemplateEntry } from './registry.ts'
import { cleanName, helloLine } from '../rel4-copy.ts'

import { UNCONFIRMED_BENEFITS_TITLE, UNCONFIRMED_OTHER, personLine, shortRange, unconfirmedBenefits } from '../rel6-copy.ts'
import {
  DepartureTile, PaintedButton, PersonCard, TipsList,
  relanceContainer, relanceEyebrow, relanceH1, relanceLink, relanceMain, relanceSmall, relanceText,
} from './_relance-parts.tsx'

// Lot REL6 (22/12/2026) : garde à confirmer. La date de départ en page de
// calendrier, puis ce que la confirmation apporte.
interface Props {
  ownerFirstName?: string
  sitTitle?: string
  dateRange?: string
  /** Date de départ (AAAA-MM-JJ), pour la page de calendrier. */
  startDate?: string | null
  endDate?: string | null
  sitterNames?: string[]
  lastExchange?: string
  daysUntilStart?: number
  urgency?: 'imminent' | 'stale'
  ctaUrl?: string
  unpublishUrl?: string
  sitterAvatarUrl?: string | null
  sitterCity?: string | null
}

function joinNames(names: string[]): string {
  if (names.length === 0) return 'votre gardien'
  if (names.length === 1) return names[0]
  return `${names.slice(0, -1).join(', ')} et ${names[names.length - 1]}`
}

const MONTHS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']
function tileDate(iso: unknown): { day: string; month: string } | null {
  const m = typeof iso === 'string' ? /^(\d{4})-(\d{2})-(\d{2})/.exec(iso) : null
  if (!m) return null
  const month = MONTHS[Number(m[2]) - 1]
  return month ? { day: String(Number(m[3])), month } : null
}
const capital = (s: string) => s.charAt(0).toLocaleUpperCase('fr-FR') + s.slice(1)

function headingOf(d: Record<string, any>): string {
  const names = Array.isArray(d?.sitterNames) ? d.sitterNames.filter(Boolean) : []
  if (d?.urgency === 'imminent') {
    const days = typeof d?.daysUntilStart === 'number' ? d.daysUntilStart : null
    return days !== null && days > 0 ? `Votre garde commence dans ${days} jour${days > 1 ? 's' : ''}` : 'Votre garde commence bientôt'
  }
  return `Prêt à confirmer avec ${joinNames(names)} ?`
}

const OwnerSitUnconfirmedEmail = (props: Props) => {
  const { ownerFirstName, sitTitle, dateRange, startDate, endDate, sitterNames, lastExchange, daysUntilStart, urgency, ctaUrl, unpublishUrl, sitterAvatarUrl, sitterCity } = props
  const names = Array.isArray(sitterNames) ? sitterNames.filter(Boolean) : []
  const who = joinNames(names)
  const imminent = urgency === 'imminent'
  const days = typeof daysUntilStart === 'number' ? daysUntilStart : null
  const tile = tileDate(startDate)
  const range = shortRange(startDate, endDate) || dateRange
  return (
    <Html lang="fr" dir="ltr">
      <BrandedHead />
      <Preview>{names.length > 0 ? `Confirmez la garde avec ${who}.` : 'Il reste un geste : confirmer la garde.'}</Preview>
      <Body style={relanceMain}>
        <Container style={relanceContainer} className="em-container">
          <BrandHeader />
          <Text style={relanceEyebrow}>Votre garde</Text>
          <Heading style={relanceH1}>{headingOf(props)}</Heading>
          <Text style={relanceText}>
            {helloLine(ownerFirstName)} vous échangez avec {who} pour «&nbsp;{sitTitle || 'votre annonce'}&nbsp;». Il reste un geste : confirmer la garde.
          </Text>
          {tile && range ? (
            <DepartureTile
              day={tile.day}
              month={tile.month}
              title={capital(range)}
              line={days !== null && days > 0 ? `Départ dans ${days} jour${days > 1 ? 's' : ''}.` : 'Le départ approche.'}
              urgent={imminent}
            />
          ) : null}
          {names.length === 1 ? (
            <PersonCard
              name={names[0]}
              avatarUrl={sitterAvatarUrl}
              line={personLine(sitterCity, null, lastExchange ? `Dernier échange ${lastExchange}` : null)}
            />
          ) : lastExchange ? (
            <Text style={relanceSmall}>Dernier échange {lastExchange}{names.length > 1 ? `, avec ${who}` : ''}.</Text>
          ) : null}
          <PaintedButton href={ctaUrl || 'https://guardiens.fr/sits'}>Confirmer la garde</PaintedButton>
          <Text style={{ ...relanceSmall, textAlign: 'left' as const, fontWeight: 600, color: '#453F38', margin: '8px 0 6px' }}>{UNCONFIRMED_BENEFITS_TITLE}</Text>
          <TipsList tips={unconfirmedBenefits(names)} />
          <Text style={relanceSmall}>
            <Link href={unpublishUrl || 'https://guardiens.fr/sits'} style={relanceLink}>{UNCONFIRMED_OTHER}</Link>
          </Text>
          <LegalFooter
            purpose="le suivi des gardes que vous organisez sur Guardiens"
            basis="6.1.b"
            signoff={false}
            extra="Cet email est envoyé depuis une adresse qui ne reçoit pas de réponse."
          />
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: OwnerSitUnconfirmedEmail,
  subject: (data: Record<string, any>) => {
    const names = Array.isArray(data?.sitterNames) ? data.sitterNames.filter(Boolean) : []
    if (data?.urgency === 'imminent') return `${headingOf(data)}, il reste une étape`
    return `Vous discutez avec ${joinNames(names)}, prêt à confirmer ?`
  },
  displayName: 'Garde à confirmer, relance propriétaire',
  previewData: {
    ownerFirstName: 'Claire',
    sitTitle: 'Garde de deux chats à Annecy',
    dateRange: 'du 14 au 21 janvier 2027',
    startDate: '2027-01-14',
    endDate: '2027-01-21',
    sitterNames: ['Camille'],
    sitterCity: 'Annecy',
    lastExchange: 'le 2 janvier 2027',
    daysUntilStart: 9,
    urgency: 'imminent',
    ctaUrl: 'https://guardiens.fr/sits/exemple#candidatures',
    unpublishUrl: 'https://guardiens.fr/sits/exemple#depublier',
  },
} satisfies TemplateEntry
