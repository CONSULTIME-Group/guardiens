import * as React from 'npm:react@19.3.1'
import {
  Body, Container, Heading, Html, Preview, Text, Section,
} from 'npm:@react-email/components@0.0.22'
import { BrandedHead } from './_branded-head.tsx'
import { BrandHeader } from './_brand-header.tsx'
import { LegalFooter } from './_legal-footer.tsx'
import type { TemplateEntry } from './registry.ts'
import {
  EmailArt, JeremieSignature, relanceContainer, relanceLink, relanceMain,
  RELANCE_INK, RELANCE_SERIF, RELANCE_SOFT, RELANCE_TEXT,
} from './_relance-parts.tsx'

const SITE_URL = "https://guardiens.fr"

interface Props {
  firstName?: string
  city?: string
  nearby_sitters_count?: number
  /** Libellé « N gardiens à moins de 50 km de {commune} » (owner-nearby.ts). */
  nearbySittersLabel?: string | null
  /** Lien de désinscription à jeton, posé par send-transactional-email. */
  unsubscribeAllUrl?: string
  /** Lot NUR1 : cumul communityTotals (fondateurs et communauté), lu à l'envoi. */
  communityHouses?: number
  communityAnimals?: number
}

/** Phrase des gardes, seulement avec deux chiffres lus à l'envoi. */
export function gardesSentence(houses?: number, animals?: number): string | null {
  const ok = (v?: number) => typeof v === 'number' && Number.isFinite(v) && v > 0
  if (!ok(houses) || !ok(animals)) return null
  return `Entre nos gardes et celles de la communauté, cela fait ${Math.floor(houses!)}\u00a0maisons gardées et ${Math.floor(animals!)}\u00a0animaux accompagnés.`
}

const Email = ({ firstName, nearbySittersLabel, unsubscribeAllUrl, communityHouses, communityAnimals }: Props) => {
  const gardes = gardesSentence(communityHouses, communityAnimals)
  const name = firstName || ''
  const label = typeof nearbySittersLabel === 'string' && nearbySittersLabel.trim() ? nearbySittersLabel.trim() : null
  const utm = 'utm_source=email&utm_campaign=owner_no_sit&utm_medium=j21'
  const publishUrl = `${SITE_URL}/sits/create?${utm}`
  // Lien à jeton : un clic désinscrit vraiment. En aperçu, la page des
  // préférences prend le relais.
  const unsubUrl = unsubscribeAllUrl || `${SITE_URL}/email-preferences`

  return (
    <Html lang="fr" dir="ltr">
      <BrandedHead />
      <Preview>Votre réponse nous aide à construire Guardiens.</Preview>
      <Body style={relanceMain}>
        <Container style={relanceContainer} className="em-container">
          <BrandHeader />
          <EmailArt name="lettre" />
          <Heading style={h1}>{name ? `Bonjour ${name},` : 'Bonjour,'}</Heading>

          <Text style={text}>
            Je m'appelle Jérémie. Avec Elisa, nous gardons des maisons à travers la France
            depuis 2021, et nous avons créé Guardiens pour partager cette façon de faire.
            {gardes ? ` ${gardes}` : ''} Nous savons ce que représente le fait de confier sa
            maison et ses animaux.
          </Text>

          <Text style={text}>
            Votre inscription date de trois semaines, et j'aimerais comprendre ce que vous
            cherchez. Un départ prévu&nbsp;? Une simple curiosité&nbsp;? Un besoin plus ponctuel,
            comme quelqu'un pour nourrir le chat un soir&nbsp;?
          </Text>

          <Section style={replyBox}>
            <Text style={replyText}>
              Répondez simplement à cet email, je lis chaque réponse moi-même.
            </Text>
          </Section>

          <Text style={text}>
            Guardiens, c'est la garde de maison, et aussi les coups de main entre membres
            (jardin, courses, trajets) et les sorties près de chez vous.
            {label ? ` Autour de vous : ${label}.` : ''}
          </Text>

          <Text style={text}>
            <a href={publishUrl} style={relanceLink}>Publier mon annonce</a>{' · '}
            <a href={`${SITE_URL}/petites-missions?${utm}`} style={relanceLink}>Demander un coup de main</a>{' · '}
            <a href={`${SITE_URL}/sorties?${utm}`} style={relanceLink}>Voir les sorties</a>
          </Text>

          <JeremieSignature />

          <Text style={textSmall}>
            Et si vous préférez vous arrêter là, un clic suffit&nbsp;:{' '}
            <a href={unsubUrl} style={inlineLink}>Me désinscrire de ces emails</a>
          </Text>

          <LegalFooter
            purpose="l'accompagnement à la prise en main de votre compte"
            basis="6.1.f"
            signoff={false}
            extra="Vous recevez ce message en tant que membre de Guardiens. Vos préférences d'email se règlent depuis votre espace personnel."
          />
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: Email,
  subject: 'Une question de Jérémie',
  displayName: 'Propriétaire sans annonce, J+21 (relance personnelle)',
  previewData: {
    communityHouses: 44,
    communityAnimals: 249,
    firstName: 'Camille',
    city: 'Lyon',
    nearby_sitters_count: 137,
    nearbySittersLabel: '137 gardiens à moins de 50 km de Lyon',
    unsubscribeAllUrl: 'https://guardiens.fr/unsubscribe?token=exemple',
  },
} satisfies TemplateEntry

const h1 = { fontFamily: RELANCE_SERIF, fontSize: '28px', fontWeight: 600, color: RELANCE_INK, lineHeight: '1.2', margin: '8px 0 16px' }
const text = { fontSize: '17px', color: RELANCE_TEXT, lineHeight: '1.6', margin: '0 0 16px' }
const textSmall = { fontSize: '15px', color: RELANCE_SOFT, lineHeight: '1.5', margin: '18px 0 0' }
const inlineLink = { color: RELANCE_SOFT, textDecoration: 'underline' }
const replyBox = { backgroundColor: '#E6EFE9', borderRadius: '16px', padding: '14px 18px', margin: '0 0 16px' }
const replyText = { fontSize: '17px', fontWeight: 600, color: '#235741', lineHeight: '1.5', margin: 0 }
