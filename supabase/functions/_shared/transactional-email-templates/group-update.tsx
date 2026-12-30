import * as React from 'npm:react@18.3.1'
import { Body, Container, Html, Preview } from 'npm:@react-email/components@0.0.22'
import { BrandedHead } from './_branded-head.tsx'
import { BrandHeader } from './_brand-header.tsx'
import { LegalFooter } from './_legal-footer.tsx'
import { GroupBody } from './_group-parts.tsx'
import { relanceContainer, relanceMain } from './_relance-parts.tsx'
import { groupCopy, type GroupMail } from '../group-email-copy.ts'
import type { TemplateEntry } from './registry.ts'

// Lot PER4 : le groupe se forme, un jour manque, le brassard, la date fixée, un empêchement, un message masqué.
// Un email seulement quand la personne doit agir, ou quand le rendez-vous change. Aucun lien n'agit tout seul.
const Email = (d: GroupMail) => (
  <Html lang="fr" dir="ltr">
    <BrandedHead />
    <Preview>{groupCopy(d).preview}</Preview>
    <Body style={relanceMain}>
      <Container style={relanceContainer} className="em-container">
        <BrandHeader />
        <GroupBody d={d} />
        <LegalFooter purpose="du suivi de vos sorties" signoff={false} extra="Vous recevez cet email parce que vous faites partie de ce groupe." />
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (d: Record<string, any>) => groupCopy(d as GroupMail).subject,
  displayName: 'Groupe de sortie, ce qui demande un geste',
  previewData: {
    kind: 'dated', firstName: 'Inès', link: 'https://guardiens.fr/perron/exemple', activity: 'randonnee', title: 'Une randonnée près de Lyon en février 2027', month: '2027-02', place: 'près de Lyon', going: true,
    people: [{ firstName: 'Nadia', avatarUrl: 'https://guardiens.fr/email/exemple-nadia.jpg', captain: true }, { firstName: 'Loïc' }],
    outing: { when: 'Samedi 20 février, 9 h 30', day: 20, date: '2027-02-20', hour: '9 h 30', place: 'Parking du mont Verdun, Poleymieux', city: 'Lyon', left: 7 },
  },
} satisfies TemplateEntry
