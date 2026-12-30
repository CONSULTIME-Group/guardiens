import * as React from 'npm:react@18.3.1'
import { Body, Container, Html, Preview, Text } from 'npm:@react-email/components@0.0.22'
import { BrandedHead } from './_branded-head.tsx'
import { BrandHeader } from './_brand-header.tsx'
import { LegalFooter } from './_legal-footer.tsx'
import { GroupBody, link, soft } from './_group-parts.tsx'
import { relanceContainer, relanceMain } from './_relance-parts.tsx'
import { groupCopy, groupStopUrl, type GroupMail } from '../group-email-copy.ts'
import type { TemplateEntry } from './registry.ts'

// Lot PER4 : le rappel des jours, les messages en attente, la fermeture proche. Ces trois-là s'arrêtent en un geste,
// sans toucher aux emails du rendez-vous (perron_mail_stops, migration 0298).
const Email = (d: GroupMail) => (
  <Html lang="fr" dir="ltr">
    <BrandedHead />
    <Preview>{groupCopy(d).preview}</Preview>
    <Body style={relanceMain}>
      <Container style={relanceContainer} className="em-container">
        <BrandHeader />
        <GroupBody d={d} />
        <Text style={{ ...soft, margin: '18px 0 0' }}><a href={groupStopUrl(d.unsubscribeAllUrl)} style={{ ...link, fontSize: '15px' }}>Arrêter les rappels des groupes</a></Text>
        <LegalFooter purpose="du suivi de vos sorties" signoff={false} extra="Vous recevez cet email parce que vous faites partie de ce groupe." />
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (d: Record<string, any>) => groupCopy(d as GroupMail).subject,
  displayName: 'Groupe de sortie, rappels et messages',
  previewData: {
    kind: 'remind', firstName: 'Inès', link: 'https://guardiens.fr/perron/exemple', activity: 'randonnee', title: 'Une randonnée près de Lyon en février 2027', month: '2027-02', place: 'près de Lyon',
    days: [{ day: '2027-02-13', names: ['Loïc', 'Nadia'] }, { day: '2027-02-20', names: ['Loïc', 'Nadia'] }],
    unsubscribeAllUrl: 'https://guardiens.fr/unsubscribe?token=exemple',
  },
} satisfies TemplateEntry
