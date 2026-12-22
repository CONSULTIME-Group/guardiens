import * as React from 'npm:react@18.3.1'
import { Body, Container, Heading, Html, Preview, Text } from 'npm:@react-email/components@0.0.22'
import { BrandedHead } from './_branded-head.tsx'
import { BrandHeader } from './_brand-header.tsx'
import { LegalFooter } from './_legal-footer.tsx'
import type { TemplateEntry } from './registry.ts'
import { cleanName, helloLine } from '../rel4-copy.ts'

import { QUICK_DECLINE, QUICK_INTRO, QUICK_NOTE, QUICK_THINKING, msgExcerpt, pendingPreview, pendingSubject, personLine } from '../rel6-copy.ts'
import {
  PaintedButton, PersonCard, QuickReplies,
  relanceContainer, relanceEyebrow, relanceH1, relanceMain, relanceText,
} from './_relance-parts.tsx'

// Lot REL6 (22/12/2026) : candidature en attente de réponse. Le gardien vient
// en tête, avec l'extrait de sa candidature.
interface Props {
  ownerFirstName?: string
  sitterFirstName?: string
  sitTitle?: string
  daysSince?: number
  ctaUrl?: string
  declineUrl?: string
  thinkingUrl?: string
  /** Lien profond authentifié, dépose dans le fil concerné. */
  deepLinkUrl?: string
  sitterAvatarUrl?: string | null
  sitterCity?: string | null
  sitterDistanceKm?: number | null
  applicationExcerpt?: string | null
}

const OwnerPendingApplicationNudgeEmail = (props: Props) => {
  const { ownerFirstName, sitterFirstName, sitTitle, daysSince, ctaUrl, declineUrl, thinkingUrl, deepLinkUrl, sitterAvatarUrl, sitterCity, sitterDistanceKm, applicationExcerpt } = props
  const named = cleanName(sitterFirstName)
  const sitter = named || 'Un gardien'
  const days = typeof daysSince === 'number' && daysSince > 0 ? daysSince : 2
  return (
    <Html lang="fr" dir="ltr">
      <BrandedHead />
      <Preview>{pendingPreview(props)}</Preview>
      <Body style={relanceMain}>
        <Container style={relanceContainer} className="em-container">
          <BrandHeader />
          <Text style={relanceEyebrow}>Candidature reçue</Text>
          <Heading style={relanceH1}>{sitter} attend votre réponse</Heading>
          <Text style={relanceText}>
            {helloLine(ownerFirstName)} {named || 'un gardien'} a candidaté à votre annonce «&nbsp;{sitTitle || 'votre annonce'}&nbsp;» il y a{' '}
            {days} jour{days > 1 ? 's' : ''}. Un mot de votre part {named ? "l'aide" : 'aide chacun'} à s'organiser.
          </Text>
          {named || sitterAvatarUrl || applicationExcerpt ? <PersonCard
            name={named || 'Votre candidat'}
            avatarUrl={sitterAvatarUrl}
            line={personLine(sitterCity, sitterDistanceKm)}
            quote={msgExcerpt(applicationExcerpt)}
          /> : null}
          <PaintedButton href={deepLinkUrl || ctaUrl || 'https://guardiens.fr/dashboard'}>{named ? `Répondre à ${named}` : 'Voir la candidature'}</PaintedButton>
          <QuickReplies
            intro={QUICK_INTRO}
            note={QUICK_NOTE}
            replies={[{ href: thinkingUrl, label: QUICK_THINKING }, { href: declineUrl, label: QUICK_DECLINE }]}
          />
          <LegalFooter
            purpose="le suivi des candidatures reçues sur vos annonces"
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
  component: OwnerPendingApplicationNudgeEmail,
  subject: (data: Record<string, any>) => pendingSubject(data ?? {}),
  displayName: 'Candidature en attente de réponse, relance propriétaire',
  previewData: {
    ownerFirstName: 'Claire',
    sitterFirstName: 'Camille',
    sitTitle: 'Garde de deux chats à Annecy',
    daysSince: 3,
    sitterCity: 'Annecy',
    sitterDistanceKm: 4,
    applicationExcerpt: 'J’ai toujours vécu avec des chats, et je connais bien le quartier. Je suis libre du 14 au 21 janvier.',
    ctaUrl: 'https://guardiens.fr/dashboard',
    declineUrl: 'https://guardiens.fr/candidature/reponse?t=exemple-decline',
    thinkingUrl: 'https://guardiens.fr/candidature/reponse?t=exemple-attente',
  },
} satisfies TemplateEntry
