import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Heading, Html, Preview, Text, Link, Section,
} from 'npm:@react-email/components@0.0.22'
import { BrandedHead } from './_branded-head.tsx'
import { BrandHeader } from './_brand-header.tsx'
import type { TemplateEntry } from './registry.ts'

// Lot ASSO-5c : une association cherche de l'aide près de chez une personne qui a demandé à être prévenue.
// Envoyé à la main depuis l'administration, une fois par mois au plus et par personne (association_calls).
// Le lien d'arrêt coupe ces seuls messages : il porte le jeton du destinataire (unsubscribeAllUrl, posé par l'envoi).

interface Props {
  firstName?: string | null
  title?: string
  message?: string
  link?: string
  unsubscribeAllUrl?: string
}

const SITE = 'https://guardiens.fr'

export function associationCallStopUrl(unsubscribeAllUrl?: string): string {
  const token = /[?&]token=([A-Za-z0-9]+)/.exec(unsubscribeAllUrl ?? '')?.[1]
  return token ? `${SITE}/associations/alertes?token=${token}` : `${SITE}/profile?section=competences`
}

const Email = ({
  firstName,
  title = "Une association cherche de l'aide près de chez vous",
  message = '',
  link = `${SITE}/associations`,
  unsubscribeAllUrl,
}: Props) => (
  <Html lang="fr" dir="ltr">
    <BrandedHead />
    <Preview>{message.split('\n')[0] || title}</Preview>
    <Body style={main}>
      <Container style={container}>
        <BrandHeader />
        <Heading style={h1}>{title.replace(/ ([?!:;])/g, '\u00a0$1')}</Heading>
        <Text style={text}>{firstName ? `Bonjour ${firstName},` : 'Bonjour,'}</Text>
        {message.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean).map((p, i) => <Text key={i} style={text}>{p}</Text>)}
        <Section style={ctaWrap}>
          <Link href={link} style={button}>Voir ce qu'ils cherchent</Link>
        </Section>
        <Text style={text}>Si le cœur vous en dit, écrivez-leur : ils vous répondent directement.</Text>
        <Text style={text}>Jérémie, de Guardiens</Text>
        <Text style={small}>
          Vous avez demandé à être prévenu quand une association cherche de l'aide dans vos départements, ou partout en France : un email par mois au plus.
        </Text>
        <Text style={small}>
          <Link href={associationCallStopUrl(unsubscribeAllUrl)} style={smallLink}>Arrêter ces messages</Link>
        </Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (data: Record<string, any>) => String(data.title ?? "Une association cherche de l'aide près de chez vous"),
  displayName: "Association, appel à l'aide",
  previewData: {
    firstName: 'Claire',
    title: "Transporter un animal sauvage jusqu'à ses soigneurs, ça vous tente ?",
    message: "Dans le Rhône, L'Hirondelle soigne des oiseaux et des mammifères sauvages, et accueille des bénévoles pour ces trajets.",
    link: 'https://guardiens.fr/associations/l-hirondelle-saint-forgeux',
    unsubscribeAllUrl: 'https://guardiens.fr/unsubscribe?token=exemple',
  },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }
const container = { padding: '20px 25px', maxWidth: '600px' }
const h1 = { fontSize: '26px', lineHeight: '32px', fontWeight: 600, color: '#1d1b17', margin: '16px 0' }
const text = { fontSize: '16px', lineHeight: '24px', color: '#374151' }
const small = { fontSize: '14px', lineHeight: '20px', color: '#5e584c', margin: '14px 0 0' }
const smallLink = { color: '#2c6d50', fontWeight: 600, textDecoration: 'underline' }
const ctaWrap = { margin: '20px 0' }
const button = { backgroundColor: '#2c6d50', color: '#ffffff', textDecoration: 'none', fontSize: '16px', fontWeight: 600, padding: '14px 24px', borderRadius: '12px', display: 'inline-block' }
