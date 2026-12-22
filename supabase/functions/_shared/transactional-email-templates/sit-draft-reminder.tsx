import * as React from 'npm:react@19.3.1'
import {
  Body, Container, Heading, Hr, Html, Preview, Text,
} from 'npm:@react-email/components@0.0.22'
import { BrandedHead } from './_branded-head.tsx'
import { BrandHeader } from './_brand-header.tsx'
import { LegalFooter } from './_legal-footer.tsx'
import {
  DepartureTile, EmailArt, FoundersSignature, NearbyFaces, PaintedButton,
  RELANCE_CREAM, RELANCE_INK, RELANCE_SANS, RELANCE_SERIF, RELANCE_SOFT, RELANCE_TEXT,
  type RelanceFace,
} from './_relance-parts.tsx'
import { draftReminderCopy, draftReminderSubject, nearbyOthersLine } from '../rel2-copy.ts'
import type { TemplateEntry } from './registry.ts'

// Lot REL2 (22/12/2026) : relance de brouillon signée Elisa et Jérémie.
// Textes dans rel2-copy.ts, pièces visuelles dans _relance-parts.tsx.

interface MissingItem {
  id?: string
  label: string
  /** Le champ vit dans le profil, pas dans le formulaire d'annonce. */
  inProfile?: boolean
}

interface Props {
  title?: string
  firstName?: string
  sitId?: string
  city?: string
  startDate?: string | null
  fieldsRemaining?: number
  /** Liste nommée de ce qui manque, dans les mots exacts du formulaire. */
  missingItems?: MissingItem[]
  nearbySittersCount?: number
  /** Libellé « N gardiens à moins de 50 km de {commune} » (owner-nearby.ts). */
  nearbySittersLabel?: string | null
  /** Jusqu'à trois gardiens à proximité, avec photo (owner-nearby.ts, cards). */
  top_3_sitters?: RelanceFace[]
  /** 1 : première relance, 2 : seconde. */
  reminderStage?: number
  daysSinceCreated?: number
  resumeUrl?: string
  profileUrl?: string
  /** Jour de Paris forcé pour l'aperçu et les tests (AAAA-MM-JJ). */
  today?: string
}

const SitDraftReminderEmail = ({
  firstName = '', title = '', city = '', missingItems, startDate,
  nearbySittersCount, nearbySittersLabel, top_3_sitters, reminderStage, today,
  resumeUrl = 'https://guardiens.fr/dashboard',
}: Props) => {
  const copy = draftReminderCopy({ firstName, title, missingItems, startDate, nearbySittersCount, stage: reminderStage, today })
  const faces = (Array.isArray(top_3_sitters) ? top_3_sitters : []).filter(f => f && f.avatar_url && f.first_name).slice(0, 3)
  const others = nearbyOthersLine(nearbySittersCount, faces.length, nearbySittersLabel)
  const place = typeof city === 'string' && city.trim() ? `Votre annonce à ${city.trim()}` : 'Votre annonce'
  return (
  <Html lang="fr" dir="ltr">
    <BrandedHead />
    <Preview>{copy.preview}</Preview>
    <Body style={main}>
      <Container style={container} className="em-container">
        <BrandHeader />
        <EmailArt name={copy.art} />
        <Text style={eyebrow}>{place}</Text>
        <Heading style={h1}>{copy.heading}</Heading>
        <Text style={text}>{copy.intro}</Text>
        {copy.items.length > 0 && <ul style={list}>
          {copy.items.map(label => <li key={label} style={listItem}>{label}</li>)}
        </ul>}
        <NearbyFaces faces={faces} others={others} />
        {copy.departure ? <DepartureTile {...copy.departure} urgent={copy.urgent} /> : null}
        <PaintedButton href={resumeUrl}>{copy.button}</PaintedButton>
        <Text style={textSmall}>{copy.after}</Text>
        <Hr style={rule} />
        <Text style={textSmall}>{copy.free}</Text>
        <Text style={textSmall}>{copy.closing}</Text>
        <FoundersSignature />
        <LegalFooter purpose="l'accompagnement de votre brouillon d'annonce" basis="6.1.f" signoff={false} />
      </Container>
    </Body>
  </Html>
  )
}

export const template = {
  component: SitDraftReminderEmail,
  subject: (data: Props) => draftReminderSubject({
    missingItems: data.missingItems, startDate: data.startDate, nearbySittersCount: data.nearbySittersCount, today: data.today,
  }),
  displayName: 'Rappel brouillon annonce',
  previewData: {
    firstName: 'Camille',
    title: 'Garde de deux chats à Annecy',
    sitId: 'demo-sit-id',
    city: 'Annecy',
    startDate: '2027-01-14',
    today: '2026-12-22',
    fieldsRemaining: 1,
    missingItems: [{ id: 'photo', label: 'Une photo de votre logement ou de votre galerie' }],
    nearbySittersCount: 42,
    nearbySittersLabel: '42 gardiens à moins de 50 km d’Annecy',
    top_3_sitters: [
      { id: 'a', first_name: 'Giulia', avatar_url: 'https://guardiens.fr/email/exemple-giulia.jpg', distance_km: 4 },
      { id: 'b', first_name: 'Nadia', avatar_url: 'https://guardiens.fr/email/exemple-nadia.jpg', distance_km: 9 },
      { id: 'c', first_name: 'Rania', avatar_url: 'https://guardiens.fr/email/exemple-rania.jpg', distance_km: 12 },
    ],
    reminderStage: 1,
    daysSinceCreated: 12,
    resumeUrl: 'https://guardiens.fr/sits/create?resume=demo-sit-id&focus=photo',
    profileUrl: 'https://guardiens.fr/owner-profile',
  },
} satisfies TemplateEntry

const main = { backgroundColor: RELANCE_CREAM, fontFamily: RELANCE_SANS, margin: 0, padding: '16px 0' }
const container = { padding: '20px 22px 24px', maxWidth: '560px', margin: '0 auto', backgroundColor: RELANCE_CREAM }
const eyebrow = {
  fontSize: '13px', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase' as const,
  color: '#8A5D3B', textAlign: 'center' as const, margin: '0 0 8px',
}
const h1 = {
  fontFamily: RELANCE_SERIF, fontSize: '30px', fontWeight: 600, color: RELANCE_INK,
  lineHeight: '1.18', textAlign: 'center' as const, margin: '0 0 16px',
}
const text = { fontSize: '17px', color: RELANCE_TEXT, lineHeight: '1.55', textAlign: 'center' as const, margin: '0 0 18px' }
const textSmall = { fontSize: '16px', color: RELANCE_SOFT, lineHeight: '1.55', textAlign: 'center' as const, margin: '0 0 12px' }
const list = { margin: '0 0 18px', padding: '0 0 0 22px' }
const listItem = { fontSize: '17px', color: RELANCE_TEXT, lineHeight: '1.5', marginBottom: '6px' }
const rule = { borderColor: '#E5DED3', width: '70%', margin: '6px auto 16px' }
