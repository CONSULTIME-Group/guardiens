import * as React from 'npm:react@19.3.1'
import { Body, Container, Heading, Html, Preview, Text } from 'npm:@react-email/components@0.0.22'
import { BrandedHead } from './_branded-head.tsx'
import { BrandHeader } from './_brand-header.tsx'
import { LegalFooter } from './_legal-footer.tsx'
import type { TemplateEntry } from './registry.ts'
import { cleanName, helloLine } from '../rel4-copy.ts'

import { QUICK_CHANGED, QUICK_INTRO, QUICK_NOTE, QUICK_THINKING, STALLED_PREVIEW, STALLED_WHY, personLine, stalledSubject } from '../rel6-copy.ts'
import {
  PaintedButton, PersonCard, QuickReplies,
  relanceContainer, relanceEyebrow, relanceH1, relanceMain, relanceText,
} from './_relance-parts.tsx'

// Lot REL6 (22/12/2026) : échange engagé, candidature à confirmer.
interface Props {
  ownerFirstName?: string
  sitterFirstName?: string
  sitTitle?: string
  daysSince?: number
  msgCount?: number
  ctaUrl?: string
  /** Lien profond authentifié, prioritaire sur ctaUrl quand il existe. */
  deepLinkUrl?: string
  declineUrl?: string
  thinkingUrl?: string
  sitterAvatarUrl?: string | null
  sitterCity?: string | null
  sitterDistanceKm?: number | null
}

const DiscussionStalledNudgeEmail = ({ ownerFirstName, sitterFirstName, sitTitle, msgCount, ctaUrl, deepLinkUrl, declineUrl, thinkingUrl, sitterAvatarUrl, sitterCity, sitterDistanceKm }: Props) => {
  const named = cleanName(sitterFirstName)
  const sitter = named || 'votre gardien'
  return (
    <Html lang="fr" dir="ltr">
      <BrandedHead />
      <Preview>{STALLED_PREVIEW}</Preview>
      <Body style={relanceMain}>
        <Container style={relanceContainer} className="em-container">
          <BrandHeader />
          <Text style={relanceEyebrow}>Votre échange</Text>
          <Heading style={relanceH1}>Où en êtes-vous avec {sitter} ?</Heading>
          <Text style={relanceText}>
            {helloLine(ownerFirstName)} vous échangez avec {sitter} au sujet de «&nbsp;{sitTitle || 'votre annonce'}&nbsp;»
            {typeof msgCount === 'number' && msgCount > 1 ? ` (${msgCount} messages)` : ''}.
          </Text>
          {named ? <PersonCard name={named} avatarUrl={sitterAvatarUrl} line={personLine(sitterCity, sitterDistanceKm)} /> : null}
          <Text style={relanceText}>{STALLED_WHY}</Text>
          <PaintedButton href={deepLinkUrl || ctaUrl || 'https://guardiens.fr/dashboard'}>Confirmer la candidature</PaintedButton>
          <QuickReplies
            intro={QUICK_INTRO}
            note={QUICK_NOTE}
            replies={[{ href: thinkingUrl, label: QUICK_THINKING }, { href: declineUrl, label: QUICK_CHANGED }]}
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
  component: DiscussionStalledNudgeEmail,
  subject: (data: Record<string, any>) => stalledSubject(data ?? {}),
  displayName: 'Échange engagé, candidature à confirmer, relance propriétaire',
  previewData: {
    ownerFirstName: 'Claire',
    sitterFirstName: 'Camille',
    sitTitle: 'Garde de deux chats à Annecy',
    daysSince: 3,
    msgCount: 6,
    sitterCity: 'Annecy',
    sitterDistanceKm: 4,
    ctaUrl: 'https://guardiens.fr/dashboard',
    declineUrl: 'https://guardiens.fr/candidature/reponse?t=exemple-decline',
    thinkingUrl: 'https://guardiens.fr/candidature/reponse?t=exemple-attente',
  },
} satisfies TemplateEntry
