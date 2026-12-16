import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Head, Heading, Html, Link, Preview, Text, Button, Hr, Section,
} from 'npm:@react-email/components@0.0.22'
import { BrandedHead } from './_branded-head.tsx'
import { BrandHeader } from './_brand-header.tsx'
import { LegalFooter } from './_legal-footer.tsx'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = "Guardiens"
const SITE_URL = "https://guardiens.fr"

interface Props {
  firstName?: string
  sitTitle?: string
  revieweeName?: string
  sitId?: string
  isOwner?: boolean
  stage?: 'j1' | 'j5' | 'j10' | 'j20'
  deepLinkUrl?: string
}

const ReviewReminderEmail = ({ firstName, sitTitle, revieweeName, sitId, isOwner, stage, deepLinkUrl }: Props) => {
  const greeting = firstName ? `Bonjour ${firstName},` : 'Bonjour,'
  const who = revieweeName
    ? (isOwner ? `le gardien ${revieweeName}` : `le propriétaire ${revieweeName}`)
    : (isOwner ? 'votre gardien' : 'votre propriétaire')
  const reviewUrl = deepLinkUrl || (sitId ? `${SITE_URL}/review/${sitId}` : `${SITE_URL}/sits`)
  // Lot FIN3 : chaque étoile ouvre le formulaire avec la note déjà posée.
  const starUrl = (n: number) => `${reviewUrl}${reviewUrl.includes('?') ? '&' : '?'}note=${n}`

  return (
    <Html lang="fr" dir="ltr">
      <BrandedHead />
      <Preview>Comment s'est passée la garde ? Partagez votre retour</Preview>
      <Body style={main}>
        <Container style={container}>
        <BrandHeader />
          {/* Stars header */}
          <Section style={starsSection}>
            <Text style={starsText}>Notez votre garde de 1 à 5</Text>
            <Text style={starsRow}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Link key={n} href={starUrl(n)} style={starLink} aria-label={`${n} sur 5`}>★</Link>
              ))}
            </Text>
          </Section>

          <Heading style={h1}>Comment s'est passée la garde ?</Heading>

          <Text style={text}>{greeting}</Text>

          <Text style={text}>
            Votre garde{sitTitle ? ` « ${sitTitle} »` : ''} est terminée !
            Prenez 2 minutes pour partager votre expérience avec {who}.
          </Text>

          <Section style={benefitsBox}>
            <Text style={benefitTitle}>Pourquoi laisser un avis ?</Text>
            <Text style={benefitItem}>Aidez la communauté à faire les bons choix</Text>
            <Text style={benefitItem}>Valorisez {who} pour son investissement</Text>
            <Text style={benefitItem}>Améliorez votre propre score de confiance</Text>
          </Section>

          <Section style={ctaSection}>
            <Button style={button} href={reviewUrl}>
              Laisser mon avis
            </Button>
            </Section>

          {stage === 'j20' ? (
            <Text style={text}>
              C'est notre dernier rappel. Votre avis reste possible depuis la garde, et une phrase suffit :
              une note et un mot aident les prochains membres à choisir.
            </Text>
          ) : null}
          {stage === 'j10' ? (
            <Text style={text}>
              Une note et une phrase suffisent : touchez une étoile pour commencer.
            </Text>
          ) : null}

          <Text style={note}>
            Votre avis est publié avec celui de {revieweeName || "l'autre membre"}, ou 14 jours après le vôtre.
          </Text>

          <Hr style={hr} />

          {stage === undefined || stage === 'j1' ? (
            <>
              <Text style={text}>
                {isOwner
                  ? "Vous venez de confier votre maison et vos animaux le temps d'un séjour."
                  : "Vous venez de prendre soin d'une maison et de ses animaux pendant plusieurs jours."}
                {' '}Guardiens est encore jeune, et l'utiliser aujourd'hui est une forme de pari.
                Merci de l'avoir fait.
              </Text>
              <Text style={text}>
                Si quelque chose vous a plu, vous a gêné ou vous a manqué pendant cette garde,
                répondez simplement à cet email. Ce qui marche se voit dans nos chiffres. Ce qui
                coince, personne ne nous le dira à votre place : les critiques nous sont plus
                utiles que les compliments, et trois lignes suffisent. Je lis tout.
              </Text>
              <Text style={signatureName}>Jérémie</Text>
              <Text style={signatureRole}>Cofondateur de Guardiens, avec Elisa</Text>
            </>
          ) : (
            <>
              <Text style={text}>
                Un dernier mot : si quelque chose vous a plu ou vous a gêné pendant cette garde,
                répondez simplement à cet email, je lis tout.
              </Text>
              <Text style={signatureInline}>Jérémie, cofondateur de Guardiens, avec Elisa</Text>
            </>
          )}

          <Hr style={hr} />

          <Section style={googleBox}>
            <Text style={googleTitle}>Vous avez apprécié votre expérience Guardiens ?</Text>
            <Text style={googleText}>
              Un avis Google nous aide à nous faire connaître. C'est facultatif et sans incidence sur votre avis Guardiens.
            </Text>
            <Section style={ctaSection}>
              <Button style={buttonSecondary} href="https://g.page/r/CcG68dHWYoHIEAE/review">
                Laisser un avis Google
              </Button>
            </Section>
          </Section>

          <Hr style={hr} />

        <LegalFooter
          purpose="la bonne marche du service d'avis"
          basis="6.1.f"
          extra={
    "Les avis publiés sur Guardiens sont modérés conformément à l'article L. 111-7-2 du Code de la consommation."
  }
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
  displayName: 'Relance avis (J+1, J+5, J+10, J+20)',
  previewData: { firstName: 'Marie', sitTitle: 'Garde chat Paris 11e', revieweeName: 'Thomas', sitId: 'abc-123', isOwner: true },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: "'Outfit', Arial, sans-serif" }
