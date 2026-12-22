import * as React from 'npm:react@19.3.1'
import { Body, Container, Heading, Html, Preview, Text, Hr, Link, Section } from 'npm:@react-email/components@0.0.22'
import { BrandedHead } from './_branded-head.tsx'
import { BrandHeader } from './_brand-header.tsx'
import { LegalFooter } from './_legal-footer.tsx'
import type { TemplateEntry } from './registry.ts'
import { cleanName, helloLine } from '../rel4-copy.ts'

import {
  REVIEW_ASK, REVIEW_ASK_SHORT, REVIEW_GOOGLE, REVIEW_LAST, REVIEW_STARS, REVIEW_THANKS_END, REVIEW_THANKS_OWNER, REVIEW_THANKS_SITTER, reviewAfter,
} from '../rel6-copy.ts'
import {
  JeremieSignature, PaintedButton, PersonCard,
  relanceContainer, relanceEyebrow, relanceH1, relanceLink, relanceMain, relanceRule, relanceSmall, relanceText,
} from './_relance-parts.tsx'

// Lot REL6 (22/12/2026) : avis après la garde (J+1, J+5, J+10, J+20). La
// personne à noter en tête, les étoiles cliquables, puis le mot de Jérémie.
const SITE_URL = 'https://guardiens.fr'
const GOOGLE_REVIEW_URL = 'https://g.page/r/CcG68dHWYoHIEAE/review'

interface Props {
  firstName?: string
  sitTitle?: string
  revieweeName?: string
  sitId?: string
  isOwner?: boolean
  stage?: 'j1' | 'j5' | 'j10' | 'j20'
  deepLinkUrl?: string
  revieweeAvatarUrl?: string | null
  /** « du 14 au 21 janvier » */
  dateRange?: string | null
}

const letter = { ...relanceText, textAlign: 'left' as const, fontSize: '16px', lineHeight: '1.6', margin: '0 0 14px' }

const ReviewReminderEmail = ({ firstName, sitTitle, revieweeName, sitId, isOwner, stage, deepLinkUrl, revieweeAvatarUrl, dateRange }: Props) => {
  const reviewee = cleanName(revieweeName)
  const reviewUrl = deepLinkUrl || (sitId ? `${SITE_URL}/review/${sitId}` : `${SITE_URL}/sits`)
  // Lot FIN3 : chaque étoile ouvre le formulaire avec la note déjà posée.
  const starUrl = (n: number) => `${reviewUrl}${reviewUrl.includes('?') ? '&' : '?'}note=${n}`
  const first = stage === undefined || stage === 'j1'
  const cardLine = [cleanName(sitTitle), cleanName(dateRange)].filter(Boolean).join(' · ') || null
  return (
    <Html lang="fr" dir="ltr">
      <BrandedHead />
      <Preview>Une note et une phrase suffisent.</Preview>
      <Body style={relanceMain}>
        <Container style={relanceContainer} className="em-container">
          <BrandHeader />
          <Text style={relanceEyebrow}>Votre garde est terminée</Text>
          <Heading style={relanceH1}>
            {reviewee ? `Comment s'est passée la garde avec ${reviewee} ?` : "Comment s'est passée la garde ?"}
          </Heading>
          {reviewee
            ? <PersonCard name={reviewee} avatarUrl={revieweeAvatarUrl} line={cardLine} />
            : <Text style={relanceText}>{helloLine(firstName)} {cardLine ? `votre garde « ${cleanName(sitTitle)} » est terminée.` : 'votre garde est terminée.'}</Text>}
          <Section style={{ textAlign: 'center' as const, margin: '0 0 12px' }}>
            <Text style={{ ...relanceSmall, fontSize: '15px', fontWeight: 600, margin: '0 0 4px' }}>{REVIEW_STARS}</Text>
            <Text style={{ fontSize: '40px', lineHeight: '1', margin: 0, letterSpacing: '8px' }}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Link key={n} href={starUrl(n)} style={{ color: '#C98A3C', textDecoration: 'none' }} aria-label={`${n} sur 5`}>★</Link>
              ))}
            </Text>
          </Section>
          <PaintedButton href={reviewUrl}>Laisser mon avis</PaintedButton>
          <Text style={relanceSmall}>{stage === 'j20' ? `${REVIEW_LAST} ` : ''}{reviewAfter(revieweeName)}</Text>
          <Hr style={relanceRule} />
          {first ? (
            <>
              <Text style={letter}>{isOwner ? REVIEW_THANKS_OWNER : REVIEW_THANKS_SITTER} {REVIEW_THANKS_END}</Text>
              <Text style={letter}>{REVIEW_ASK}</Text>
            </>
          ) : (
            <Text style={letter}>{REVIEW_ASK_SHORT}</Text>
          )}
          <JeremieSignature role="Cofondateur de Guardiens, avec Elisa" />
          <Text style={{ ...relanceSmall, fontSize: '14px', margin: '18px 0 0' }}>
            {REVIEW_GOOGLE} <Link href={GOOGLE_REVIEW_URL} style={relanceLink}>laisser un avis Google</Link>
          </Text>
          <LegalFooter
            purpose="la bonne marche du service d'avis"
            basis="6.1.f"
            signoff={false}
            extra="Les avis publiés sur Guardiens sont modérés conformément à l'article L. 111-7-2 du Code de la consommation."
          />
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: ReviewReminderEmail,
  subject: (data: Record<string, any>) =>
    data.revieweeName
      ? `Comment s’est passée la garde avec ${data.revieweeName}`
      : 'Comment s’est passée la garde',
  displayName: 'Avis après la garde (J+1, J+5, J+10, J+20)',
  previewData: { firstName: 'Claire', sitTitle: 'Garde de deux chats à Annecy', revieweeName: 'Camille', sitId: 'abc-123', isOwner: true, dateRange: 'du 14 au 21 janvier' },
} satisfies TemplateEntry
