import * as React from 'npm:react@19.3.1'
import {
  Body, Container, Heading, Hr, Html, Preview, Text,
} from 'npm:@react-email/components@0.0.22'
import { BrandedHead } from './_branded-head.tsx'
import { BrandHeader } from './_brand-header.tsx'
import { LegalFooter } from './_legal-footer.tsx'
import { ALMOST_READY_SUBJECT, almostReadyCopy, frenchDate } from '../rel1-copy.ts'
import { daysUntilStart, nearbyOthersLine } from '../rel2-copy.ts'
import {
  DepartureTile, EmailArt, FoundersSignature, NearbyFaces, PaintedButton,
  relanceContainer, relanceEyebrow, relanceH1, relanceMain, relanceRule, relanceSmall, relanceText,
  type RelanceFace,
} from './_relance-parts.tsx'
import type { TemplateEntry } from './registry.ts'

// Lot REL1 : textes validés par Jérémie le 12/11/2026, tenus dans rel1-copy.ts.
interface Props {
  firstName?: string
  sitId?: string
  title?: string
  city?: string
  startDate?: string
  endDate?: string
  missingItems?: Array<{ label: string }>
  resumeUrl?: string
  nearbySittersCount?: number
  nearbySittersLabel?: string | null
  top_3_sitters?: RelanceFace[]
  /** Jour de Paris forcé pour l'aperçu et les tests (AAAA-MM-JJ). */
  today?: string
}

const MONTH_SHORT = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']

const SitDraftAlmostReadyEmail = ({
  firstName = '', title = '', city = '', startDate, endDate, missingItems,
  nearbySittersCount, nearbySittersLabel, top_3_sitters, today,
  resumeUrl = 'https://guardiens.fr/sits',
}: Props) => {
  const copy = almostReadyCopy({ firstName, title, city, startDate, endDate, missing: missingItems })
  const faces = (Array.isArray(top_3_sitters) ? top_3_sitters : []).filter(f => f && f.avatar_url && f.first_name).slice(0, 3)
  const others = nearbyOthersLine(nearbySittersCount, faces.length, nearbySittersLabel)
  const days = daysUntilStart(startDate, today)
  const start = frenchDate(startDate, false)
  const end = frenchDate(endDate, false)
  const place = typeof city === 'string' && city.trim() ? `Votre annonce à ${city.trim()}` : 'Votre annonce'
  return (
    <Html lang="fr" dir="ltr">
      <BrandedHead />
      <Preview>{copy.preview}</Preview>
      <Body style={relanceMain}>
        <Container style={relanceContainer} className="em-container">
          <BrandHeader />
          <EmailArt name="calendrier" />
          <Text style={relanceEyebrow}>{place}</Text>
          <Heading style={relanceH1}>{Array.isArray(missingItems) && missingItems.length === 0 ? 'Votre annonce est prête' : 'Encore une étape, et elle part'}</Heading>
          <Text style={relanceText}>{copy.hello} {copy.intro.charAt(0).toLowerCase() + copy.intro.slice(1)}</Text>
          <Text style={relanceText}>{copy.step}</Text>
          {days !== null && start && end ? (
            <DepartureTile
              day={String(Number(String(startDate).slice(8, 10)))}
              month={MONTH_SHORT[Number(String(startDate).slice(5, 7)) - 1] ?? ''}
              title={`Du ${start} au ${end}`}
              line={days === 0 ? "Départ aujourd'hui." : days === 1 ? 'Départ demain.' : `Départ dans ${days} jours.`}
              urgent={days <= 7}
            />
          ) : null}
          <NearbyFaces faces={faces} others={others} />
          <PaintedButton href={resumeUrl}>{copy.button}</PaintedButton>
          <Text style={relanceSmall}>{copy.body}</Text>
          <Hr style={relanceRule} />
          <Text style={relanceSmall}>{copy.closing}</Text>
          <FoundersSignature />
          <LegalFooter purpose="l'accompagnement de votre brouillon d'annonce" basis="6.1.f" signoff={false} />
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: SitDraftAlmostReadyEmail,
  subject: ALMOST_READY_SUBJECT,
  displayName: 'Brouillon presque prêt',
  previewData: {
    firstName: 'Camille',
    sitId: 'demo-sit-id',
    title: 'Garde de notre maison à Lyon',
    city: 'Lyon',
    startDate: '2026-12-19',
    endDate: '2027-01-03',
    missingItems: [{ label: 'Une photo de votre logement ou de votre galerie' }],
    resumeUrl: 'https://guardiens.fr/sits/create?resume=demo-sit-id',
  },
} satisfies TemplateEntry