const container = { padding: '24px 28px', maxWidth: '560px', margin: '0 auto' }
const starsSection = { textAlign: 'center' as const, margin: '0 0 8px' }
const starsText = { fontSize: '15px', fontWeight: 600 as const, color: '#2C6D50', margin: '0', lineHeight: '1.4' }
const starsRow = { fontSize: '34px', lineHeight: '1.2', margin: '6px 0 0', letterSpacing: '6px' }
const starLink = { color: '#E0A82E', textDecoration: 'none' }
const h1 = { fontSize: '22px', fontWeight: 'bold' as const, color: '#2C6D50', margin: '0 0 20px', textAlign: 'center' as const }
const text = { fontSize: '14px', color: '#756F66', lineHeight: '1.6', margin: '0 0 16px' }
const benefitsBox = {
  backgroundColor: '#F1F9F5',
  borderRadius: '12px',
  padding: '16px 20px',
  margin: '20px 0',
  border: '1px solid #D4EDE2',
}
const benefitTitle = { fontSize: '14px', fontWeight: '600' as const, color: '#2C6D50', margin: '0 0 10px' }
const benefitItem = { fontSize: '13px', color: '#474238', lineHeight: '1.5', margin: '0 0 6px' }
const ctaSection = { textAlign: 'center' as const, margin: '24px 0' }
const button = {
  backgroundColor: '#2C6D50',
  color: '#ffffff',
  padding: '14px 32px',
  borderRadius: '8px',
  fontSize: '15px',
  fontWeight: '600' as const,
  textDecoration: 'none',
  display: 'inline-block',
}
const note = { fontSize: '12px', color: '#948E84', lineHeight: '1.5', margin: '0 0 16px', fontStyle: 'italic' as const, textAlign: 'center' as const }
const signatureName = { fontSize: '15px', fontWeight: '600' as const, color: '#474238', margin: '24px 0 2px' }
const signatureRole = { fontSize: '13px', color: '#948E84', margin: '0 0 16px' }
const signatureInline = { fontSize: '13px', color: '#948E84', margin: '0 0 16px' }
const hr = { borderColor: '#E9E4DD', margin: '20px 0' }
const legalNote = { fontSize: '10px', color: '#A09B92', lineHeight: '1.5', margin: '0 0 12px' }
const footer = { fontSize: '12px', color: '#A09B92', margin: '10px 0 0' }
const googleBox = {
  backgroundColor: '#F7F5F3',
  borderRadius: '12px',
  padding: '16px 20px',
  margin: '8px 0 20px',
  border: '1px solid #E9E4DD',
  textAlign: 'center' as const,
}
const googleTitle = { fontSize: '14px', fontWeight: '600' as const, color: '#474238', margin: '0 0 8px' }
const googleText = { fontSize: '13px', color: '#756F66', lineHeight: '1.5', margin: '0 0 8px' }
const buttonSecondary = {
  backgroundColor: '#ffffff',
  color: '#2C6D50',
  padding: '12px 28px',
  borderRadius: '8px',
  fontSize: '14px',
  fontWeight: '600' as const,
  textDecoration: 'none',
  display: 'inline-block',
  border: '1px solid #2C6D50',
}
