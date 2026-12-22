import * as React from 'npm:react@18.3.1'
import { Body, Container, Heading, Html, Preview, Text, Link } from 'npm:@react-email/components@0.0.22'
import { BrandedHead } from './_branded-head.tsx'
import { BrandHeader } from './_brand-header.tsx'
import { LegalFooter } from './_legal-footer.tsx'
import type { TemplateEntry } from './registry.ts'
import { cleanName, helloLine } from '../rel4-copy.ts'

import { UNREAD_AFTER, daysAgo, msgExcerpt, personLine, unreadIsSingle, unreadPreview, unreadSubject } from '../rel6-copy.ts'
import {
  PaintedButton, PersonCard,
  relanceContainer, relanceEyebrow, relanceH1, relanceMain, relanceSmall, relanceText,
} from './_relance-parts.tsx'

// Lot REL6 (22/12/2026) : message à lire. La personne qui a écrit vient en
// tête, avec l'extrait de son message.
const SITE_URL = 'https://guardiens.fr'

interface Props {
  firstName?: string
  unreadCount?: number
  conversationsCount?: number
  oldestUnreadDays?: number
  topSenderFirstName?: string
  conversationUrl?: string
  /** « votre annonce « X » », « l'entraide « Y » » : une seule conversation. */
  contextLabel?: string
  /** Aperçu du dernier message (tronqué côté edge). */
  messagePreview?: string
  /** Lien profond authentifié, dépose dans le fil concerné. */
  deepLinkUrl?: string
  senderAvatarUrl?: string | null
  senderCity?: string | null
}

const UnreadMessagesReminderEmail = (props: Props) => {
  const { firstName, unreadCount = 1, conversationsCount = 1, oldestUnreadDays, topSenderFirstName, conversationUrl, contextLabel, messagePreview, deepLinkUrl, senderAvatarUrl, senderCity } = props
  const link = deepLinkUrl || conversationUrl || `${SITE_URL}/messages`
  const sender = cleanName(topSenderFirstName)
  const single = unreadIsSingle(props)
  const others = conversationsCount - 1
  const title = single
    ? `${sender} vous a écrit`
    : unreadCount > 1 ? `${unreadCount} messages vous attendent` : 'Un message vous attend'
  const intro = single
    ? (contextLabel ? `au sujet de ${contextLabel.replace(/«\s+/g, '«\u00a0').replace(/\s+»/g, '\u00a0»')}.` : 'son message vous attend dans la messagerie.')
    : `${unreadCount} message${unreadCount > 1 ? 's' : ''} vous attend${unreadCount > 1 ? 'ent' : ''}${conversationsCount > 1 ? ` dans ${conversationsCount} conversations` : ''}${sender ? '. Voici le plus récent.' : ' dans votre messagerie Guardiens.'}`
  return (
    <Html lang="fr" dir="ltr">
      <BrandedHead />
      <Preview>{unreadPreview(props)}</Preview>
      <Body style={relanceMain}>
        <Container style={relanceContainer} className="em-container">
          <BrandHeader />
          <Text style={relanceEyebrow}>Messagerie</Text>
          <Heading style={relanceH1}>{title}</Heading>
          <Text style={relanceText}>{helloLine(firstName)} {intro}</Text>
          {sender ? (
            <PersonCard
              name={sender}
              avatarUrl={senderAvatarUrl}
              line={personLine(senderCity, null, single ? daysAgo(oldestUnreadDays) : null)}
              quote={msgExcerpt(messagePreview, 220)}
            />
          ) : null}
          <PaintedButton href={link}>{sender ? `Répondre à ${sender}` : 'Ouvrir ma messagerie'}</PaintedButton>
          <Text style={relanceSmall}>{UNREAD_AFTER}</Text>
          {!single && others > 0 ? (
            <Text style={relanceSmall}>
              <Link href={`${SITE_URL}/messages`} style={{ color: '#2C6D50', fontWeight: 500, textDecoration: 'underline' }}>
                Voir {others === 1 ? 'l’autre conversation' : `les ${others} autres conversations`}
              </Link>
            </Text>
          ) : null}
          <LegalFooter purpose="la bonne marche du service de messagerie" basis="6.1.f" signoff={false} />
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: UnreadMessagesReminderEmail,
  subject: (data: Record<string, any>) => unreadSubject(data ?? {}),
  displayName: 'Message à lire (rappel 48 h)',
  previewData: {
    firstName: 'Claire',
    unreadCount: 1,
    conversationsCount: 1,
    oldestUnreadDays: 2,
    topSenderFirstName: 'Camille',
    senderCity: 'Annecy',
    contextLabel: 'votre annonce « Garde de deux chats à Annecy »',
    messagePreview: 'Bonjour Claire, je suis disponible aux dates que vous indiquez et j’ai l’habitude des chats âgés. Seriez-vous libre pour un appel cette semaine ?',
    conversationUrl: 'https://guardiens.fr/messages',
  },
} satisfies TemplateEntry
