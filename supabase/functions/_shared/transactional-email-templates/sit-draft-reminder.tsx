import * as React from 'npm:react@18.3.1'
import {
  Body, Column, Container, Heading, Hr, Html, Img, Preview, Row, Section, Text,
} from 'npm:@react-email/components@0.0.22'
import { BrandedHead } from './_branded-head.tsx'
import { BrandHeader } from './_brand-header.tsx'
import { LegalFooter } from './_legal-footer.tsx'
import {
  FoundersSignature, PaintedButton,
  RELANCE_CREAM, RELANCE_INK, RELANCE_PINE, RELANCE_SANS, RELANCE_SERIF, RELANCE_SOFT, RELANCE_TEXT,
  type RelanceFace,
} from './_relance-parts.tsx'
import { DRAFT_REPLIES, draftDates, draftReminderCopy, draftReminderSubject, nearbyLine } from '../bro1-copy.ts'
import type { TemplateEntry } from './registry.ts'

// Lot BRO1 (24/12/2026) : une seule demande par email, l'annonce de la personne
// montrée avec l'emplacement vide ; le second rappel se répond en un geste.
// Textes dans bro1-copy.ts, signature et bouton dans _relance-parts.tsx.

interface Props {
  title?: string
  firstName?: string
  sitId?: string
  city?: string
  startDate?: string | null
  endDate?: string | null
  fieldsRemaining?: number
  /** Ce qui manque, dans les mots exacts du formulaire. Une seule étape est demandée. */
  missingItems?: Array<{ id?: string; label: string; inProfile?: boolean }>
  nearbySittersCount?: number
  nearbySittersLabel?: string | null
  /** Jusqu'à trois gardiens à proximité, avec photo (owner-nearby.ts, cards). */
  top_3_sitters?: RelanceFace[]
  /** 1 : le lendemain matin, 2 : second et dernier, 3 : un mois après « Mes dates bougent encore ». */
  reminderStage?: number
  daysSinceCreated?: number
  resumeUrl?: string
  /** Second rappel : page de réponse, avec son jeton. */
  replyUrl?: string
  profileUrl?: string
  /** Jour de Paris forcé pour l'aperçu et les tests (AAAA-MM-JJ). */
  today?: string
}

/** L'annonce telle qu'elle est, avec la place de ce qui manque. */
const DraftCard = ({ title, dates, ask, href }: { title: string; dates: string | null; ask: string; href: string }) => (
  <Section style={card}>
    {ask === 'photo' ? (
      <a href={href} style={photoSlot}>
        <Img src="https://guardiens.fr/email/photo.png" width="30" height="26" alt="" style={{ display: 'block', margin: '0 auto 8px' }} />
        Votre photo ici
      </a>
    ) : null}
    <Text style={cardTitle}>{title}</Text>
    {ask === 'dates' ? <a href={href} style={datesSlot}>Vos dates ici</a> : dates ? <Text style={cardDates}>{dates}</Text> : null}
  </Section>
)

const Replies = ({ resumeUrl, replyUrl }: { resumeUrl: string; replyUrl: string }) => (
  <Section style={{ margin: '0 0 18px' }}>
    {DRAFT_REPLIES.map((r, i) => (
      <a key={r.id} href={r.id === 'reprendre' ? resumeUrl : `${replyUrl}${replyUrl.includes('?') ? '&' : '?'}r=${r.id}`}
        style={{ ...reply, ...(i === 0 ? { backgroundColor: RELANCE_PINE, borderColor: RELANCE_PINE } : {}) }}>
        <span style={{ display: 'block', fontSize: '18px', fontWeight: 600, lineHeight: '1.35', color: i === 0 ? '#FFFFFF' : RELANCE_INK }}>{r.label}</span>
        <span style={{ display: 'block', fontSize: '16px', lineHeight: '1.4', color: i === 0 ? '#FFFFFF' : RELANCE_SOFT }}>{r.effect}</span>
      </a>
    ))}
  </Section>
)

const Nearby = ({ faces, line }: { faces: RelanceFace[]; line: string | null }) => line ? (
  <Section style={{ textAlign: 'center' as const, margin: '8px 0 14px' }}>
    {faces.length > 0 ? (
      <Row style={{ width: 'auto', margin: '0 auto' }}>
        {faces.map(f => (
          <Column key={f.id} style={{ width: '60px', padding: '0 4px' }}>
            <Img src={f.avatar_url} width="52" height="52" alt={`Portrait de ${f.first_name}`} style={{ display: 'block', borderRadius: '50%', objectFit: 'cover' as const }} />
          </Column>
        ))}
      </Row>
    ) : null}
    <Text style={{ ...textSmall, margin: '8px 0 0' }}>{line}</Text>
  </Section>
) : null

const SitDraftReminderEmail = ({
  firstName = '', title = '', city = '', missingItems, startDate, endDate,
  nearbySittersCount, top_3_sitters, reminderStage, today, replyUrl,
  resumeUrl = 'https://guardiens.fr/dashboard',
}: Props) => {
  // Sans lien de réponse, le second rappel garde la forme du premier.
  const stage = reminderStage === 2 && !replyUrl ? 1 : reminderStage
  const copy = draftReminderCopy({ firstName, city, missingItems, startDate, endDate, stage, today })
  const faces = (Array.isArray(top_3_sitters) ? top_3_sitters : []).filter(f => f && f.avatar_url && f.first_name).slice(0, 3)
  const line = nearbyLine(faces.map(f => f.first_name), nearbySittersCount, city)
  return (
  <Html lang="fr" dir="ltr">
    <BrandedHead />
    <Preview>{copy.preview}</Preview>
    <Body style={main}>
      <Container style={container} className="em-container">
        <BrandHeader />
        <Heading style={h1}>{copy.heading}</Heading>
        <Text style={text}>{copy.intro}</Text>
        {copy.step ? <Text style={{ ...text, fontWeight: 600, color: RELANCE_INK }}>{copy.step}</Text> : null}
        {copy.kind === 'where'
          ? <Replies resumeUrl={resumeUrl} replyUrl={replyUrl!} />
          : <>
              <DraftCard title={title.trim() || 'Votre annonce'} dates={draftDates(startDate, endDate)} ask={reminderStage === 3 ? 'dates' : copy.ask} href={resumeUrl} />
              <PaintedButton href={resumeUrl}>{copy.button}</PaintedButton>
            </>}
        {copy.hint ? <Text style={textSmall}>{copy.hint}</Text> : null}
        {copy.kind === 'ask' ? <Nearby faces={faces} line={line} /> : null}
        {copy.free ? <Text style={textSmall}>{copy.free}</Text> : null}
        <Hr style={rule} />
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
    city: data.city, missingItems: data.missingItems, startDate: data.startDate, today: data.today,
    stage: data.reminderStage === 2 && !data.replyUrl ? 1 : data.reminderStage,
  }),
  displayName: 'Rappel brouillon annonce',
  previewData: {
    firstName: 'Camille',
    title: 'Garde de deux chats à Annecy',
    sitId: 'demo-sit-id',
    city: 'Annecy',
    startDate: '2027-01-14',
    endDate: '2027-01-21',
    today: '2026-12-24',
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
    daysSinceCreated: 1,
    resumeUrl: 'https://guardiens.fr/sits/create?resume=demo-sit-id&focus=photo',
    profileUrl: 'https://guardiens.fr/owner-profile',
  },
} satisfies TemplateEntry

const main = { backgroundColor: RELANCE_CREAM, fontFamily: RELANCE_SANS, margin: 0, padding: '16px 0' }
const container = { padding: '20px 20px 24px', maxWidth: '560px', margin: '0 auto', backgroundColor: RELANCE_CREAM }
const h1 = {
  fontFamily: RELANCE_SERIF, fontSize: '29px', fontWeight: 600, color: RELANCE_INK,
  lineHeight: '1.18', textAlign: 'center' as const, margin: '0 0 12px',
}
const text = { fontSize: '17px', color: RELANCE_TEXT, lineHeight: '1.5', textAlign: 'center' as const, margin: '0 0 18px' }
const textSmall = { fontSize: '16px', color: RELANCE_TEXT, lineHeight: '1.5', textAlign: 'center' as const, margin: '0 0 14px' }
const card = { backgroundColor: '#FFFFFF', border: '1px solid #EDE7DE', borderRadius: '20px', padding: '12px', margin: '0 0 20px' }
const photoSlot = {
  display: 'block', padding: '48px 12px', borderRadius: '14px', border: '2px dashed #C49A74', backgroundColor: '#F5EEE4',
  color: '#8A5D3B', fontSize: '17px', fontWeight: 600, lineHeight: '1.4', textAlign: 'center' as const, textDecoration: 'none',
}
const datesSlot = {
  display: 'block', margin: '8px 6px 4px', padding: '11px 12px', borderRadius: '10px', border: '2px dashed #C49A74',
  color: '#8A5D3B', fontSize: '16px', fontWeight: 600, lineHeight: '1.4', textDecoration: 'none',
}
const cardTitle = { fontFamily: RELANCE_SERIF, fontSize: '20px', fontWeight: 600, color: RELANCE_INK, lineHeight: '1.25', margin: '12px 6px 0' }
const cardDates = { fontSize: '16px', color: RELANCE_TEXT, lineHeight: '1.4', margin: '4px 6px 6px' }
const reply = { display: 'block', border: '1px solid #CFC7BA', backgroundColor: '#FFFFFF', borderRadius: '16px', padding: '14px 18px', margin: '0 0 10px', textDecoration: 'none' }
const rule = { borderColor: '#E5DED3', width: '70%', margin: '6px auto 16px' }
